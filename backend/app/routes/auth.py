import hashlib
import hmac
import secrets

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User
from app.models import Session as SessionModel
from app.deps import get_current_user

router = APIRouter()


class AuthRequest(BaseModel):
    email: str
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    name: str | None = None
    mobile_number: str | None = None
    location: str | None = None
    profile_picture: str | None = None

class ProfileUpdateRequest(BaseModel):
    name: str | None = None
    mobile_number: str | None = None
    location: str | None = None
    profile_picture: str | None = None


class AuthResponse(BaseModel):
    token: str
    user: UserResponse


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


def _create_session(db: Session, user_id: int) -> str:
    """Generate a token, persist it in the sessions table, and return it."""
    token = secrets.token_urlsafe(32)
    db.add(SessionModel(user_id=user_id, token=token))
    db.commit()
    return token


def build_auth_response(db: Session, user_id: int, email: str, name: str | None = None, mobile_number: str | None = None, location: str | None = None, profile_picture: str | None = None) -> AuthResponse:
    token = _create_session(db, user_id)
    return AuthResponse(
        token=token,
        user=UserResponse(id=user_id, email=email, name=name, mobile_number=mobile_number, location=location, profile_picture=profile_picture),
    )


@router.post("/login", response_model=AuthResponse)
def login(data: AuthRequest, db: Session = Depends(get_db)):
    email = normalize_email(data.email)
    password = data.password.strip()

    if not email or not password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email and password are required.",
        )

    stored_user = db.query(User).filter(User.email == email).first()

    if not stored_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account found with this email.",
        )

    if not verify_password(password, stored_user.salt, stored_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password.",
        )

    return build_auth_response(db, stored_user.id, stored_user.email, stored_user.name, stored_user.mobile_number, stored_user.location, stored_user.profile_picture)

@router.get("/me", response_model=UserResponse)
def get_me(user: User = Depends(get_current_user)):
    return user

@router.put("/profile", response_model=UserResponse)
def update_profile(data: ProfileUpdateRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if data.name is not None:
        user.name = data.name
    if data.mobile_number is not None:
        user.mobile_number = data.mobile_number
    if data.location is not None:
        user.location = data.location
    if data.profile_picture is not None:
        user.profile_picture = data.profile_picture
    db.commit()
    db.refresh(user)
    return user


@router.post("/signup", response_model=AuthResponse)
def signup(data: AuthRequest, db: Session = Depends(get_db)):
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

    existing = db.query(User).filter(User.email == email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    salt = secrets.token_hex(16)
    new_user = User(
        email=email,
        salt=salt,
        password_hash=hash_password(password, salt),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return build_auth_response(db, new_user.id, email)
