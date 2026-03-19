import hashlib
import hmac
import json
import secrets
import threading
from pathlib import Path

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

router = APIRouter()
USERS_FILE = Path(__file__).resolve().parents[2] / "users.json"
USERS_LOCK = threading.Lock()


class AuthRequest(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    email: str


class AuthResponse(BaseModel):
    token: str
    user: UserResponse


def load_users() -> dict[str, dict[str, str]]:
    if not USERS_FILE.exists():
        return {}

    try:
        with USERS_FILE.open("r", encoding="utf-8") as file:
            data = json.load(file)
            if isinstance(data, dict):
                return data
    except (json.JSONDecodeError, OSError):
        pass

    return {}


def save_users(users: dict[str, dict[str, str]]) -> None:
    USERS_FILE.parent.mkdir(parents=True, exist_ok=True)
    with USERS_FILE.open("w", encoding="utf-8") as file:
        json.dump(users, file, indent=2)


def normalize_email(email: str) -> str:
    return email.strip().lower()


def hash_password(password: str, salt: str) -> str:
    return hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        100_000,
    ).hex()


def verify_password(password: str, salt: str, stored_hash: str) -> bool:
    candidate_hash = hash_password(password, salt)
    return hmac.compare_digest(candidate_hash, stored_hash)


def build_auth_response(email: str) -> AuthResponse:
    return AuthResponse(
        token=secrets.token_urlsafe(32),
        user=UserResponse(email=email),
    )


@router.post("/login", response_model=AuthResponse)
def login(data: AuthRequest):
    email = normalize_email(data.email)
    password = data.password.strip()

    if not email or not password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and password are required.",
        )

    with USERS_LOCK:
        users = load_users()
        stored_user = users.get(email)

    if not stored_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account found with this email.",
        )

    if not verify_password(password, stored_user["salt"], stored_user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password.",
        )

    return build_auth_response(stored_user["email"])


@router.post("/signup", response_model=AuthResponse)
def signup(data: AuthRequest):
    email = normalize_email(data.email)
    password = data.password.strip()

    if not email or not password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and password are required.",
        )

    if len(password) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 6 characters.",
        )

    with USERS_LOCK:
        users = load_users()
        if email in users:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists.",
            )

        salt = secrets.token_hex(16)
        users[email] = {
            "email": email,
            "salt": salt,
            "password_hash": hash_password(password, salt),
        }
        save_users(users)

    return build_auth_response(email)
