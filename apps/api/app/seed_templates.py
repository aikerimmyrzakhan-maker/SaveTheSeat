# Copy into apps/api/app/seed_templates.py
# Run (in apps\api):  python -m uv run python -m app.seed_templates
#
# Puts your 8 templates (the same ones as in TemplatesContent.tsx) into the database.
# Safe to run many times: a template whose slug already exists is skipped.

from sqlalchemy import select
from app.db import SessionLocal
from app.models import Template

TEMPLATES = [
    # name,            slug,             category,      price_cents, bg,        color,     bestseller
    ("Olive Garden",   "olive-garden",   "Wedding",     5900, "#e9eddc", "#4d5b33", True),
    ("Blush Peony",    "blush-peony",    "Wedding",     5900, "#f8e1e1", "#8a3b4a", True),
    ("Little Star",    "little-star",    "Baptism",     4900, "#e3ecf6", "#2f4f73", True),
    ("Golden Hour",    "golden-hour",    "Engagement",  5500, "#1f1b16", "#d9b36c", False),
    ("Sweet Sixteen",  "sweet-sixteen",  "Birthday",    3900, "#fde9d6", "#b4542b", False),
    ("Classic Ivory",  "classic-ivory",  "Wedding",     5900, "#fbf6ec", "#3f3a33", False),
    ("Silver Years",   "silver-years",   "Anniversary", 4500, "#e9e9ec", "#44454d", False),
    ("Lavender Field", "lavender-field", "Wedding",     5900, "#ece6f4", "#5a4680", False),
    ("Midnight Satin", "midnight-satin", "Wedding",     5900, "#12100e", "#ffffff", True),
    ("Botanical Oval",  "botanical-oval", "Wedding", 5900, "#f9f7f2", "#7a5c45", True),
]


def main():
    added = 0
    with SessionLocal() as db:
        for name, slug, category, price_cents, bg, color, bestseller in TEMPLATES:
            exists = db.scalar(select(Template).where(Template.slug == slug))
            if exists:
                continue  # already in the database → skip
            db.add(Template(
                name=name, slug=slug, category=category, price_cents=price_cents,
                bg=bg, color=color, bestseller=bestseller,
            ))
            added += 1
        db.commit()
    print(f"Added {added} templates")


if __name__ == "__main__":
    main()
