from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.sql import (
    AuditLog,
    InventoryBatch,
    InventoryTransaction,
    KitchenMembership,
    Product,
    WasteRecord,
)
from app.schemas.sql import (
    InventoryBatchIn,
    InventoryBatchOut,
    InventoryTransactionIn,
    InventoryTransactionOut,
    WasteRecordIn,
    WasteRecordOut,
    WasteRecordDetail,
)

router = APIRouter(prefix="/kitchen", tags=["kitchen-inventory"])


async def _user_kitchens(user, db: AsyncSession) -> list[int]:
    if user.role == "admin":
        result = await db.execute(select(KitchenMembership.kitchen_id))
        return [row[0] for row in result.all()]
    result = await db.execute(
        select(KitchenMembership.kitchen_id).where(
            KitchenMembership.user_id == user.id
        )
    )
    return [row[0] for row in result.all()]


async def _check_kitchen_access(user, kitchen_id: int, db: AsyncSession) -> None:
    if user.role == "admin":
        return
    result = await db.execute(
        select(KitchenMembership).where(
            KitchenMembership.user_id == user.id,
            KitchenMembership.kitchen_id == kitchen_id,
        )
    )
    if result.scalar_one_or_none() is None:
        raise HTTPException(status_code=403, detail="No access to this kitchen")


def _batch_out(batch: InventoryBatch, product_name: str | None) -> InventoryBatchOut:
    return InventoryBatchOut(
        id=batch.id,
        kitchen_id=batch.kitchen_id,
        product_id=batch.product_id,
        product_name=product_name,
        supplier=batch.supplier,
        received_qty=float(batch.received_qty),
        remaining_qty=float(batch.remaining_qty),
        received_at=batch.received_at,
        use_by=batch.use_by,
        status=batch.status,
    )


