from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.db import get_db
from app.models import Order, Rsvp, OrderPhoto
from app.schemas import InvitationOut, RsvpCreate, RsvpOut


router = APIRouter(prefix="/invitations", tags=["invitations"])


def find_order(slug: str, db: Session) -> Order:
    """The admin saved the link as "/i/lena-jonas" → find the order with that link."""
    order = db.scalar(select(Order).where(Order.website_url == f"/i/{slug}"))
    if order is None:
        raise HTTPException(status_code=404, detail="Invitation not found")
    return order


@router.get("/{slug}", response_model=InvitationOut)
def get_invitation(slug: str, db: Session = Depends(get_db)):
    order = find_order(slug, db)
    # We build the answer by hand, so we ONLY send what the website needs
    # (never the customer's email or the order message).
    # the couple's photos: one per spot. "extra" photos are NOT here, you place those by hand.
    
    order_photos = db.scalars(select(OrderPhoto).where(OrderPhoto.order_id == order.id)).all()
    
    photos = {p.spot: p.file_path for p in order_photos if p.spot != "extra"}

    return InvitationOut(
        couple_names=order.couple_names,
        event_date=order.event_date,
        ceremony_place=order.ceremony_place,
        ceremony_time=order.ceremony_time,
        party_place=order.party_place,
        party_time=order.party_time,
        rsvp_by=order.rsvp_by,
        story=order.story,
        celebration_text=order.celebration_text,
        dress_code=order.dress_code,
        parking=order.parking,
        accommodation=order.accommodation,
        template_slug=order.template.slug if order.template else None,
        photos=photos
    )


@router.post("/{slug}/rsvp", response_model=RsvpOut, status_code=201)
def send_rsvp(slug: str, data: RsvpCreate, db: Session = Depends(get_db)):
    order = find_order(slug, db)
    rsvp = Rsvp(order_id=order.id, **data.model_dump())
    if not rsvp.attending:          # not coming → nobody to count
        rsvp.adults = 0
        rsvp.children = 0
    db.add(rsvp)
    db.commit()
    db.refresh(rsvp)
    return rsvp