from fastapi import FastAPI
from sqlalchemy import text
from app.db import engine

app = FastAPI(title = "Save the Seat API")

#to run the server: python -m uv run uvicorn app.main:app --reload
#cd C:\dev\savetheseat\apps\api


@app.get("/health")
def health_check():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"status": "ok","database": "ok"}
