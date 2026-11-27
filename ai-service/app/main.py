from fastapi import FastAPI
from app.api.routes import router
from app.core.config import get_settings

settings = get_settings()
is_prod = settings.app_env.lower() == "production"

app = FastAPI(
    title="NutriLens AI Service",
    version="1.0.0",
    docs_url=None if is_prod else "/docs",
    redoc_url=None if is_prod else "/redoc",
    openapi_url=None if is_prod else "/openapi.json",
)

app.include_router(router)
