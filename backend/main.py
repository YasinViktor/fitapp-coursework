from fastapi import FastAPI
import models
from database import engine

# --- ДОДАНО ---
from routers import workouts 

app = FastAPI(
    title="Fitness App API", 
    description="Бекенд для фітнес-додатку (Курсовий проєкт IoT)"
)

models.Base.metadata.create_all(bind=engine)

# --- ДОДАНО ---
# Підключаємо наш контролер тренувань до головного додатку
app.include_router(workouts.router)

@app.get("/")
def read_root():
    return {"message": "Привіт! API фітнес-додатка успішно працює."}

@app.get("/api/health")
def health_check():
    return {"status": "ok", "database": "not connected yet"}