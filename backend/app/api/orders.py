from decimal import Decimal
from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.sql import (
    CutOption,
    Kitchen,
    KitchenMembership,
    Order,
    OrderItem,
    OrderStatusHistory,
    Product,
    ProductCutCompatibility,
)
from app.schemas.sql import (
    CartItemIn,
    CartItemOut,
    CartValidateRequest,
    CartValidateResponse,
    OrderCreateRequest,
    OrderOut,
)

router = APIRouter(prefix="/orders")

MAX_PER_SKU = 5


async def _validate_and_price(items: List[CartItemIn], kitchen_id: int, db: AsyncSession):
    """Validate compatibility, active product, quantity and price. Returns (lines, total)."""
    lines = []
    total = Decimal("0")
    for it in items:
        comp = await db.execute(
            select(ProductCutCompatibility).where(
                ProductCutCompatibility.kitchen_id == kitchen_id,
                ProductCutCompatibility.product_id == it.product_id,
                ProductCutCompatibility.cut_option_id == it.cut_option_id,
                ProductCutCompatibility.availability == "available",
            )
        )
        if comp.scalar_one_or_none() is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Incompatible product-cut combination for product {it.product_id}",
            )
        prod = await db.get(Product, it.product_id)
        if prod is None or not prod.active:
            raise HTTPException(status_code=404, detail="Product not found")
        if it.quantity > MAX_PER_SKU:
            raise HTTPException(status_code=422, detail=f"Maximum {MAX_PER_SKU} per SKU per order")
        price = Decimal(str(prod.price))
        total += price * Decimal(str(it.quantity))
        cut = await db.get(CutOption, it.cut_option_id) if it.cut_option_id else None
        lines.append((it, prod, price, cut))
    return lines, total


async def _eligible_kitchens(items: List[CartItemIn], db: AsyncSession) -> list[int]:
    kitchens = (await db.execute(select(Kitchen).where(Kitchen.status == "active"))).scalars().all()
    eligible = []
    for k in kitchens:
        ok = True
        for it in items:
            comp = await db.execute(
                select(ProductCutCompatibility).where(
                    ProductCutCompatibility.kitchen_id == k.id,
                    ProductCutCompatibility.product_id == it.product_id,
                    ProductCutCompatibility.cut_option_id == it.cut_option_id,
                    ProductCutCompatibility.availability == "available",
                )
            )
            if comp.scalar_one_or_none() is None:
                ok = False
                break
        if ok:
            eligible.append(k.id)
    return eligible


async def _load_order(order_id: int, db: AsyncSession) -> Order:
    result = await db.execute(
        select(Order).where(Order.id == order_id).options(selectinload(Order.items))
    )
    return result.scalar_one()


@router.post("/cart/validate", response_model=CartValidateResponse)
async def validate_cart(
    payload: CartValidateRequest,
    db: AsyncSession = Depends(get_db),
) -> CartValidateResponse:
    kitchen = await db.get(Kitchen, payload.kitchen_id)
    if kitchen is None:
        raise HTTPException(status_code=404, detail="Kitchen not found")

    lines, total = await _validate_and_price(payload.items, payload.kitchen_id, db)
    out_items = [
        CartItemOut(
            product_id=prod.id,
            product_name=prod.name,
            cut_option_id=it.cut_option_id,
            cut_name=cut.cut_name if cut else None,
            quantity=it.quantity,
            unit=it.unit,
            unit_price=float(price),
            line_total=float(price * Decimal(str(it.quantity))),
        )
        for it, prod, price, cut in lines
    ]
    return CartValidateResponse(
        kitchen_id=payload.kitchen_id,
        kitchen_name=kitchen.name,
        items=out_items,
        total=float(total),
    )


from fastapi import Response

@router.post("", response_model=OrderOut)
async def create_order(
    payload: OrderCreateRequest,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
) -> Order:
    kitchen_id = payload.kitchen_id
    items = payload.items
    # idempotency: duplicate key returns the original order
    if payload.idempotency_key:
        existing = await db.execute(
            select(Order).where(Order.idempotency_key == payload.idempotency_key)
        )
        ex = existing.scalar_one_or_none()
        if ex is not None:
            return await _load_order(ex.id, db)

    kitchen = await db.get(Kitchen, kitchen_id)
    if kitchen is None:
        raise HTTPException(status_code=404, detail="Kitchen not found")

    lines, total = await _validate_and_price(items, kitchen_id, db)

    # deterministic kitchen assignment: eligible, lowest current order load
    eligible = await _eligible_kitchens(items, db)
    if not eligible:
        raise HTTPException(status_code=409, detail="No eligible kitchen with matching catalogue")

    loads = {}
    for kid in eligible:
        r = await db.execute(select(func.count(Order.id)).where(Order.kitchen_id == kid))
        loads[kid] = r.scalar() or 0
    assigned = min(eligible, key=lambda k: loads[k])

    order = Order(
        customer_id=user.id,
        kitchen_id=assigned,
        status="queued",
        total=float(total),
        idempotency_key=payload.idempotency_key,
    )
    db.add(order)
    await db.flush()

    for it, prod, price, cut in lines:
        db.add(
            OrderItem(
                order_id=order.id,
                product_id=prod.id,
                cut_option_id=it.cut_option_id,
                quantity=it.quantity,
                unit=it.unit,
                price_snapshot=float(price),
            )
        )

    db.add(OrderStatusHistory(order_id=order.id, status="pending", from_status=None, to_status="pending", actor_id=user.id))
    db.add(OrderStatusHistory(order_id=order.id, status="queued", from_status="pending", to_status="queued", actor_id=user.id))
    await db.commit()
    return await _load_order(order.id, db)


@router.get("/my", response_model=list[OrderOut])
async def my_orders(
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
) -> list[Order]:
    result = await db.execute(
        select(Order)
        .where(Order.customer_id == user.id)
        .order_by(Order.created_at.desc())
        .options(selectinload(Order.items))
    )
    return list(result.scalars().all())


@router.get("/kitchen/{kitchen_id}", response_model=list[OrderOut])
async def kitchen_orders(
    kitchen_id: int,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
) -> list[Order]:
    if user.role != "admin":
        mem = await db.execute(
            select(KitchenMembership).where(
                KitchenMembership.user_id == user.id,
                KitchenMembership.kitchen_id == kitchen_id,
            )
        )
        if mem.scalar_one_or_none() is None:
            raise HTTPException(status_code=403, detail="No access to this kitchen")

    result = await db.execute(
        select(Order)
        .where(Order.kitchen_id == kitchen_id)
        .order_by(Order.created_at.desc())
        .options(selectinload(Order.items))
    )
    return list(result.scalars().all())


@router.get("/{order_id}", response_model=OrderOut)
async def order_detail(
    order_id: int,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
) -> Order:
    result = await db.execute(
        select(Order).where(Order.id == order_id).options(selectinload(Order.items))
    )
    order = result.scalar_one_or_none()
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")
    # customers can only see their own orders
    if user.role == "customer" and order.customer_id != user.id:
        raise HTTPException(status_code=403, detail="No access")
    # kitchen staff must have membership
    if user.role == "kitchen_staff":
        mem = await db.execute(
            select(KitchenMembership).where(
                KitchenMembership.user_id == user.id,
                KitchenMembership.kitchen_id == order.kitchen_id,
            )
        )
        if mem.scalar_one_or_none() is None:
            raise HTTPException(status_code=403, detail="No access to this kitchen")
    return order
