from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.db import get_db
from app.deps import get_current_user
from app.models import Template, User, WishlistItem
from app.schemas import TemplateOut

router = APIRouter(prefix="/wishlist", tags=["wishlist"])

@router.get("", response_model=list[TemplateOut])
def my_wishlist(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stmt = (
        select(Template)
        .join(WishlistItem, WishlistItem.template_id == Template.id)
        .where(WishlistItem.user_id == user.id)          # only MY rows
    )
    return db.scalars(stmt).all()

@router.post("/{template_id}", status_code=201)
def add_to_wishlist(template_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if db.get(Template, template_id) is None:
        raise HTTPException(status_code=404, detail="Template not found")
    exists = db.scalar(select(WishlistItem).where(
        WishlistItem.user_id == user.id, WishlistItem.template_id == template_id))
    if not exists:
        db.add(WishlistItem(user_id=user.id, template_id=template_id))
        db.commit()
    return {"ok": True}

@router.delete("/{template_id}")
def remove_from_wishlist(template_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = db.scalar(select(WishlistItem).where(
        WishlistItem.user_id == user.id, WishlistItem.template_id == template_id))
    if item:
        db.delete(item)
        db.commit()
    return {"ok": True}