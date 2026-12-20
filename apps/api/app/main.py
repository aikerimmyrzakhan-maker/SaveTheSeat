from fastapi import FastAPI
from sqlalchemy import text
from app.db import engine
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, admin
from app.routers import auth, admin, templates, wishlist, cart, questions, orders, invitations
from pathlib import Path
from fastapi.staticfiles import StaticFiles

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

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(templates.router)
app.include_router(wishlist.router)
app.include_router(cart.router)
app.include_router(questions.router)
app.include_router(orders.router)
app.include_router(invitations.router)

Path("uploads").mkdir(exist_ok=True)   # StaticFiles crashes if the folder is missing
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")



@app.get("/health")
def health_check():
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    return {"status": "ok","database": "ok"}
