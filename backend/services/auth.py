from passlib.context import CryptContext
from datetime import datetime, timedelta
from jose import jwt

# Налаштування хешування
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Налаштування JWT токена
SECRET_KEY = "super_secret_key_for_fitness_app_iot" # В реальних проєктах це ховають
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 # Токен живе 1 годину

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict):
    """Створює JWT токен для доступу"""
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt