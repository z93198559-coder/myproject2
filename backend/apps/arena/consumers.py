from channels.generic.websocket import AsyncJsonWebsocketConsumer

class RoomConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.room_code = self.scope["url_route"]["kwargs"]["code"]
        self.group_name = f"room_{self.room_code}"
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        await self.accept()
        await self.channel_layer.group_send(self.group_name, {"type": "room.event", "event": "player_connected"})
    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.group_name, self.channel_name)
        await self.channel_layer.group_send(self.group_name, {"type": "room.event", "event": "player_disconnected"})
    async def receive_json(self, content, **kwargs):
        # Игровые действия будут валидироваться сервером при реализации игровых циклов.
        if content.get("type") in {"ping", "lobby_sync"}:
            await self.channel_layer.group_send(self.group_name, {"type": "room.event", "event": content["type"]})
    async def room_event(self, event):
        await self.send_json({"type": event["event"]})
