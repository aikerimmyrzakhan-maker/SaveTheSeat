from sqlalchemy import create_engine
from app.config import settings
from sqlalchemy.orm import DeclarativeBase, sessionmaker

engine = create_engine(settings.database_url, echo=True)
SessionLocal = sessionmaker(autoflush=False, bind=engine)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
