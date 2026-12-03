"""API route stubs. No features implemented yet."""

from fastapi import APIRouter

router = APIRouter()


@router.get("/ping")
async def ping():
    return {"ping": "pong"}
