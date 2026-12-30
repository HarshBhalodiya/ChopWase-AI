from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class TokenPair(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class RefreshRequest(BaseModel):
    refresh_token: str


class UserPublic(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    status: str
    kitchen_ids: list[int] = Field(default_factory=list)


class MeResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    status: str
    kitchen_ids: list[int]


class KitchenIn(BaseModel):
    name: str
    address: Optional[str] = None
    status: str = "active"


class KitchenOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    address: Optional[str] = None
    status: str


class KitchenCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    address: Optional[str] = None
    status: str = "active"


class MembershipCreate(BaseModel):
    user_id: int
    kitchen_id: int
    membership_role: str = "staff"


class CutOptionIn(BaseModel):
    cut_name: str = Field(min_length=1, max_length=50)
    description: Optional[str] = None
    validation_rules: Optional[str] = None
    active: bool = True


class CutOptionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    cut_name: str
    description: Optional[str] = None
    validation_rules: Optional[str] = None
    active: bool


class ProductCutOut(BaseModel):
    cut_name: str
    cut_id: int
    kitchen_id: int
    availability: str


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    category: Optional[str] = None
    base_unit: str
    price: float
    active: bool


class KitchenCatalogueItem(ProductCutOut):
    product_id: int
    product_name: str
    base_unit: str
    price: float


class CatalogueResponse(BaseModel):
    kitchen_id: int
    kitchen_name: str
    items: list[KitchenCatalogueItem]


class AuditOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    actor_id: Optional[int] = None
    action: str
    resource_type: Optional[str] = None
    resource_id: Optional[str] = None
    timestamp: datetime


class CartItemIn(BaseModel):
    product_id: int
    cut_option_id: int | None = None
    quantity: float = Field(gt=0)
    unit: str


class CartItemOut(BaseModel):
    product_id: int
    product_name: str
    cut_option_id: int | None
    cut_name: str | None
    quantity: float
    unit: str
    unit_price: float
    line_total: float


class CartValidateRequest(BaseModel):
    kitchen_id: int
    items: list[CartItemIn]


class CartValidateResponse(BaseModel):
    kitchen_id: int
    kitchen_name: str
    items: list[CartItemOut]
    total: float


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    cut_option_id: int | None
    quantity: float
    unit: str
    price_snapshot: float


class OrderOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    kitchen_id: int
    status: str
    total: float
    idempotency_key: str | None
    created_at: datetime
    items: list[OrderItemOut] = []


class OrderCreateRequest(BaseModel):
    kitchen_id: int
    items: list[CartItemIn]
    idempotency_key: str | None = None


class AuthResponse(BaseModel):
    user: UserPublic
    token: TokenPair
