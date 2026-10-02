from contextlib import asynccontextmanager
from dotenv import load_dotenv
import warnings

# Suppress deprecation warnings from google.generativeai and pydantic
warnings.filterwarnings("ignore", category=FutureWarning)
warnings.filterwarnings("ignore", category=UserWarning, module="pydantic")

load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, SessionLocal, engine
from app.routes import auth, disease, recommendation, market, chat, experts, queries, upload, operator_auth, marketplace, farm, analytics, government
from app.government.scheduler import start_scheduler, stop_scheduler

# Import models so Base.metadata.create_all sees them.
# When you add new models, import them here too.
import app.models  # noqa: F401


def _seed_default_tags():
    """Insert default tags if they don't exist yet."""
    from app.models import Tag

    db = SessionLocal()
    try:
        for name in marketplace.DEFAULT_TAGS:
            existing = db.query(Tag).filter(Tag.name == name).first()
            if not existing:
                db.add(Tag(name=name))
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup — create all tables that don't exist yet
    Base.metadata.create_all(bind=engine)
    _seed_default_tags()
    start_scheduler()
    yield
    # Shutdown
    stop_scheduler()


app = FastAPI(title="KrushiRaah API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(disease.router, prefix="/disease", tags=["Disease Detection"])
app.include_router(recommendation.router, prefix="/recommendation", tags=["Crop Recommendation"])
app.include_router(market.router, prefix="/market", tags=["Market Prices"])
app.include_router(chat.router, prefix="/chat", tags=["Chat"])
app.include_router(experts.router, prefix="/experts", tags=["Experts"])
app.include_router(queries.router, prefix="/queries", tags=["Consultation Queries"])
app.include_router(upload.router, prefix="/upload", tags=["Upload"])
app.include_router(operator_auth.router, prefix="/operator", tags=["Operator"])
app.include_router(marketplace.router, prefix="/marketplace", tags=["Marketplace"])
app.include_router(farm.router, prefix="/farm", tags=["Farm"])
app.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
app.include_router(government.router, prefix="/government", tags=["Government Intelligence"])


@app.get("/")
def root():
    return {"message": "KrushiRaah API is running"}
