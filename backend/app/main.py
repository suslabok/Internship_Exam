from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from strawberry.fastapi import GraphQLRouter

from app.config import FRONTEND_URL
from app.database import get_db
from app.schema import schema

app = FastAPI(title="Task Management API")

# Allow only our React app to call the API from a browser
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_context(request: Request, db: Session = Depends(get_db)):
    # Every resolver can read these values through info.context
    return {"db": db, "auth_header": request.headers.get("Authorization")}

app.include_router(GraphQLRouter(schema, context_getter=get_context), prefix="/graphql")

@app.get("/")
def health():
    return {"status": "ok"}