"""FeedbackLoop Pro - AI Service entry point (FastAPI).

Skeleton only. No features implemented yet.
"""

from fastapi import FastAPI

app = FastAPI(
    title="FeedbackLoop Pro AI Service",
    description="CSV/XLSX parsing, sentiment analysis, aspect extraction, and recommendations.",
    version="0.1.0",
)


@app.get("/health")
async def health():
    return {"status": "ok", "service": "ai-service"}


@app.get("/")
async def root():
    return {"message": "FeedbackLoop Pro AI Service is running. No features built yet."}
