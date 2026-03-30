from fastapi import APIRouter, HTTPException
import schemas
from services.workout_strategy import WorkoutFactory

# Створюємо роутер (контролер) для тренувань
router = APIRouter(
    prefix="/api/workouts",
    tags=["Workouts"]
)

@router.post("/log", response_model=schemas.WorkoutLogResponse)
def log_workout(log_data: schemas.WorkoutLogCreate):
    try:
        # 1. Отримуємо потрібну стратегію через Фабрику (Factory)
        strategy = WorkoutFactory.get_strategy(log_data.workout_type)
        
        # 2. Рахуємо калорії за допомогою Стратегії (Strategy)
        calories = strategy.calculate(
            duration_mins=log_data.duration_minutes,
            weight_kg=log_data.user_weight,
            intensity=log_data.intensity
        )
        
        # TODO: На наступному етапі ми додамо сюди збереження в базу даних,
        # коли налаштуємо авторизацію користувачів.
        
        return {"status": "success", "calories_burned": calories}
        
    except ValueError as e:
        # Якщо передали невідомий тип тренування (не cardio, strength або yoga)
        raise HTTPException(status_code=400, detail=str(e))