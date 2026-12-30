from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_role
from app.core.database import get_db
from app.models.sql import AuditLog, Kitchen, KitchenMembership, Role, RolePermission, User
from app.schemas.sql import (
    AuditOut,
    KitchenCreate,
    KitchenOut,
    MembershipCreate,
)

router = APIRouter(prefix="/admin")


def _audit(db: AsyncSession, actor_id: int | None, action: str, resource_type: str, resource_id: str | None) -> None:
    db.add(AuditLog(actor_id=actor_id, action=action, resource_type=resource_type, resource_id=resource_id))


@router.post("/kitchens", response_model=KitchenOut, status_code=status.HTTP_201_CREATED)
async def create_kitchen(
    payload: KitchenCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_role("admin")),
) -> Kitchen:
    kitchen = Kitchen(name=payload.name, address=payload.address, status=payload.status)
    db.add(kitchen)
    await db.flush()
    await _audit(db, _, "kitchen.create", "kitchen", str(kitchen.id))
    await db.commit()
    await db.refresh(kitchen)
    return kitchen


@router.get("/kitchens", response_model=list[KitchenOut])
async def list_kitchens(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_role("admin")),
) -> list[Kitchen]:
    result = await db.execute(select(Kitchen).order_by(Kitchen.name))
    return list(result.scalars().all())


@router.post("/memberships", status_code=status.HTTP_201_CREATED)
async def assign_membership(
    payload: MembershipCreate,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_role("admin")),
) -> dict:
    user = await db.get(User, payload.user_id)
    kitchen = await db.get(Kitchen, payload.kitchen_id)
    if user is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    if kitchen is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Kitchen not found")

    existing = await db.execute(
        select(KitchenMembership).where(
            KitchenMembership.user_id == payload.user_id,
            KitchenMembership.kitchen_id == payload.kitchen_id,
        )
    )
    if existing.scalar_one_or_none() is not None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Membership already exists")

    membership = KitchenMembership(
        user_id=payload.user_id,
        kitchen_id=payload.kitchen_id,
        membership_role=payload.membership_role,
    )
    db.add(membership)
    await _audit(db, _, "membership.assign", "kitchen_membership", str(kitchen.id))
    await db.commit()
    return {"message": "Membership assigned", "user_id": payload.user_id, "kitchen_id": payload.kitchen_id}


@router.get("/audit-logs", response_model=list[AuditOut])
async def list_audit_logs(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(require_role("admin")),
) -> list[AuditLog]:
    result = await db.execute(select(AuditLog).order_by(AuditLog.id.desc()).limit(200))
    return list(result.scalars().all())
