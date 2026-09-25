"""FastAPI Main Application for LegalClarity AI."""

import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import engine, Base, SessionLocal
from app.models.user import User
from app.services.auth_service import get_password_hash
from app.api.auth import router as auth_router
from app.api.documents import router as documents_router
from app.api.analysis import router as analysis_router
from app.api.qa import router as qa_router
from app.api.scenarios import router as scenarios_router
from app.api.comparisons import router as comparisons_router
from app.api.checklists import router as checklists_router

logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("legalclarity")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure tables are created
    logger.info("Initializing database tables...")
    Base.metadata.create_all(bind=engine)

    # Ensure upload path exists
    settings.upload_path.mkdir(parents=True, exist_ok=True)

    # Seed default demo user if not present
    db = SessionLocal()
    try:
        demo_user = db.query(User).filter(User.email == "demo@legalclarity.ai").first()
        if not demo_user:
            logger.info("Creating default demo user: demo@legalclarity.ai")
            demo_user = User(
                email="demo@legalclarity.ai",
                hashed_password=get_password_hash("demopassword123"),
                full_name="Sarah Jenkins (Demo Contractor)",
                is_demo=True,
            )
            db.add(demo_user)
            db.commit()
    except Exception as e:
        logger.error(f"Error seeding demo user: {e}")
    finally:
        db.close()

    yield
    # Shutdown logic if any


app = FastAPI(
    title="LegalClarity AI API",
    description="Intelligent legal document understanding, risk detection, timeline extraction, and lawyer preparation.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*", settings.frontend_url, "http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routers
app.include_router(auth_router)
app.include_router(documents_router)
app.include_router(analysis_router)
app.include_router(qa_router)
app.include_router(scenarios_router)
app.include_router(comparisons_router)
app.include_router(checklists_router)


@app.get("/health", tags=["system"])
def health_check():
    return {
        "status": "healthy",
        "mock_ai": settings.use_mock_ai,
        "database": "connected",
        "version": "1.0.0",
    }


@app.get("/", tags=["system"])
def root():
    return {
        "name": "LegalClarity AI API",
        "tagline": "Understand your legal documents. Before they become legal problems.",
        "docs_url": "/docs",
        "status": "online",
    }
