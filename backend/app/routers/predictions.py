from fastapi import APIRouter, HTTPException
from app.models.schemas import PredictRequest
from app.services import model_training, prediction_engine

router = APIRouter(prefix="/api/predict", tags=["predictions"])


@router.post("/train")
async def train_model():
    try:
        result = model_training.train_model()
        if not result.get("success"):
            raise HTTPException(status_code=400, detail=result.get("error", "Training failed"))
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/match")
async def predict_match(request: PredictRequest):
    try:
        result = prediction_engine.predict_match(request.home_team, request.away_team)
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/expected-goals")
async def expected_goals(request: PredictRequest):
    try:
        result = prediction_engine.estimate_xg(request.home_team, request.away_team)
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/model-status")
async def model_status():
    return model_training.get_model_info()
