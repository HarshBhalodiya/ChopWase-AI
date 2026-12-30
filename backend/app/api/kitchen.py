from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.sql import (
    AuditLog,
    CutOption,
    Kitchen,
    KitchenMembership,
    Order,
    OrderItem,
    OrderStatusHistory,
    Product,
)
from app.schemas.sql import OrderItemOut, OrderOut, OrderStatusHistoryOut, StatusUpdateRequest

router = APIRouter(prefix="/kitchen", tags=["kitchen"])

# Allowed forward transitions. Any -> Cancelled is permitted for staff/admin.
TRANSITIONS: dict[str, set[str]] = {
    "queued": {"accepted", "cancelled"},
    "accepted": {"preparing", "cancelled"},
    "preparing": {"packed", "cancelled"},
    "packed": {"ready", "cancelled"},
    "ready": {"completed", "cancelled"},
    "completed": set(),
    "cancelled": set(),
}

_AS_ALLOWED_STATUSES = set(TRANSITIONS.keys()) | {"completed", "cancelled"}


async def _user_kitchens(user, db: AsyncSession) -> list[int]:
    if user.role == "admin":
        result = await db.execute(select(Kitchen.id))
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


@router.get("/orders", response_model=list[OrderOut])
async def kitchen_orders(
    status: str | None = None,
    page: int = 1,
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
) -> list[OrderOut]:
    kitchen_ids = await _user_kitchens(user, db)
    if not kitchen_ids:
        return []

    if status and status not in _AS_ALLOWED_STATUSES:
        raise HTTPException(status_code=422, detail=f"Invalid status filter: {status}")

    query = (
        select(Order)
        .where(Order.kitchen_id.in_(kitchen_ids))
        .order_by(Order.created_at.desc(), Order.id.desc())
        .limit(limit)
        .offset((page - 1) * limit)
        .options(selectinload(Order.items))
    )
    if status:
        query = query.where(Order.status == status)

    result = await db.execute(query)
    orders = list(result.scalars().all())

    all_product_ids = {it.product_id for o in orders for it in o.items}
    all_cut_ids = {it.cut_option_id for o in orders for it in o.items if it.cut_option_id}

    product_names = {}
    if all_product_ids:
        pres = await db.execute(select(Product).where(Product.id.in_(all_product_ids)))
        for p in pres.scalars().all():
            product_names[p.id] = p.name

    cut_names = {}
    if all_cut_ids:
        cres = await db.execute(select(CutOption).where(CutOption.id.in_(all_cut_ids)))
        for c in cres.scalars().all():
            cut_names[c.id] = c.cut_name

    out = []
    for o in orders:
        out.append(
            OrderOut(
                id=o.id,
                customer_id=o.customer_id,
                kitchen_id=o.kitchen_id,
                status=o.status,
                total=float(o.total),
                idempotency_key=o.idempotency_key,
                version=o.version,
                created_at=o.created_at,
                items=[
                    OrderItemOut(
                        id=it.id,
                        product_id=it.product_id,
                        product_name=product_names.get(it.product_id, f"Product {it.product_id}"),
                        cut_option_id=it.cut_option_id,
                        cut_name=cut_names.get(it.cut_option_id) if it.cut_option_id else None,
                        quantity=float(it.quantity),
                        unit=it.unit,
                        price_snapshot=float(it.price_snapshot),
                    )
                    for it in o.items
                ],
                status_history=[],
            )
        )
    return out


@router.get("/orders/{order_id}", response_model=OrderOut)
async def kitchen_order_detail(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
) -> OrderOut:
    result = await db.execute(
        select(Order)
        .where(Order.id == order_id)
        .options(selectinload(Order.items))
    )
    order = result.scalar_one_or_none()
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    await _check_kitchen_access(user, order.kitchen_id, db)

    product_ids = [it.product_id for it in order.items]
    product_names = {}
    if product_ids:
        pres = await db.execute(select(Product).where(Product.id.in_(product_ids)))
        for p in pres.scalars().all():
            product_names[p.id] = p.name

    cut_ids = [it.cut_option_id for it in order.items if it.cut_option_id]
    cut_names = {}
    if cut_ids:
        cres = await db.execute(select(CutOption).where(CutOption.id.in_(cut_ids)))
        for c in cres.scalars().all():
            cut_names[c.id] = c.cut_name

    history_result = await db.execute(
        select(OrderStatusHistory)
        .where(OrderStatusHistory.order_id == order_id)
        .order_by(OrderStatusHistory.changed_at.asc(), OrderStatusHistory.id.asc())
    )
    history = list(history_result.scalars().all())

    return OrderOut(
        id=order.id,
        customer_id=order.customer_id,
        kitchen_id=order.kitchen_id,
        status=order.status,
        total=float(order.total),
        idempotency_key=order.idempotency_key,
        version=order.version,
        created_at=order.created_at,
        items=[
            OrderItemOut(
                id=it.id,
                product_id=it.product_id,
                product_name=product_names.get(it.product_id, f"Product {it.product_id}"),
                cut_option_id=it.cut_option_id,
                cut_name=cut_names.get(it.cut_option_id) if it.cut_option_id else None,
                quantity=float(it.quantity),
                unit=it.unit,
                price_snapshot=float(it.price_snapshot),
            )
            for it in order.items
        ],
        status_history=[
            OrderStatusHistoryOut(
                id=h.id,
                order_id=h.order_id,
                status=h.status,
                from_status=h.from_status,
                to_status=h.to_status,
                actor_id=h.actor_id,
                notes=h.notes,
                changed_at=h.changed_at,
            )
            for h in history
        ],
    )


@router.patch("/orders/{order_id}/status", response_model=dict)
async def update_order_status(
    order_id: int,
    payload: StatusUpdateRequest,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
) -> dict:
    result = await db.execute(
        select(Order).where(Order.id == order_id).with_for_update()
    )
    order = result.scalar_one_or_none()
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    await _check_kitchen_access(user, order.kitchen_id, db)

    new_status = payload.status.lower()
    allowed = TRANSITIONS.get(order.status, set())
    if new_status not in allowed:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={
                "error": "invalid_status_transition",
                "current_status": order.status,
                "requested_status": new_status,
                "allowed_transitions": sorted(allowed),
            },
        )

    if payload.version is not None and payload.version != order.version:
        raise HTTPException(status_code=409, detail="Order has been modified; reload and retry")

    if new_status == order.status:
        # Idempotent duplicate submission: return current state without a new history row.
        return {"id": order.id, "status": order.status, "version": order.version, "history": []}

    history = OrderStatusHistory(
        order_id=order.id,
        status=new_status,
        from_status=order.status,
        to_status=new_status,
        actor_id=user.id,
        notes=payload.notes,
    )
    db.add(history)
    order.status = new_status
    order.version += 1
    db.add(
        AuditLog(
            actor_id=user.id,
            action=f"order.status.{new_status}",
            resource_type="order",
            resource_id=str(order.id),
        )
    )
    await db.commit()

    return {
        "id": order.id,
        "status": new_status,
        "version": order.version,
        "history": [],
    }
