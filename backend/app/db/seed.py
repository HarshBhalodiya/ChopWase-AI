import asyncio

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import AsyncSessionLocal, Base, engine


async def seed() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Placeholder seed: roles, kitchens, permissions added in Phase 2.
        await session.execute(text("SELECT 1"))
        await session.commit()
    print("Seed complete: database schema ensured.")


if __name__ == "__main__":
    asyncio.run(seed())