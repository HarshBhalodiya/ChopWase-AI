from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.admin import router as admin_router
from app.api.auth import router as auth_router
from app.api.catalogue import router as catalogue_router
from app.api.health import router as health_router
from app.api.inventory import router as inventory_router
from app.api.kitchen import router as kitchen_router
from app.api.orders import router as orders_router
from app.core.config import settings

app = FastAPI(title="ChopWase AI", version=settings.API_VERSION)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router, prefix="/api/v1")
app.include_router(auth_router, prefix="/api/v1")
app.include_router(catalogue_router, prefix="/api/v1")
app.include_router(orders_router, prefix="/api/v1")
app.include_router(kitchen_router, prefix="/api/v1")
app.include_router(inventory_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")


@app.get("/")
async def root() -> dict:
    return {"name": "ChopWase AI", "version": settings.API_VERSION}