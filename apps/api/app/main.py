from fastapi import FastAPI

app = FastAPI(title = "Save the Seat API")

#to run the server: python -m uv run uvicorn app.main:app --reload
#cd C:\dev\savetheseat\apps\api


@app.get("/health")
def health_check():
    return {"status": "ok"}