from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
import schemas
import models
from database import get_db
from services.workout_strategy import WorkoutFactory
from services.auth import get_current_user

router = APIRouter(
    prefix="/api/workouts",
    tags=["Workouts"]
)

@router.post("/log", response_model=schemas.WorkoutLogResponse)
def log_workout(
    log_data: schemas.WorkoutLogCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user) # ЗАХИСТ МАРШРУТУ!
):
    try:
        # 1. Рахуємо калорії через патерни (GoF)
        strategy = WorkoutFactory.get_strategy(log_data.workout_type)
        calories = strategy.calculate(
            duration_mins=log_data.duration_minutes,
            weight_kg=log_data.user_weight,
            intensity=log_data.intensity
        )
        
        # 2. Перевіряємо, чи є такий тип вправи в базі (якщо ні - створюємо)
        exercise = db.query(models.Exercise).filter(models.Exercise.type == log_data.workout_type).first()
        if not exercise:
            exercise = models.Exercise(
                name=f"Базове {log_data.workout_type}", 
                type=log_data.workout_type, 
                base_calories_per_min=5.0
            )
            db.add(exercise)
            db.commit()
            db.refresh(exercise)
            
        # 3. ЗБЕРІГАЄМО ТРЕНУВАННЯ В БАЗУ для поточного користувача
        new_log = models.ProgressLog(
            user_id=current_user.id,
            exercise_id=exercise.id,
            duration_minutes=log_data.duration_minutes,
            calories_burned=calories
        )
        db.add(new_log)
        db.commit()
        
        return {"status": "success", "calories_burned": calories}
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))