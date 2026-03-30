from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware # 
import models
from database import engine
from routers import workouts, users

app = FastAPI(
    title="Fitness App API", 
    description="Бекенд для фітнес-додатку (Курсовий проєкт IoT)"
)

# Дозволяємо нашому React-фронтенду (порт 5173) робити запити до API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"], # Дозволяємо всі методи (GET, POST тощо)
    allow_headers=["*"], # Дозволяємо всі заголовки
)


models.Base.metadata.create_all(bind=engine)

app.include_router(workouts.router)
app.include_router(users.router)

