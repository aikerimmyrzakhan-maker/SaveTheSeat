from pydantic import BaseModel, EmailStr, Field, ConfigDict
from datetime import date, datetime
from typing import Literal

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    name: str 

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: EmailStr
    name: str
    role: str

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class TemplateOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    slug: str
    category: str
    price_cents: int
    bg: str
    color: str
    bestseller: bool

class QuestionCreate(BaseModel):            # what the FAQ form sends
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    question: str = Field(min_length=5, max_length=2000)


class QuestionOut(BaseModel):               # what the admin page receives
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    question: str
    answered: bool
    created_at: datetime


class QuestionUpdate(BaseModel):            # admin clicks "Mark answered"
    answered: bool




# Literal = only these exact values are allowed, anything else → 422
Package = Literal["own-link", "ready-template", "custom"]
Status = Literal["new", "in_progress", "done"]


class OrderCreate(BaseModel):               # what the details form sends
    package: Package
    template_id: int | None = None
    event_date: date | None = None
    message: str | None = Field(default=None, max_length=2000)
    # NEW: the couple's details
    couple_names: str = Field(min_length=1, max_length=150)
    ceremony_place: str | None = Field(default=None, max_length=200)
    ceremony_time: str | None = Field(default=None, max_length=20)
    party_place: str | None = Field(default=None, max_length=200)
    party_time: str | None = Field(default=None, max_length=20)
    rsvp_by: date | None = None
    story: str | None = Field(default=None, max_length=3000)
    celebration_text: str | None = Field(default=None, max_length=300)
    dress_code: str | None = Field(default=None, max_length=100)
    parking: str | None = Field(default=None, max_length=200)
    accommodation: str | None = Field(default=None, max_length=200)


class OrderOut(BaseModel):                  # one order (admin table + "My orders")
    model_config = ConfigDict(from_attributes=True)
    id: int
    package: str
    status: str
    event_date: date | None
    message: str | None
    couple_names: str | None
    ceremony_place: str | None
    ceremony_time: str | None
    party_place: str | None
    party_time: str | None
    rsvp_by: date | None
    website_url: str | None
    created_at: datetime
    user: UserOut                           # nested: the customer
    template: TemplateOut | None            # nested: the template (or null)
    story: str | None
    celebration_text: str | None
    dress_code: str | None
    parking: str | None
    accommodation: str | None
    change_request: str | None


class OrderUpdate(BaseModel):
    status: Status | None = None
    website_url: str | None = Field(default=None, max_length=300)
    couple_names: str | None = Field(default=None, max_length=150)
    event_date: date | None = None
    ceremony_place: str | None = Field(default=None, max_length=200)
    ceremony_time: str | None = Field(default=None, max_length=20)
    party_place: str | None = Field(default=None, max_length=200)
    party_time: str | None = Field(default=None, max_length=20)
    rsvp_by: date | None = None
    message: str | None = Field(default=None, max_length=2000)
    story: str | None = Field(default=None, max_length=3000)
    celebration_text: str | None = Field(default=None, max_length=300)
    dress_code: str | None = Field(default=None, max_length=100)
    parking: str | None = Field(default=None, max_length=200)
    accommodation: str | None = Field(default=None, max_length=200)
    change_request: str | None = Field(default=None, max_length=2000)

class InvitationOut(BaseModel):             # what the invitation website needs. NO emails, NO user info!
    couple_names: str | None
    event_date: date | None
    ceremony_place: str | None
    ceremony_time: str | None
    party_place: str | None
    party_time: str | None
    rsvp_by: date | None
    story: str | None
    celebration_text: str | None
    dress_code: str | None
    parking: str | None
    accommodation: str | None
    template_slug: str | None
    photos: dict[str, str] = {}     


# ---------- RSVPs ----------

class RsvpCreate(BaseModel):                # what a guest sends (no account needed)
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    attending: bool
    adults: int = Field(default=1, ge=0, le=20)       # ge = at least, le = at most
    children: int = Field(default=0, ge=0, le=20)
    message: str | None = Field(default=None, max_length=2000)


class RsvpOut(BaseModel):                   # what the couple sees in the guest list
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    attending: bool
    adults: int
    children: int
    message: str | None
    created_at: datetime
    
class ChangeRequestIn(BaseModel):           # what the couple writes
    text: str = Field(min_length=3, max_length=2000)


class OrderPhotoOut(BaseModel):            # one uploaded photo (what the API sends back)
    model_config = ConfigDict(from_attributes=True)   # lets Pydantic read it straight from the OrderPhoto row
    id: int
    spot: str                  # "hero", "story", ... or "extra"
    file_path: str             # "uploads/orders/24/hero-3f9a1c2b.jpg"
    note: str | None           # only extra photos have a note
    created_at: datetime