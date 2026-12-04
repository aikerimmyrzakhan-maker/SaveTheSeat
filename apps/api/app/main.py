from fastapi import FastAPI
from sqlalchemy import text
from app.db import engine
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title = "Save the Seat API")

#to run the server: python -m uv run uvicorn app.main:app --reload
#cd C:\dev\savetheseat\apps\api

#to run frontend: cd apps\web
# npm run dev

origins = [
    "http://localhost:8080",
    "http://localhost:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)




@app.get("/health")
def health_check():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"status": "ok","database": "ok"}
