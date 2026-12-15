from pwdlib import PasswordHash
import jwt
from datetime import datetime, timedelta, timezone
from app.config import settings


password_hasher = PasswordHash.recommended()   # uses Argon2

def hash_password(password: str) -> str:
    return password_hasher.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return password_hasher.verify(plain_password, hashed_password)

def create_access_token(user_id: int) -> str:
    exprire = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_minutes)
    payload = {
        "sub": str(user_id),
        "exp": exprire
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)