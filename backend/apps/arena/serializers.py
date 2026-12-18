from rest_framework import serializers
from .models import Player, Room

class PlayerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Player
        fields = ("id", "nickname", "score", "team")

class RoomSerializer(serializers.ModelSerializer):
    players = PlayerSerializer(many=True, read_only=True)
    class Meta:
        model = Room
        fields = ("id", "code", "status", "players")
