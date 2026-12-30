from datetime import timezone

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.api.deps import get_current_kitchen_ids, get_current_user
from app.core.config import settings
from app.core.database import get_db
from app.core.security import (
    ACCESS_TOKEN_EXPIRE_MINUTES,
    create_access_token,
    create_refresh_token,
    decode_access_token,
    verify_password,
)
from app.models.sql import User, KitchenMembership
from app.schemas.sql import (
    AuthResponse,
    LoginRequest,
    MeResponse,
    RefreshRequest,
    TokenPair,
    UserPublic,
)

router = APIRouter(prefix="/auth")


def _user_kitchens(user: User) -> list[int]:
    return [m.kitchen_id for m in user.memberships]


async def _user_kitchen_ids(db: AsyncSession, user_id: int) -> list[int]:
    result = await db.execute(
        select(KitchenMembership.kitchen_id).where(KitchenMembership.user_id == user_id)
    )
    return [row[0] for row in result.all()]


@router.post("/login", response_model=AuthResponse)
async def login(
    payload: LoginRequest,
    db: AsyncSession = Depends(get_db),
) -> AuthResponse:
    result = await db.execute(
        select(User).where(User.email == payload.email.lower())
    )
    user = result.scalar_one_or_none()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    if user.status != "active":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Account disabled")

    kitchen_ids = await _user_kitchen_ids(db, user.id)
    access_token = create_access_token(user.id, user.role, kitchen_ids)
    refresh_token = create_refresh_token(user.id)
    return AuthResponse(
        user=UserPublic(
            id=user.id,
            name=user.name,
            email=user.email,
            role=user.role,
            status=user.status,
            kitchen_ids=kitchen_ids,
        ),
        token=TokenPair(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer",
            expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        ),
    )


@router.post("/refresh")
async def refresh(payload: RefreshRequest) -> dict:
    payload_decoded = decode_access_token(payload.refresh_token)
    if payload_decoded is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    if payload_decoded.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token type")

    from app.core.database import AsyncSessionLocal

    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(User).where(User.id == int(payload_decoded["sub"]))
        )
        user = result.scalar_one_or_none()
        if user is None or user.status != "active":
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
        kitchen_ids = await _user_kitchen_ids(db, user.id)
        access_token = create_access_token(user.id, user.role, kitchen_ids)
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        }


@router.get("/me", response_model=MeResponse)
async def me(
    user: User = Depends(get_current_user),
    kitchen_ids: list[int] = Depends(get_current_kitchen_ids),
) -> MeResponse:
    return MeResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        role=user.role,
        status=user.status,
        kitchen_ids=kitchen_ids,
    )


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(response: Response) -> None:
    # Stateless JWT: client discards token. Respond 204.
    response.status_code = status.HTTP_204_NO_CONTENT
