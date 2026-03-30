from pydantic import BaseModel
from datetime import datetime
from typing import Optional

# Схема для реєстрації/входу
class UserCreate(BaseModel):
    email: str
    password: str

# Схема для передачі результатів тренування з фронтенду
class WorkoutLogCreate(BaseModel):
    workout_type: str  # "cardio", "strength", "yoga"
    duration_minutes: int
    user_weight: float
    intensity: float = 1.0 # 1.0 - середня, 1.5 - висока тощо

# Схема для повернення результату (відповідь сервера)
class WorkoutLogResponse(BaseModel):
    status: str
    calories_burned: float