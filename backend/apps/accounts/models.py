from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    class Role(models.TextChoices):
        TEACHER = "teacher", "Учитель"
        STUDENT = "student", "Ученик"
    role = models.CharField(max_length=12, choices=Role.choices, default=Role.STUDENT)
    experience = models.PositiveIntegerField(default=0)
    @property
    def level(self):
        return self.experience // 500 + 1
