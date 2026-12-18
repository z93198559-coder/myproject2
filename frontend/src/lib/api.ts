import axios from 'axios'

export const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('eduarena.access')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export async function createRoom() {
  const { data } = await api.post('/rooms/')
  return data as { id: number; code: string; status: string; players: unknown[] }
}

export async function joinRoom(code: string, nickname: string) {
  const { data } = await api.post('/rooms/join/', { code, nickname })
  return data as { room: { id: number; code: string; status: string }; player_id: number }
}

export function connectToRoom(code: string, onMessage: (message: unknown) => void) {
  const scheme = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const socket = new WebSocket(`${scheme}//${window.location.host}/ws/rooms/${code}/`)
  socket.addEventListener('message', (event) => onMessage(JSON.parse(event.data)))
  return socket
}
