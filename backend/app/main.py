from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import auth, disease, recommendation, market, chat

app = FastAPI(title="KrushiRaah API", version="1.0.0")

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


@app.get("/")
def root():
    return {"message": "KrushiRaah API is running"}
