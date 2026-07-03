from pydantic import BaseModel
from typing import Any


class AnalysisRequest(BaseModel):
    dataset_id: str
    columns: list[str]
    rows: list[dict[str, Any]]


class ChartSuggestion(BaseModel):
    title: str
    chart_type: str
    x_field: str
    y_field: str


class AnomalyResult(BaseModel):
    row: int
    field: str
    value: float
    z_score: float


class AnalysisResponse(BaseModel):
    dataset_id: str
    status: str
    chart_suggestions: list[ChartSuggestion]
    anomalies: list[AnomalyResult]
    summary: str
