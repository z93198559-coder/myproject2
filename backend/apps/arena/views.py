from django.shortcuts import get_object_or_404
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Player, Room
from .serializers import RoomSerializer

class RoomViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.CreateModelMixin, viewsets.GenericViewSet):
    serializer_class = RoomSerializer
    permission_classes = (IsAuthenticated,)
    queryset = Room.objects.prefetch_related("players")
    def get_queryset(self): return self.queryset.filter(host=self.request.user)
    def create(self, request, *args, **kwargs):
        if request.user.role != "teacher":
            return Response({"detail": "Создавать комнаты может только учитель."}, status=status.HTTP_403_FORBIDDEN)
        room = Room.objects.create(host=request.user)
        return Response(self.get_serializer(room).data, status=status.HTTP_201_CREATED)
    @action(detail=False, methods=("post",), permission_classes=())
    def join(self, request):
        code = str(request.data.get("code", ""))
        nickname = str(request.data.get("nickname", "")).strip()
        if len(code) != 6 or not code.isdigit() or not nickname or len(nickname) > 32:
            return Response({"detail": "Укажите код из 6 цифр и имя до 32 символов."}, status=status.HTTP_400_BAD_REQUEST)
        room = get_object_or_404(Room, code=code, status=Room.Status.LOBBY)
        if room.players.count() >= 35:
            return Response({"detail": "В комнате уже 35 игроков."}, status=status.HTTP_409_CONFLICT)
        player, created = Player.objects.get_or_create(room=room, nickname=nickname)
        return Response({"room": self.get_serializer(room).data, "player_id": player.id}, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
