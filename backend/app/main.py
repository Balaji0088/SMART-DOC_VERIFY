import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from app.config import get_settings
from app.database import init_db
from app.routes import auth, image, printed_doc, handwritten, admin

settings = get_settings()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle."""
    logger.info("🚀 Initializing Smart Document Verification System...")
    init_db()

    # Seed admin user if not exists
    from app.database import SessionLocal
    from app.models.user import User, UserRole
    from app.core.security import hash_password

    db = SessionLocal()
    try:
        admin_exists = db.query(User).filter(User.username == "admin").first()
        if not admin_exists:
            admin_user = User(
                email="admin@docverify.ai",
                username="admin",
                full_name="System Administrator",
                hashed_password=hash_password("Admin@1234"),
                role=UserRole.ADMIN,
            )
            db.add(admin_user)
            db.commit()
            logger.info("✅ Default admin user created — username: admin / password: Admin@1234")
    finally:
        db.close()

    # Ensure upload directories exist
    for folder in ["uploads/images", "uploads/printed", "uploads/handwritten"]:
        Path(folder).mkdir(parents=True, exist_ok=True)

    logger.info("✅ System ready.")
    yield
    logger.info("👋 Shutting down...")


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "Production-ready AI-powered document verification system. "
        "Supports image forgery detection, printed OCR, and handwritten NLP validation."
    ),
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global error handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error on {request.url}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "path": str(request.url)},
    )

# Register routers
PREFIX = "/api/v1"
app.include_router(auth.router, prefix=PREFIX)
app.include_router(image.router, prefix=PREFIX)
app.include_router(printed_doc.router, prefix=PREFIX)
app.include_router(handwritten.router, prefix=PREFIX)
app.include_router(admin.router, prefix=PREFIX)


@app.get("/", tags=["Health"])
def root():
    return {
        "system": settings.app_name,
        "version": settings.app_version,
        "status": "operational",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy", "version": settings.app_version}
