from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import models
import schemas
from database import get_db
from services.auth import get_password_hash

router = APIRouter(
    prefix="/api/users",
    tags=["Users"]
)

@router.post("/register", response_model=schemas.UserResponse)
def register_user(user_data: schemas.UserRegister, db: Session = Depends(get_db)):
    # 1. Перевіряємо, чи немає вже користувача з таким email
    existing_user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Користувач з таким email вже існує")
    
    # 2. Створюємо запис у таблиці users (шифруємо пароль)
    hashed_pw = get_password_hash(user_data.password)
    new_user = models.User(email=user_data.email, hashed_password=hashed_pw)
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user) # Оновлюємо об'єкт, щоб отримати його згенерований ID
    
    # 3. Створюємо запис у таблиці user_profiles і прив'язуємо до користувача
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