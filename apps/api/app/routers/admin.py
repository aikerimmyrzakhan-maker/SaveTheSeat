from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.db import get_db
from app.deps import require_admin
from app.models import Order, Question, User
from app.schemas import (OrderOut, OrderUpdate, QuestionOut, QuestionUpdate, UserOut)
import shutil 
from pathlib import Path

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])

@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db)):
    return db.scalars(select(User).order_by(User.created_at.desc())).all()

@router.get("/orders", response_model=list[OrderOut])
def list_orders(db: Session = Depends(get_db)):
    # newest first
    return db.scalars(select(Order).order_by(Order.created_at.desc())).all()


@router.patch("/orders/{order_id}", response_model=OrderOut)
def update_order(order_id: int, data: OrderUpdate, db: Session = Depends(get_db)):
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    # exclude_unset=True → only the fields the admin actually sent.
    # So sending {"status": "done"} does NOT erase the website link.
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(order, field, value)      # same as order.status = value, etc.

    db.commit()
    db.refresh(order)
    return order

@router.delete("/orders/{order_id}")
def delete_order(order_id: int, db: Session = Depends(get_db)):
    order = db.get(Order, order_id)
    if order is None:
        raise HTTPException(status_code=404, detail="Order not found")

    db.delete(order)
    db.commit()          # row is gone now (and its photos + rsvps rows, via CASCADE)

    folder = Path("uploads") / "orders" / str(order_id)
    # ignore_errors=True → no crash if this order never had photos (no folder)
    shutil.rmtree(folder, ignore_errors=True)

    # We send back a small JSON instead of "204 No Content", because your
    # api() helper in lib/api.ts calls res.json() and an empty body would make it fail.
    return {"ok": True}

@router.get("/questions", response_model=list[QuestionOut])
def list_questions(db: Session = Depends(get_db)):
    return db.scalars(select(Question).order_by(Question.created_at.desc())).all()


@router.patch("/questions/{question_id}", response_model=QuestionOut)
def update_question(question_id: int, data: QuestionUpdate, db: Session = Depends(get_db)):
    q = db.get(Question, question_id)
    if q is None:
        raise HTTPException(status_code=404, detail="Question not found")
    q.answered = data.answered
    db.commit()
    db.refresh(q)
    return q
