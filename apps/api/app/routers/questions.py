# NEW FILE: apps/api/app/routers/questions.py
# Public: anyone can send a question from the FAQ form, no login needed.

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import Question
from app.schemas import QuestionCreate

router = APIRouter(prefix="/questions", tags=["questions"])


@router.post("", status_code=201)
def ask_question(data: QuestionCreate, db: Session = Depends(get_db)):
    db.add(Question(name=data.name, email=data.email.lower(), question=data.question))
    db.commit()
    return {"ok": True}
