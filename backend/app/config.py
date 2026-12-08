import os

from dotenv import load_dotenv

load_dotenv() #load environment variables from .env file

DATABASE_URL = os.getenv("DATABASE_URL")
JWT_SECRET = os.getenv("JWT_SECRET")
JWT_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", 60))
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

#stop early if any of the required environment variables are missing
if not DATABASE_URL or not JWT_SECRET:
    raise ValueError("Missing required environment variables in .env file")

