from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.orm import Session
from app.db import get_db
from app.deps import get_current_user
from app.models import CartItem, Order, Rsvp, Template, User
from app.schemas import ChangeRequestIn, OrderCreate, OrderOut, RsvpOut

router = APIRouter(prefix="/orders", tags=["orders"])


@router.post("", response_model=OrderOut, status_code=201)
def create_order(data: OrderCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # if they chose a template, check it really exists
    if data.template_id is not None and db.get(Template, data.template_id) is None:
        raise HTTPException(status_code=404, detail="Template not found")

    # model_dump() turns the form data into a dict: {"package": ..., "couple_names": ..., ...}
    # ** unpacks it, so we don't have to write every field by hand.
    order = Order(user_id=user.id, **data.model_dump())   # user_id always from the cookie
    db.add(order)

    # the template is ordered now → take it out of the cart
    if data.template_id is not None:
        db.execute(delete(CartItem).where(
            CartItem.user_id == user.id, CartItem.template_id == data.template_id
        ))

    db.commit()
    db.refresh(order)
    return order


@router.get("/mine", response_model=list[OrderOut])
def my_orders(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    stmt = select(Order).where(Order.user_id == user.id).order_by(Order.created_at.desc())
    return db.scalars(stmt).all()

@router.get("/{order_id}/rsvps", response_model=list[RsvpOut])
def order_rsvps(order_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.get(Order, order_id)
    # Only the couple who owns the order (or an admin) may see the guest list.
    # Someone else's order → 404, so they can't even tell it exists.
    if order is None or (order.user_id != user.id and user.role != "admin"):
        raise HTTPException(status_code=404, detail="Order not found")

    stmt = select(Rsvp).where(Rsvp.order_id == order_id).order_by(Rsvp.created_at.desc())
    return db.scalars(stmt).all()

@router.post("/{order_id}/change-request", response_model=OrderOut)
def request_change(order_id: int, data: ChangeRequestIn,
                   user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.get(Order, order_id)
    # only the couple who owns this order
    if order is None or order.user_id != user.id:
        raise HTTPException(status_code=404, detail="Order not found")

    order.change_request = data.text
    order.status = "in_progress"     # back on your desk → shows "In progress" to the couple
    db.commit()
    db.refresh(order)
    return order