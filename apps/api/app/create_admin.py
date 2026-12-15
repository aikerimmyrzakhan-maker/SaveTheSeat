# Replace apps/api/app/create_admin.py with this.
# Run (in apps\api):  python -m uv run python -m app.create_admin
#
# Changes from the first version:
#  - asks for the password TWICE and needs at least 8 characters
#    (so you can't accidentally press Enter with an empty password)
#  - if the account already exists, it ALSO sets the new password and name
#    (so you can use it to reset a forgotten admin password)

from getpass import getpass
from sqlalchemy import select
from app.db import SessionLocal
from app.models import User
from app.security import hash_password


def ask_password() -> str:
    while True:
        # Typing is INVISIBLE here, that's normal: no dots, no stars. Just type and press Enter.
        p1 = getpass("Password (invisible while typing, min 8): ")
        if len(p1) < 8:
            print("Too short, at least 8 characters. Try again.")
            continue
        p2 = getpass("Repeat password: ")
        if p1 != p2:
            print("The two passwords are different. Try again.")
            continue
        return p1


def main():
    email = input("Email: ").strip().lower()
    name = input("Name: ").strip()
    password = ask_password()

    with SessionLocal() as db:
        user = db.scalar(select(User).where(User.email == email))
        if user:                                   # already exists → promote + update
            user.role = "admin"
            user.name = name or user.name
            user.password_hash = hash_password(password)
            print("Account existed: made admin and set the new password.")
        else:                                      # new account
            db.add(User(email=email, name=name,
                        password_hash=hash_password(password), role="admin"))
            print("New admin account created.")
        db.commit()
    print(f"{email} is now an admin")


if __name__ == "__main__":
    main()
