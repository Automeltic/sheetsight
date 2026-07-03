from fastapi import APIRouter, HTTPException
from app.models.schemas import AnalysisRequest, AnalysisResponse, ChartSuggestion, AnomalyResult
from app.services.analyzer import analyze_data

router = APIRouter()


@router.post("/analyze", response_model=AnalysisResponse)
async def analyze(request: AnalysisRequest):
    try:
        result = analyze_data(request)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
