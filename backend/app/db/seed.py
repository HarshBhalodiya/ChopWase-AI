import asyncio
from sqlalchemy import select

from app.core.database import AsyncSessionLocal, Base, engine
from app.core.security import hash_password
from app.models.sql import (
    CutOption,
    Kitchen,
    KitchenMembership,
    Product,
    ProductCutCompatibility,
    Role,
    RolePermission,
    User,
)


async def seed() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Roles
        roles = [
            Role(name="customer", description="Customer"),
            Role(name="kitchen_staff", description="Kitchen staff"),
            Role(name="admin", description="Administrator"),
        ]
        for r in roles:
            existing = await session.execute(select(Role).where(Role.name == r.name))
            if existing.scalar_one_or_none() is None:
                session.add(r)
        await session.flush()

        # Kitchens
        kitchens = [
            Kitchen(name="Kitchen Central", address="Downtown", status="active"),
            Kitchen(name="Kitchen West", address="Uptown", status="active"),
        ]
        for k in kitchens:
            existing = await session.execute(select(Kitchen).where(Kitchen.name == k.name))
            if existing.scalar_one_or_none() is None:
                session.add(k)
        await session.flush()

        k_central = (await session.execute(select(Kitchen).where(Kitchen.name == "Kitchen Central"))).scalar_one()
        k_west = (await session.execute(select(Kitchen).where(Kitchen.name == "Kitchen West"))).scalar_one()

        # Users
        pw = hash_password("password123")
        users = [
            User(name="Demo Customer", email="customer@chopwase.ai", password_hash=pw, role="customer", status="active"),
            User(name="Admin", email="admin@chopwase.ai", password_hash=pw, role="admin", status="active"),
            User(name="Staff Central", email="staff_central@chopwase.ai", password_hash=pw, role="kitchen_staff", status="active"),
            User(name="Staff West", email="staff_west@chopwase.ai", password_hash=pw, role="kitchen_staff", status="active"),
        ]
        for u in users:
            existing = await session.execute(select(User).where(User.email == u.email))
            if existing.scalar_one_or_none() is None:
                session.add(u)
        await session.flush()

        staff_central = (await session.execute(select(User).where(User.email == "staff_central@chopwase.ai"))).scalar_one()
        staff_west = (await session.execute(select(User).where(User.email == "staff_west@chopwase.ai"))).scalar_one()

        # Memberships
        for staff, kitchen in [(staff_central, k_central), (staff_west, k_west)]:
            existing = await session.execute(
                select(KitchenMembership).where(
                    KitchenMembership.user_id == staff.id,
                    KitchenMembership.kitchen_id == kitchen.id,
                )
            )
            if existing.scalar_one_or_none() is None:
                session.add(KitchenMembership(user_id=staff.id, kitchen_id=kitchen.id, membership_role="staff"))

        # Cut options
        cuts = [
            CutOption(cut_name="Dice", description="Cubes"),
            CutOption(cut_name="Slices", description="Round or lengthwise slices"),
            CutOption(cut_name="Julienne", description="Thin strips"),
            CutOption(cut_name="Batons", description="Thicker sticks"),
            CutOption(cut_name="Custom size", description="Controlled dimensions"),
            CutOption(cut_name="Chopped", description="Rough/standard chop"),
            CutOption(cut_name="Grated", description="Grated produce"),
            CutOption(cut_name="Peeled", description="Peeled only"),
        ]
        for c in cuts:
            existing = await session.execute(select(CutOption).where(CutOption.cut_name == c.cut_name))
            if existing.scalar_one_or_none() is None:
                session.add(c)
        await session.flush()
        cut_map = {c.cut_name: c for c in (await session.execute(select(CutOption))).scalars().all()}

        # Products
        products = [
            Product(name="Carrot", category="root", base_unit="kg", price=60),
            Product(name="Tomato", category="fruit", base_unit="kg", price=40),
            Product(name="Cucumber", category="fruit", base_unit="kg", price=50),
            Product(name="Onion", category="root", base_unit="kg", price=35),
            Product(name="Cabbage", category="leafy", base_unit="kg", price=45),
        ]
        for p in products:
            existing = await session.execute(select(Product).where(Product.name == p.name))
            if existing.scalar_one_or_none() is None:
                session.add(p)
        await session.flush()
        prod_map = {p.name: p for p in (await session.execute(select(Product))).scalars().all()}

        # Compatibility: grated only for carrot, cucumber; peeled for all
        grated_ok = {"Carrot", "Cucumber"}
        for prod_name, prod in prod_map.items():
            for cut_name, cut in cut_map.items():
                if cut_name == "Grated" and prod_name not in grated_ok:
                    continue
                for kitchen in (k_central, k_west):
                    existing = await session.execute(
                        select(ProductCutCompatibility).where(
                            ProductCutCompatibility.product_id == prod.id,
                            ProductCutCompatibility.cut_option_id == cut.id,
                            ProductCutCompatibility.kitchen_id == kitchen.id,
                        )
                    )
                    if existing.scalar_one_or_none() is None:
                        session.add(
                            ProductCutCompatibility(
                                product_id=prod.id,
                                cut_option_id=cut.id,
                                kitchen_id=kitchen.id,
                                availability="available",
                            )
                        )

        await session.commit()
    print("Seed complete: schema ensured and demo data populated.")


if __name__ == "__main__":
    asyncio.run(seed())
