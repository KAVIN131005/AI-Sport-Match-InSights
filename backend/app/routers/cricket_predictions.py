from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services import cricket_model_training, cricket_prediction_engine

router = APIRouter(prefix="/api/cricket/predict", tags=["cricket-predictions"])


class CricketPredictRequest(BaseModel):
    team1: str
    team2: str


@router.post("/train")
async def train_cricket_model():
    """Train cricket match prediction model"""
    try:
        result = cricket_model_training.train_cricket_model()
        if not result.get("success"):
            raise HTTPException(status_code=400, detail=result.get("error", "Training failed"))
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/match")
async def predict_cricket_match(request: CricketPredictRequest):
    """Predict IPL match winner"""
    try:
        result = cricket_prediction_engine.predict_cricket_match(request.team1, request.team2)
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/expected-runs")
async def estimate_expected_runs(request: CricketPredictRequest):
    """Estimate expected runs for cricket match"""
    try:
        result = cricket_prediction_engine.estimate_expected_runs(request.team1, request.team2)
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/model-status")
async def cricket_model_status():
    """Check cricket model status"""
    return cricket_model_training.get_cricket_model_info()
