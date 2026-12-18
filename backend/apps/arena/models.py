import secrets
import string
from django.conf import settings
from django.db import models

def room_code():
    return "".join(secrets.choice(string.digits) for _ in range(6))

class Team(models.Model):
    room = models.ForeignKey("Room", on_delete=models.CASCADE, related_name="teams")
    name = models.CharField(max_length=40)
    color = models.CharField(max_length=7, default="#6c63ff")
    score = models.PositiveIntegerField(default=0)
    def __str__(self): return self.name

class Room(models.Model):
    class Status(models.TextChoices):
        LOBBY = "lobby", "Ожидание"
        PLAYING = "playing", "Игра"
        FINISHED = "finished", "Завершена"
    code = models.CharField(max_length=6, unique=True, default=room_code, db_index=True)
    host = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="hosted_rooms")
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.LOBBY)
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self): return self.code

class Player(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True)
    nickname = models.CharField(max_length=32)
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name="players")
    team = models.ForeignKey(Team, on_delete=models.SET_NULL, null=True, blank=True, related_name="players")
    score = models.PositiveIntegerField(default=0)
    joined_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=("room", "nickname"), name="unique_nickname_per_room")]

class QuestionSet(models.Model):
    title = models.CharField(max_length=120)
    description = models.TextField(blank=True)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="question_sets")
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self): return self.title

class Question(models.Model):
    class Kind(models.TextChoices):
        QUIZ = "quiz", "Викторина"
        TRUE_FALSE = "true_false", "Верно или неверно"
    question_set = models.ForeignKey(QuestionSet, on_delete=models.CASCADE, related_name="questions")
    text = models.CharField(max_length=500)
    kind = models.CharField(max_length=12, choices=Kind.choices, default=Kind.QUIZ)
    options = models.JSONField(default=list, blank=True)
    correct_answer = models.CharField(max_length=250)
    time_limit = models.PositiveSmallIntegerField(default=20)
    order = models.PositiveSmallIntegerField(default=0)
    class Meta: ordering = ("order", "id")

class GameSession(models.Model):
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name="sessions")
    question_set = models.ForeignKey(QuestionSet, on_delete=models.PROTECT)
    current_question = models.PositiveSmallIntegerField(default=0)
    started_at = models.DateTimeField(auto_now_add=True)
    finished_at = models.DateTimeField(null=True, blank=True)

class Answer(models.Model):
    player = models.ForeignKey(Player, on_delete=models.CASCADE, related_name="answers")
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="answers")
    value = models.CharField(max_length=250)
    is_correct = models.BooleanField(default=False)
    points_awarded = models.PositiveIntegerField(default=0)
    answered_at = models.DateTimeField(auto_now_add=True)
    class Meta:
        constraints = [models.UniqueConstraint(fields=("player", "question"), name="one_answer_per_question")]
