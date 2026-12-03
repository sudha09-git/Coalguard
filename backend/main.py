from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database import engine, SessionLocal
from models import Base
from routers.auth import router as auth_router
from routers.dashboard import router as dashboard_router
from routers.mines import router as mines_router
from routers.compliance import router as compliance_router
from routers.inspections import router as inspections_router
from routers.safety import router as safety_router
from routers.environment import router as environment_router
from routers.other import (
    contractors_router, workers_router, production_router,
    grievances_router, actions_router, alerts_router, ai_router
)
from config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables
    Base.metadata.create_all(bind=engine)

    # Seed demo data
    db = SessionLocal()
    try:
        from seed import seed_database
        seed_database(db)
    except Exception as e:
        print(f"Seed warning: {e}")
    finally:
        db.close()

    yield


app = FastAPI(
    title="CoalGuard AI API",
    description="AI-Powered Smart Governance & Compliance Intelligence Platform for Coal Mines",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000", "http://127.0.0.1:5173", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(dashboard_router)
app.include_router(mines_router)
app.include_router(compliance_router)
app.include_router(inspections_router)
app.include_router(safety_router)
app.include_router(environment_router)
app.include_router(contractors_router)
app.include_router(workers_router)
app.include_router(production_router)
app.include_router(grievances_router)
app.include_router(actions_router)
app.include_router(alerts_router)
app.include_router(ai_router)


@app.get("/")
def root():
    return {
        "app": settings.APP_NAME,
        "version": "1.0.0",
        "status": "running",
        "demo_mode": settings.DEMO_MODE,
        "docs": "/api/docs",
    }


@app.get("/api/health")
def health():
    return {"status": "healthy", "demo_mode": settings.DEMO_MODE}
