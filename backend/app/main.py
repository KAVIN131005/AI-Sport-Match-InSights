from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import matches, predictions, players
from app.routers import cricket_matches, cricket_predictions, cricket_players

app = FastAPI(
    title="AI Sports Match Insight Engine",
    description="Sports analytics platform with ML-powered match predictions",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://localhost:3000", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Football Routers
app.include_router(matches.router)
app.include_router(predictions.router)
app.include_router(players.router)

# Cricket Routers
app.include_router(cricket_matches.router)
app.include_router(cricket_predictions.router)
app.include_router(cricket_players.router)


@app.get("/")
async def root():
    return {
        "name": "AI Sports Match Insight Engine",
        "version": "1.0.0",
        "description": "Dual-sport analytics: Football (EPL) + Cricket (IPL 2026)",
        "endpoints": {
            "football": {
                "matches": "/api/matches",
                "predictions": "/api/predict",
                "players": "/api/players",
            },
            "cricket": {
                "matches": "/api/cricket/matches",
                "predictions": "/api/cricket/predict",
                "players": "/api/cricket/players",
            },
            "docs": "/docs",
        },
    }


@app.get("/api/health")
async def health_check():
    from app.services.model_training import is_model_trained
    from app.services.data_processing import load_matches
    from app.services.cricket_model_training import get_cricket_model_info

    df = load_matches()
    cricket_model_info = get_cricket_model_info()

    return {
        "status": "healthy",
        "football": {
            "matches_loaded": len(df),
            "model_trained": is_model_trained(),
            "teams_available": len(set(df["home_team"].tolist() + df["away_team"].tolist())) if not df.empty else 0,
        },
        "cricket": {
            "model_trained": cricket_model_info.get("trained", False),
            "model_accuracy": cricket_model_info.get("accuracy", 0),
        },
    }
