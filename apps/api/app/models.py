from datetime import date, datetime
from sqlalchemy import ForeignKey, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db import Base

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    name: Mapped[str] = mapped_column(String(100))
    role: Mapped[str] = mapped_column(String(20), default="user", server_default="user")
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())


class Template(Base):
    __tablename__ = "templates"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    slug: Mapped[str] = mapped_column(String(100), unique=True)  # "olive-garden", for URLs
    category: Mapped[str] = mapped_column(String(50))            # "Wedding", "Baptism"...
    price_cents: Mapped[int]                                     # 5900 = €59.00
    bg: Mapped[str] = mapped_column(String(20))                  # preview colours
    color: Mapped[str] = mapped_column(String(20))
    bestseller: Mapped[bool] = mapped_column(default=False)


class WishlistItem(Base):
    __tablename__ = "wishlist_items"
    __table_args__ = (UniqueConstraint("user_id", "template_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    template_id: Mapped[int] = mapped_column(ForeignKey("templates.id", ondelete="CASCADE"))
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())


class CartItem(Base):
    __tablename__ = "cart_items"
    __table_args__ = (UniqueConstraint("user_id", "template_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    template_id: Mapped[int] = mapped_column(ForeignKey("templates.id", ondelete="CASCADE"))
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())

class Question(Base):
    """A question someone sent through the FAQ form (they don't need an account)."""
    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(255))
    question: Mapped[str] = mapped_column(Text)              # Text = no length limit
    answered: Mapped[bool] = mapped_column(default=False, server_default="false")
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())


class Order(Base):
    """An order for a website. No payment yet: payments come last."""
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    # "own-link" | "ready-template" | "custom"  (the 3 packages on your pricing page)
    package: Mapped[str] = mapped_column(String(30))
    # which template they chose. "| None" = optional (a custom website may have none)
    template_id: Mapped[int | None] = mapped_column(ForeignKey("templates.id", ondelete="SET NULL"))
    event_date: Mapped[date | None]                           # the wedding/party day
    message: Mapped[str | None] = mapped_column(Text)         # their wishes / notes
    couple_names: Mapped[str | None] = mapped_column(String(150))      # "Lena & Jonas"
    ceremony_place: Mapped[str | None] = mapped_column(String(200))    # "St. Mary's Church, 123 Wedding Lane"
    ceremony_time: Mapped[str | None] = mapped_column(String(20))      # "14:00"
    party_place: Mapped[str | None] = mapped_column(String(200))       # "The Rose Garden, 456 Celebration Ave"
    party_time: Mapped[str | None] = mapped_column(String(20))         # "17:00"
    rsvp_by: Mapped[date | None]    
     # --- personal texts for the invitation website (all optional) ---
    story: Mapped[str | None] = mapped_column(Text)                    # "Our story" text
    celebration_text: Mapped[str | None] = mapped_column(String(300))  # "Dinner, drinks, dancing..."
    dress_code: Mapped[str | None] = mapped_column(String(100))        # "Elegant", "Black tie"
    parking: Mapped[str | None] = mapped_column(String(200))           # "Free parking next to the venue"
    accommodation: Mapped[str | None] = mapped_column(String(200))     # "Hotel Rosewood, 5 min walk"
    change_request: Mapped[str | None] = mapped_column(Text)
                        

    # --- filled in by YOU (admin) when the website is ready (step B) ---
    website_url: Mapped[str | None] = mapped_column(String(300))  
    # "new" → "in_progress" → "done"
    status: Mapped[str] = mapped_column(String(20), default="new", server_default="new")
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())

    # relationship() lets us write order.user and order.template in Python.
    # SQLAlchemy fetches the linked row for us (no extra query code needed).
    user: Mapped["User"] = relationship()
    template: Mapped["Template | None"] = relationship()


class Rsvp(Base):
    """One answer from a guest, sent through the RSVP form on a couple's invitation website."""
    __tablename__ = "rsvps"

    id: Mapped[int] = mapped_column(primary_key=True)
    # which couple's website it belongs to. Order deleted → its RSVPs are deleted too.
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id", ondelete="CASCADE"), index=True)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(255))
    attending: Mapped[bool]                                   # True = coming, False = not coming
    adults: Mapped[int] = mapped_column(default=0)            # incl. the guest + their +1
    children: Mapped[int] = mapped_column(default=0)
    message: Mapped[str | None] = mapped_column(Text)         # wishes, allergies, ...
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())


class OrderPhoto(Base):
    """One photo a couple uploaded for their invitation."""
    __tablename__ = "order_photos"

    id: Mapped[int] = mapped_column(primary_key=True)
    # which order it belongs to. If the order is deleted, its photos go too.
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id", ondelete="CASCADE"), index=True)
    spot: Mapped[str] = mapped_column(String(20))        # "hero", "story", "ceremony", "celebration", "rsvp" or "extra"
    file_path: Mapped[str] = mapped_column(String(300))  # where the file is on disk, e.g. "uploads/orders/24/hero.jpg"
    note: Mapped[str | None] = mapped_column(String(200))        # only for "extra": where they want it
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())