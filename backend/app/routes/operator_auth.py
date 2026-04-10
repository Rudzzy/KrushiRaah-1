"""Simple operator authentication — password-based."""

import os

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

router = APIRouter()


class OperatorLoginRequest(BaseModel):
    password: str


@router.post("/login")
def operator_login(data: OperatorLoginRequest):
    expected = os.getenv("OPERATOR_PASSWORD", "krushiraah_admin")
    if data.password != expected:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid operator password",
        )
    return {"authenticated": True, "message": "Operator authenticated"}
