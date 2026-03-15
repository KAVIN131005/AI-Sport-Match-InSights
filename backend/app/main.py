from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import matches, predictions, players

app = FastAPI(
    title="AI Sports Match Insight Engine",
    description="Sports analytics platform with ML-powered match predictions",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(matches.router)
app.include_router(predictions.router)
app.include_router(players.router)


@app.get("/")
async def root():
    return {
        "name": "AI Sports Match Insight Engine",
        "version": "1.0.0",
        "endpoints": {
            "matches": "/api/matches",
            "predictions": "/api/predict",
            "players": "/api/players",
            "docs": "/docs",
        },
    }


@app.get("/api/health")
async def health_check():
    from app.services.model_training import is_model_trained
    from app.services.data_processing import load_matches

    df = load_matches()
    return {
        "status": "healthy",
        "matches_loaded": len(df),
        "model_trained": is_model_trained(),
        "teams_available": len(set(df["home_team"].tolist() + df["away_team"].tolist())) if not df.empty else 0,
    }