@router.get("/inventory", response_model=list[InventoryBatchOut])
async def list_inventory(
    kitchen_id: int | None = None,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    kitchen_ids = await _user_kitchens(user, db)
    if not kitchen_ids:
        return []

    query = select(InventoryBatch).where(InventoryBatch.kitchen_id.in_(kitchen_ids))
    if kitchen_id:
        await _check_kitchen_access(user, kitchen_id, db)
        query = query.where(InventoryBatch.kitchen_id == kitchen_id)

    result = await db.execute(query.order_by(InventoryBatch.received_at.desc()))
    batches = list(result.scalars().all())

    product_ids = {b.product_id for b in batches}
    product_names = {}
    if product_ids:
        pres = await db.execute(select(Product).where(Product.id.in_(product_ids)))
        for p in pres.scalars().all():
            product_names[p.id] = p.name

    return [_batch_out(b, product_names.get(b.product_id)) for b in batches]


@router.get("/inventory/{batch_id}")
async def get_batch_detail(
    batch_id: int,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    result = await db.execute(
        select(InventoryBatch).where(InventoryBatch.id == batch_id)
    )
    batch = result.scalar_one_or_none()
    if batch is None:
        raise HTTPException(status_code=404, detail="Batch not found")

    await _check_kitchen_access(user, batch.kitchen_id, db)

    txn_result = await db.execute(
        select(InventoryTransaction)
        .where(InventoryTransaction.batch_id == batch_id)
        .order_by(InventoryTransaction.timestamp.desc())
    )
    transactions = list(txn_result.scalars().all())

    pres = await db.execute(select(Product).where(Product.id == batch.product_id))
    prod = pres.scalar_one_or_none()

    return {
        "batch": _batch_out(batch, prod.name if prod else None),
        "transactions": [
            InventoryTransactionOut(
                id=t.id,
                kitchen_id=t.kitchen_id,
                batch_id=t.batch_id,
                order_id=t.order_id,
                type=t.type,
                quantity=float(t.quantity),
                timestamp=t.timestamp,
                actor_id=t.actor_id,
            )
            for t in transactions
        ],
    }


@router.post("/batches", response_model=InventoryBatchOut, status_code=201)
async def receive_batch(
    payload: InventoryBatchIn,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    await _check_kitchen_access(user, payload.kitchen_id, db)

    batch = InventoryBatch(
        kitchen_id=payload.kitchen_id,
        product_id=payload.product_id,
        supplier=payload.supplier,
        received_qty=payload.received_qty,
        remaining_qty=payload.received_qty,
        use_by=payload.use_by,
        status="active",
    )
    db.add(batch)
    await db.flush()

    txn = InventoryTransaction(
        kitchen_id=payload.kitchen_id,
        batch_id=batch.id,
        type="receipt",
        quantity=payload.received_qty,
        actor_id=user.id,
    )
    db.add(txn)

    db.add(
        AuditLog(
            actor_id=user.id,
            action="inventory.batch.received",
            resource_type="inventory_batch",
            resource_id=str(batch.id),
        )
    )
    await db.commit()
    await db.refresh(batch)

    pres = await db.execute(select(Product).where(Product.id == batch.product_id))
    prod = pres.scalar_one_or_none()
    return _batch_out(batch, prod.name if prod else None)


@router.post("/transactions", response_model=InventoryTransactionOut, status_code=201)
async def create_transaction(
    payload: InventoryTransactionIn,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    await _check_kitchen_access(user, payload.kitchen_id, db)

    if payload.type not in ("receipt", "consumption", "waste", "adjustment"):
        raise HTTPException(status_code=422, detail="Invalid transaction type")

    batch = None
    if payload.batch_id:
        result = await db.execute(
            select(InventoryBatch).where(InventoryBatch.id == payload.batch_id)
        )
        batch = result.scalar_one_or_none()
        if batch is None:
            raise HTTPException(status_code=404, detail="Batch not found")
        await _check_kitchen_access(user, batch.kitchen_id, db)

    if payload.type in ("consumption", "waste") and batch is not None:
        if float(batch.remaining_qty) < payload.quantity:
            raise HTTPException(status_code=400, detail="Insufficient stock")
        batch.remaining_qty = float(batch.remaining_qty) - payload.quantity

    if payload.type == "adjustment" and batch is not None:
        batch.remaining_qty = float(batch.remaining_qty) + payload.quantity

    txn = InventoryTransaction(
        kitchen_id=payload.kitchen_id,
        batch_id=payload.batch_id,
        order_id=payload.order_id,
        type=payload.type,
        quantity=payload.quantity,
        actor_id=user.id,
        notes=payload.notes,
    )
    db.add(txn)
    await db.commit()
    await db.refresh(txn)
    return InventoryTransactionOut(
        id=txn.id,
        kitchen_id=txn.kitchen_id,
        batch_id=txn.batch_id,
        order_id=txn.order_id,
        type=txn.type,
        quantity=float(txn.quantity),
        timestamp=txn.timestamp,
        actor_id=txn.actor_id,
    )


@router.post("/waste", response_model=WasteRecordOut, status_code=201)
async def record_waste(
    payload: WasteRecordIn,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    await _check_kitchen_access(user, payload.kitchen_id, db)

    batch = None
    if payload.batch_id:
        result = await db.execute(
            select(InventoryBatch).where(InventoryBatch.id == payload.batch_id)
        )
        batch = result.scalar_one_or_none()
        if batch is None:
            raise HTTPException(status_code=404, detail="Batch not found")
        await _check_kitchen_access(user, batch.kitchen_id, db)
        if float(batch.remaining_qty) < payload.quantity:
            raise HTTPException(status_code=400, detail="Insufficient stock")
        batch.remaining_qty = float(batch.remaining_qty) - payload.quantity

    waste = WasteRecord(
        kitchen_id=payload.kitchen_id,
        batch_id=payload.batch_id,
        quantity=payload.quantity,
        reason=payload.reason,
    )
    db.add(waste)

    txn = InventoryTransaction(
        kitchen_id=payload.kitchen_id,
        batch_id=payload.batch_id,
        type="waste",
        quantity=payload.quantity,
        actor_id=user.id,
    )
    db.add(txn)

    db.add(
        AuditLog(
            actor_id=user.id,
            action="inventory.waste.recorded",
            resource_type="waste_record",
            resource_id=None,
        )
    )
    await db.commit()
    await db.refresh(waste)
    return WasteRecordOut(
        id=waste.id,
        kitchen_id=waste.kitchen_id,
        batch_id=waste.batch_id,
        quantity=float(waste.quantity),
        reason=waste.reason,
        recorded_at=waste.recorded_at,
    )


@router.get("/inventory/alerts")
async def inventory_alerts(
    low_stock_threshold: float = 1.0,
    days_until_expiry: int = 3,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    kitchen_ids = await _user_kitchens(user, db)
    if not kitchen_ids:
        return {"low_stock": [], "near_expiry": [], "expired": []}

    result = await db.execute(
        select(InventoryBatch).where(
            InventoryBatch.kitchen_id.in_(kitchen_ids),
            InventoryBatch.status == "active",
        )
    )
    batches = list(result.scalars().all())

    product_ids = {b.product_id for b in batches}
    product_names = {}
    if product_ids:
        pres = await db.execute(select(Product).where(Product.id.in_(product_ids)))
        for p in pres.scalars().all():
            product_names[p.id] = p.name

    now = datetime.now(timezone.utc)
    low_stock = []
    near_expiry = []
    expired = []
    for b in batches:
        if float(b.remaining_qty) <= low_stock_threshold:
            low_stock.append(
                {
                    "batch_id": b.id,
                    "product_id": b.product_id,
                    "product_name": product_names.get(b.product_id),
                    "remaining_qty": float(b.remaining_qty),
                    "kitchen_id": b.kitchen_id,
                }
            )
        if b.use_by is not None:
            delta = (b.use_by - now).days
            if delta < 0:
                expired.append({
                    "batch_id": b.id,
                    "product_id": b.product_id,
                    "product_name": product_names.get(b.product_id),
                    "use_by": b.use_by.isoformat(),
                    "kitchen_id": b.kitchen_id,
                })
            elif delta <= days_until_expiry:
                near_expiry.append(
                    {
                        "batch_id": b.id,
                        "product_id": b.product_id,
                        "product_name": product_names.get(b.product_id),
                        "use_by": b.use_by.isoformat(),
                        "days_remaining": delta,
                        "kitchen_id": b.kitchen_id,
                    }
                )

    # Sort by severity (implied by order in return)
    return {
        "expired": expired,
        "near_expiry": near_expiry,
        "low_stock": low_stock,
    }


@router.get("/transactions", response_model=list[InventoryTransactionOut])
async def list_transactions(
    kitchen_id: int | None = None,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    kitchen_ids = await _user_kitchens(user, db)
    if not kitchen_ids:
        return []

    query = select(InventoryTransaction).where(InventoryTransaction.kitchen_id.in_(kitchen_ids))
    if kitchen_id:
        await _check_kitchen_access(user, kitchen_id, db)
        query = query.where(InventoryTransaction.kitchen_id == kitchen_id)

    result = await db.execute(query.order_by(InventoryTransaction.timestamp.desc()).limit(limit))
    return list(result.scalars().all())
