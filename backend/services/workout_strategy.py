from abc import ABC, abstractmethod

# ==========================================
# ПАТЕРН STRATEGY (Стратегія)
# ==========================================
class CalorieCalculationStrategy(ABC):
    """Базовий інтерфейс для розрахунку калорій"""
    @abstractmethod
    def calculate(self, duration_mins: int, weight_kg: float, intensity: float) -> float:
        pass

class CardioStrategy(CalorieCalculationStrategy):
    def calculate(self, duration_mins: int, weight_kg: float, intensity: float) -> float:
        # Кардіо сильно залежить від часу та інтенсивності
        return round(duration_mins * (intensity * 7.0 * weight_kg) / 200, 2)

class StrengthStrategy(CalorieCalculationStrategy):
    def calculate(self, duration_mins: int, weight_kg: float, intensity: float) -> float:
        # Силові тренування спалюють менше в моменті, але більше після
        return round(duration_mins * (intensity * 5.0 * weight_kg) / 200, 2)

class YogaStrategy(CalorieCalculationStrategy):
    def calculate(self, duration_mins: int, weight_kg: float, intensity: float) -> float:
        # Йога має низьку інтенсивність спалювання калорій
        return round(duration_mins * (intensity * 2.5 * weight_kg) / 200, 2)

# ==========================================
# ПАТЕРН FACTORY (Фабрика)
# ==========================================
class WorkoutFactory:
    """Клас-фабрика, який видає потрібну стратегію залежно від типу тренування"""
    
    @staticmethod
    def get_strategy(workout_type: str) -> CalorieCalculationStrategy:
        type_lower = workout_type.lower()
        if type_lower == 'cardio':
            return CardioStrategy()
        elif type_lower == 'strength':
            return StrengthStrategy()
        elif type_lower == 'yoga':
            return YogaStrategy()
        else:
            raise ValueError(f"Невідомий тип тренування: {workout_type}")