from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
import models
import schemas
from database import get_db
from services.auth import get_password_hash, verify_password, create_access_token
from services.auth import get_current_user
from services.plan_builder import generate_personalized_plan

router = APIRouter(
    prefix="/api/users",
    tags=["Users"]
)

@router.post("/register", response_model=schemas.UserResponse)
def register_user(user_data: schemas.UserRegister, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Користувач з таким email вже існує")
    
    hashed_pw = get_password_hash(user_data.password)
    
    # --- НОВА ЛОГІКА ДЛЯ АДМІНІСТРАТОРІВ ---
    # Якщо в email є слово "admin", автоматично робимо його адміном
    user_role = "admin" if "admin" in user_data.email.lower() else "user"
    
    new_user = models.User(email=user_data.email, hashed_password=hashed_pw, role=user_role)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    new_profile = models.UserProfile(
        user_id=new_user.id,
        gender=user_data.gender,
        age=user_data.age,
        weight=user_data.weight,
        height=user_data.height
    )
    db.add(new_profile)
    db.commit()
    
    return new_user

# --- НОВИЙ МАРШРУТ ДЛЯ ЛОГІНУ ---
@router.post("/login", response_model=schemas.Token)
def login_user(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # Шукаємо користувача
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    
    # Перевіряємо пароль
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Неправильний email або пароль")
    
    # Якщо все ок, генеруємо токен (в 'sub' записуємо email)
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me/stats")
def get_user_stats(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Отримуємо всі тренування юзера
    logs = db.query(models.ProgressLog).filter(models.ProgressLog.user_id == current_user.id).all()
    
    total_workouts = len(logs)
    total_calories = sum(log.calories_burned for log in logs)
    
    # Динамічно генеруємо досягнення
    achievements = []
    if total_workouts >= 1:
        achievements.append({"title": "Перший крок", "icon": "🥉", "desc": "Виконано перше тренування"})
    if total_workouts >= 5:
        achievements.append({"title": "Стабільність", "icon": "🥈", "desc": "Виконано 5 тренувань"})
    if total_calories >= 1000:
        achievements.append({"title": "Палій калорій", "icon": "🔥", "desc": "Спалено понад 1000 ккал"})
        
    return {
        "email": current_user.email,
        "role": current_user.role,
        "total_workouts": total_workouts,
        "total_calories": round(total_calories, 1),
        "achievements": achievements
    }

# --- НОВИЙ МАРШРУТ: Адмін-панель (Отримання всіх юзерів) ---
@router.get("/admin/all-users")
def get_all_users(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    # ПЕРЕВІРКА ПРАВ ДОСТУПУ (Authorization)
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Немає доступу. Тільки для адміністраторів.")
    
    users = db.query(models.User).all()
    # Повертаємо список email-ів та ролей
    return [{"id": u.id, "email": u.email, "role": u.role} for u in users]

@router.get("/me/plan")
def get_my_plan(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = current_user.profile
    if not profile:
        raise HTTPException(status_code=404, detail="Профіль не знайдено")
    
    plan, goal = generate_personalized_plan(profile.weight, profile.height)
    return {"goal": goal, "plan": plan}