from passlib.context import CryptContext

# Налаштування алгоритму хешування паролів
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    """Перетворює звичайний пароль у надійний хеш"""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Перевіряє, чи співпадає введений пароль з хешем у базі"""
    return pwd_context.verify(plain_password, hashed_password)