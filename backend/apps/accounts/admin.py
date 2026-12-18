from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User

@admin.register(User)
class EduArenaUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (("EduArena", {"fields": ("role", "experience")}),)
    list_display = ("username", "email", "role", "experience", "is_staff")
