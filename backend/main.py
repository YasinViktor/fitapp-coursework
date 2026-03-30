from fastapi import FastAPI
import models
from database import engine
from routers import workouts, users

# Ініціалізація додатку
app = FastAPI(
    title="Fitness App API", 
    description="Бекенд для фітнес-додатку (Курсовий проєкт IoT)"
)

# Створення всіх таблиць у базі даних (якщо їх ще немає)
models.Base.metadata.create_all(bind=engine)

# Підключаємо наші контролери (маршрутизатори) до головного додатку
app.include_router(workouts.router)
app.include_router(users.router)

# Перший REST-маршрут (Endpoint) для перевірки
@app.get("/")
def read_root():
    return {"message": "Привіт! API фітнес-додатка успішно працює."}

# Endpoint для перевірки статусу (Health Check)
@app.get("/api/health")
def health_check():
    return {"status": "ok", "database": "connected"}