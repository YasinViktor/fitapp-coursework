class WorkoutPlanBuilder:
    def __init__(self, bmi):
        self.bmi = bmi
        self.plan = []

    def add_cardio(self, minutes):
        self.plan.append({"day": "Понеділок", "type": "🏃 Кардіо", "ex": "Бігова доріжка", "time": f"{minutes} хв"})
        return self

    def add_strength(self, minutes):
        self.plan.append({"day": "Середа", "type": "🏋️ Силове", "ex": "Гантелі / Прес", "time": f"{minutes} хв"})
        return self

    def add_yoga(self, minutes):
        self.plan.append({"day": "П'ятниця", "type": "🧘 Йога", "ex": "Розтяжка", "time": f"{minutes} хв"})
        return self

    def build(self):
        return self.plan

def generate_personalized_plan(weight, height):
    bmi = weight / ((height / 100) ** 2)
    builder = WorkoutPlanBuilder(bmi)
    
    if bmi > 25: # Схуднення
        return builder.add_cardio(40).add_strength(20).add_yoga(15).build(), "Схуднення та жироспалення"
    elif bmi < 18.5: # Набір маси
        return builder.add_strength(45).add_strength(40).add_yoga(20).build(), "Набір м'язової маси"
    else: # Тонус
        return builder.add_cardio(30).add_strength(30).add_yoga(30).build(), "Підтримка форми та тонус"