from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.db import get_db
from app.deps import get_current_user
from app.models import CartItem, Template, User, WishlistItem
from app.schemas import TemplateOut

router = APIRouter(prefix="/cart", tags=["cart"])

@router.get("", response_model=list[TemplateOut])
def my_cart(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stmt = (
        select(Template)
        .join(CartItem, CartItem.template_id == Template.id)
        .where(CartItem.user_id == user.id)          # only MY rows
    )
    return db.scalars(stmt).all()

@router.post("/{template_id}", status_code=201)
def add_to_cart(template_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if db.get(Template, template_id) is None:
        raise HTTPException(status_code=404, detail="Template not found")
    exists = db.scalar(select(CartItem).where(
        CartItem.user_id == user.id, CartItem.template_id == template_id))
    if not exists:
        db.add(CartItem(user_id=user.id, template_id=template_id))
        db.commit()
    return {"ok": True}

@router.delete("/{template_id}")
def remove_from_cart(template_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = db.scalar(select(CartItem).where(
        CartItem.user_id == user.id, CartItem.template_id == template_id))
    if item:
        db.delete(item)
        db.commit()
    return {"ok": True}