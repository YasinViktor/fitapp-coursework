from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# Формат: postgresql://користувач:пароль@хост:порт/назва_бази
# ЗАМІНИ "root" на свій пароль від бази даних!
SQLALCHEMY_DATABASE_URL = "postgresql://postgres:root@localhost:5432/fitness_db"

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Функція для отримання сесії БД для наших ендпоінтів
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()