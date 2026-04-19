"""
main.py — BirdSense FastAPI application
"""

import logging
from pathlib import Path
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse

from core.config import get_settings
from core.database import Base, engine, SessionLocal
from core.security import hash_password
from ml.predictor import predictor
from routers import auth, birds, predict, admin

settings = get_settings()
logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("birdsense")


# ── Lifespan (startup / shutdown) ────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 BirdSense starting up …")

    # Create DB tables
    Base.metadata.create_all(bind=engine)

    # Seed admin if not present
    _ensure_admin()

    # Load ML model
    predictor.load()

    # Ensure upload directories exist
    (settings.upload_path / "images").mkdir(parents=True, exist_ok=True)
    (settings.upload_path / "audio").mkdir(parents=True, exist_ok=True)

    logger.info("✅ Startup complete")
    yield
    logger.info("👋 BirdSense shutting down")


def _ensure_admin():
    from models.user import User, UserRole
    db = SessionLocal()
    try:
        if not db.query(User).filter(User.email == settings.ADMIN_EMAIL).first():
            from models.user import User
            admin = User(
                name=settings.ADMIN_NAME,
                email=settings.ADMIN_EMAIL,
                hashed_pw=hash_password(settings.ADMIN_PASSWORD),
                role=UserRole.admin,
            )
            db.add(admin)
            db.commit()
            logger.info("Admin account created: %s", settings.ADMIN_EMAIL)
    finally:
        db.close()


# ── App ──────────────────────────────────────────────────────────────────────

app = FastAPI(
    title="BirdSense API",
    description="AI-powered bird sound recognition and information system",
    version=settings.APP_VERSION,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static file serving for uploads (images, audio)
uploads_dir = Path(settings.UPLOAD_DIR)
uploads_dir.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_dir)), name="uploads")

# ── Routers ──────────────────────────────────────────────────────────────────

app.include_router(auth.router,    prefix="/api")
app.include_router(birds.router,   prefix="/api")
app.include_router(predict.router, prefix="/api")
app.include_router(admin.router,   prefix="/api")


# ── Health check ─────────────────────────────────────────────────────────────

@app.get("/api/health", tags=["System"])
def health():
    return {
        "status":  "ok",
        "app":     settings.APP_NAME,
        "version": settings.APP_VERSION,
        "model_loaded": predictor._loaded,
    }


@app.get("/", tags=["System"])
def root():
    return JSONResponse({
        "message": "BirdSense API is running",
        "docs":    "/api/docs",
        "health":  "/api/health",
    })
