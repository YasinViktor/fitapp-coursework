from fastapi import FastAPI

# Ініціалізація додатку
app = FastAPI(
    title="Fitness App API", 
    description="Бекенд для фітнес-додатку (Курсовий проєкт IoT)"
)

# Перший REST-маршрут (Endpoint)
@app.get("/")
def read_root():
    return {"message": "Привіт! API фітнес-додатка успішно працює."}

@app.get("/api/health")
def health_check():
    return {"status": "ok", "database": "not connected yet"}