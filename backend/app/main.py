from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routes import auth, disease, recommendation, market, chat, experts, queries, upload, operator_auth

# Import models so Base.metadata.create_all sees them.
# When you add new models, import them here too.
import app.models  # noqa: F401


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup — create all tables that don't exist yet
    Base.metadata.create_all(bind=engine)
    yield
    # Shutdown — nothing to clean up for SQLite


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


@app.get("/")
def root():
    return {"message": "KrushiRaah API is running"}
