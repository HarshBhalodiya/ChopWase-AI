from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import require_role
from app.core.database import get_db
from app.models.sql import (
    CutOption,
    Kitchen,
    Product,
    ProductCutCompatibility,
)
from app.schemas.sql import (
    CatalogueResponse,
    CutOptionIn,
    CutOptionOut,
    KitchenCatalogueItem,
    ProductOut,
)

router = APIRouter(prefix="/catalogue")


@router.get("/products", response_model=list[ProductOut])
async def list_products(db: AsyncSession = Depends(get_db)) -> list[Product]:
    result = await db.execute(select(Product).order_by(Product.name))
    return list(result.scalars().all())


@router.get("/cut-options", response_model=list[CutOptionOut])
async def list_cut_options(db: AsyncSession = Depends(get_db)) -> list[CutOption]:
    result = await db.execute(select(CutOption).order_by(CutOption.id))
    return list(result.scalars().all())


@router.get("/kitchens/{kitchen_id}/catalogue", response_model=CatalogueResponse)
async def kitchen_catalogue(
    kitchen_id: int,
    db: AsyncSession = Depends(get_db),
) -> CatalogueResponse:
    kitchen = await db.get(Kitchen, kitchen_id)
    if kitchen is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Kitchen not found")

    result = await db.execute(
        select(
            Product.id,
            Product.name,
            Product.category,
            Product.base_unit,
            Product.price,
            CutOption.id,
            CutOption.cut_name,
            ProductCutCompatibility.availability,
        )
        .join(ProductCutCompatibility, Product.id == ProductCutCompatibility.product_id)
        .join(CutOption, CutOption.id == ProductCutCompatibility.cut_option_id)
        .where(
            ProductCutCompatibility.kitchen_id == kitchen_id,
            Product.active.is_(True),
        )
        .order_by(Product.name, CutOption.cut_name)
    )
    rows = result.all()
    items = [
        KitchenCatalogueItem(
            product_id=r[0],
            cut_name=r[5],
            cut_id=r[6],
            kitchen_id=kitchen_id,
            availability=r[7],
            product_id=r[0],
            product_name=r[1],
            base_unit=r[3],
            price=float(r[4]),
        )
        for r in rows
    ]
    return CatalogueResponse(kitchen_id=kitchen_id, kitchen_name=kitchen.name, items=items)
