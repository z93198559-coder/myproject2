from django.contrib import admin
from .models import Answer, GameSession, Player, Question, QuestionSet, Room, Team

class QuestionInline(admin.TabularInline):
    model = Question
    extra = 1

@admin.register(QuestionSet)
class QuestionSetAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "created_at")
    search_fields = ("title", "owner__username")
    inlines = (QuestionInline,)

admin.site.register((Room, Player, Team, GameSession, Answer, Question))
