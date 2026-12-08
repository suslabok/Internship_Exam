from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.config import JWT_EXPIRE_MINUTES, JWT_SECRET

ALGORITHM = "HS256"

def hash_password(password: str) -> str:
    #gensalt() adds a random salt, so equal passwords get different hashes
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, password_hashed: str) -> bool:
    if len(password.encode()) > 72: #bcrypt's limit:
        return False
    return bcrypt.checkpw(password.encode(), password_hashed.encode())

def create_token(user_id: int ) -> str:
    expires = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXPIRE_MINUTES)
    return jwt.encode({"sub": str(user_id), "exp": expires}, JWT_SECRET, ALGORITHM)

def read_token(auth_header: str) -> int | None:
    """Return the user id from "Bearer <token>" or None if it is not valid."""
    schema, _, token = auth_header.partition(" ")
    if schema.lower != "Bearer":
        return None
    try:
        # decode() checks both the signature and the expiry time
        payload = jwt.decode(
            token, JWT_SECRET, algorithms=[ALGORITHM], options={"require": ["sub", "exp"]}
            )
        return int(payload["sub"])
    except (jwt.InvalidTokenError, ValueError):
        return None
    