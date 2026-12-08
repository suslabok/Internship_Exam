import os

from dotenv import load_dotenv

load_dotenv()  # read values from backend/.env

DATABASE_URL = os.getenv("DATABASE_URL")
JWT_SECRET = os.getenv("JWT_SECRET")
JWT_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "60"))
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

# Stop early with a clear message instead of running with a weak default secret
if not DATABASE_URL or not JWT_SECRET:
    raise RuntimeError("Set DATABASE_URL and JWT_SECRET in backend/.env")
