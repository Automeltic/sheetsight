import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from app.models.schemas import AnalysisRequest, AnalysisResponse, ChartSuggestion, AnomalyResult


def analyze_data(request: AnalysisRequest) -> AnalysisResponse:
    columns = request.columns
    rows = request.rows

    if not rows or not columns:
        return AnalysisResponse(
            dataset_id=request.dataset_id,
            status="completed",
            chart_suggestions=[],
            anomalies=[],
            summary="No data to analyze.",
        )

    numeric_columns = []
    for col in columns:
        vals = [r.get(col) for r in rows if r.get(col) is not None]
        numeric_vals = []
        for v in vals:
            try:
                numeric_vals.append(float(v))
            except (ValueError, TypeError):
                pass
        if len(numeric_vals) > 2:
            numeric_columns.append(col)

    chart_suggestions = []
    for i, col in enumerate(numeric_columns[:3]):
        chart_type = "bar" if i == 0 else "line" if i == 1 else "pie"
        x_field = columns[0]
        y_field = col
        chart_suggestions.append(
            ChartSuggestion(
                title=f"{col} Analysis",
                chart_type=chart_type,
                x_field=x_field,
                y_field=y_field,
            )
        )

    anomalies = []
    for col in numeric_columns[:5]:
        vals = []
        for r in rows:
            try:
                vals.append(float(r.get(col, 0)))
            except (ValueError, TypeError):
                vals.append(0.0)
        if len(vals) < 3:
            continue
        arr = np.array(vals)
        mean = np.mean(arr)
        std = np.std(arr)
        if std == 0:
            continue
        z_scores = np.abs((arr - mean) / std)
        for idx, z in enumerate(z_scores):
            if z > 2:
                anomalies.append(
                    AnomalyResult(
                        row=idx,
                        field=col,
                        value=float(arr[idx]),
                        z_score=round(float(z), 2),
                    )
                )

    if len(numeric_columns) >= 2 and len(rows) >= 5:
        try:
            data_matrix = []
            for r in rows:
                row_vals = []
                for col in numeric_columns[:5]:
                    try:
                        row_vals.append(float(r.get(col, 0)))
                    except (ValueError, TypeError):
                        row_vals.append(0.0)
                data_matrix.append(row_vals)
            X = np.array(data_matrix)
            scaler = StandardScaler()
            X_scaled = scaler.fit_transform(X)
            kmeans = KMeans(n_clusters=min(3, len(rows)), random_state=42, n_init=10)
            kmeans.fit(X_scaled)
        except Exception:
            pass

    summary_parts = []
    summary_parts.append(f"Analysis complete for dataset.")
    summary_parts.append(f"Found {len(numeric_columns)} numeric columns out of {len(columns)} total columns.")
    summary_parts.append(f"Detected {len(anomalies)} anomalies using z-score method.")
    if chart_suggestions:
        summary_parts.append(f"Recommended chart: {chart_suggestions[0].title} ({chart_suggestions[0].chart_type}).")

    return AnalysisResponse(
        dataset_id=request.dataset_id,
        status="completed",
        chart_suggestions=chart_suggestions,
        anomalies=anomalies,
        summary=" ".join(summary_parts),
    )
