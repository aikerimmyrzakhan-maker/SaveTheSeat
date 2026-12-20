from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import delete, select
from sqlalchemy.orm import Session
from app.db import get_db
from app.deps import get_current_user
from app.models import CartItem, Order, OrderPhoto, Rsvp, Template, User
from app.schemas import ChangeRequestIn, OrderCreate, OrderOut, OrderPhotoOut, RsvpOut
from pathlib import Path
from uuid import uuid4
from fastapi import File, Form, UploadFile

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


SPOTS = {"hero", "story", "ceremony", "celebration", "rsvp", "extra"}
TYPES = {"image/jpeg": ".jpg", "image/png": ".png"}   # allowed file type → file ending
MAX_SIZE = 10 * 1024 * 1024                          # 10 MB
UPLOAD_DIR = Path("uploads/orders")


@router.post("/{order_id}/photos", response_model=OrderPhotoOut, status_code=201)
def upload_photo(
    order_id: int,
    spot: str = Form(...),               # Form(...) = comes from the form, not JSON
    note: str | None = Form(None),
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # 1. only the couple who owns the order may upload
    order = db.get(Order, order_id)
    if order is None or order.user_id != user.id:
        raise HTTPException(status_code=404, detail="Order not found")

    # 2. check the spot and the file type
    if spot not in SPOTS:
        raise HTTPException(status_code=400, detail="Unknown spot")
    ext = TYPES.get(file.content_type)
    if ext is None:
        raise HTTPException(status_code=400, detail="Only JPG or PNG")

    # 3. read the file (one byte more than allowed, so we know if it's too big)
    data = file.file.read(MAX_SIZE + 1)
    if len(data) > MAX_SIZE:
        raise HTTPException(status_code=413, detail="Photo is bigger than 10 MB")

    # 4. save it in uploads/orders/<order_id>/ under a NEW random name
    folder = UPLOAD_DIR / str(order_id)
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f"{spot}-{uuid4().hex[:8]}{ext}"
    path.write_bytes(data)

    # 5. each spot (except "extra") has only one photo → delete the old one
    if spot != "extra":
        old = db.scalar(select(OrderPhoto).where(OrderPhoto.order_id == order_id, OrderPhoto.spot == spot))
        if old:
            Path(old.file_path).unlink(missing_ok=True)   # delete the file
            db.delete(old)                                # delete the row

    # 6. save the row
    photo = OrderPhoto(order_id=order_id, spot=spot,file_path=path.as_posix(),
                       note=(note or "")[:200] if spot == "extra" else None)
    db.add(photo)
    db.commit()
    db.refresh(photo)
    return photo

@router.get("/{order_id}/photos", response_model=list[OrderPhotoOut])
def order_photos(order_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = db.get(Order, order_id)
    # only the couple who owns the order (or an admin) may see its photos
    if order is None or (order.user_id != user.id and user.role != "admin"):
        raise HTTPException(status_code=404, detail="Order not found")

    stmt = select(OrderPhoto).where(OrderPhoto.order_id == order_id).order_by(OrderPhoto.created_at)
    return db.scalars(stmt).all()