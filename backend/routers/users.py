from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
import models
import schemas
from database import get_db
from services.auth import get_password_hash, verify_password, create_access_token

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
    new_user = models.User(email=user_data.email, hashed_password=hashed_pw)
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