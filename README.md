# EduArena

EduArena — веб-платформа для учебных игровых сессий. Backend построен на Django REST Framework и Django Channels, frontend — на React, TypeScript и Vite. Учитель может создать комнату, а игроки — присоединиться по шестизначному коду. Для обмена событиями комнаты используется WebSocket.

## Содержание

- [Возможности и текущее состояние](#возможности-и-текущее-состояние)
- [Требования](#требования)
- [Быстрый запуск в Windows](#быстрый-запуск-в-windows)
- [Запуск backend](#запуск-backend)
- [Запуск frontend](#запуск-frontend)
- [Переменные окружения](#переменные-окружения)
- [API](#api)
- [Структура проекта](#структура-проекта)
- [Полезные команды](#полезные-команды)
- [Решение проблем](#решение-проблем)

## Возможности и текущее состояние

- Регистрация комнат учителем и присоединение игрока по коду и имени.
- Ограничение комнаты — 35 игроков; имя игрока — до 32 символов.
- Модели наборов вопросов, вопросов, команд, игровых сессий и ответов.
- JWT-маршруты получения и обновления токена.
- WebSocket-события для подключений и простых сообщений синхронизации комнаты.
- React-интерфейс с формой присоединения к комнате.

Некоторые части игрового процесса пока представлены моделями и заготовками. Например, получение и обновление наборов вопросов через REST API и полноценный цикл игры ещё не реализованы. WebSocket сейчас рассылает события подключения/отключения и типы `ping`/`lobby_sync`; он не проверяет участника комнаты и не запускает игру.

## Требования

- Windows 10/11 и PowerShell (команды ниже приведены для PowerShell).
- Python 3.10 или новее.
- Node.js 20 LTS или новее с npm.
- Интернет для установки Python- и npm-зависимостей.
- Redis не обязателен для локальной разработки: без `REDIS_URL` Channels использует внутрипроцессный слой памяти.

Проверить установленные версии:

```powershell
python --version
node --version
npm --version
```

## Быстрый запуск в Windows

Откройте два окна PowerShell в корне проекта. Сначала подготовьте и запустите backend в первом окне:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py runserver
```

Если PowerShell запретил активацию окружения, используйте исполняемый файл напрямую: `.\.venv\Scripts\python.exe`. Затем во втором окне из корня проекта запустите frontend:

```powershell
cd frontend
npm install
npm run dev
```

Откройте адрес, показанный Vite (обычно `http://localhost:5173`). Backend работает на `http://127.0.0.1:8000`. Vite перенаправляет запросы `/api` и `/ws` на backend.

## Запуск backend

Все команды этого раздела выполняются из каталога `backend`.

### Создание окружения и установка зависимостей

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
```

Виртуальное окружение нужно активировать в каждом новом окне PowerShell. Если активация запрещена политикой PowerShell, команды можно выполнять напрямую:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### Настройка `.env`

Создайте локальный файл конфигурации из шаблона:

```powershell
Copy-Item .env.example .env
```

Шаблон подходит для локального запуска. `.env` содержит секретные и локальные настройки, его не следует публиковать или добавлять в git.

### База данных и запуск

```powershell
python manage.py migrate
python manage.py runserver
```

В проекте уже есть миграции для приложений `accounts` и `arena`, поэтому для обычного первого запуска достаточно `migrate`. Если вы изменили модели, создайте миграции командой `python manage.py makemigrations`, затем примените их через `python manage.py migrate`.

Для входа в Django Admin создайте администратора:

```powershell
python manage.py createsuperuser
```

После запуска админ-панель доступна по адресу `http://127.0.0.1:8000/admin/`.

## Запуск frontend

Все команды выполняются из каталога `frontend`:

```powershell
npm install
npm run dev
```

Команда `npm run build` проверяет типы TypeScript и собирает production-версию в `frontend/dist`. Локально посмотреть production-сборку можно так:

```powershell
npm run build
npm run preview
```

Vite настроен на порт `5173`; если порт занят, остановите другой процесс или измените `server.port` в `frontend/vite.config.ts`. Прокси `/api` и `/ws` направлен на `127.0.0.1:8000`.

## Переменные окружения

Файл `backend/.env.example` описывает доступные переменные:

| Переменная | Назначение | Локальное поведение |
| --- | --- | --- |
| `DJANGO_SECRET_KEY` | Секрет Django для подписи данных | В шаблоне стоит заменитель; задайте собственный секрет для постоянного развертывания |
| `DJANGO_DEBUG` | Режим отладки | По умолчанию `True` |
| `DJANGO_ALLOWED_HOSTS` | Разрешённые имена хостов, через запятую | `localhost,127.0.0.1` |
| `FRONTEND_ORIGINS` | Разрешённые CORS-origin frontend, через запятую | `http://localhost:5173` |
| `DATABASE_URL` | URL PostgreSQL/другой поддерживаемой базы через `dj-database-url` | Пустое значение включает SQLite в `backend/db.sqlite3` |
| `REDIS_URL` | URL Redis для Channels | Пустое значение включает InMemoryChannelLayer; сообщения не разделяются между процессами |

При использовании PostgreSQL задайте, например, `DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DBNAME` и убедитесь, что база доступна. Для Redis задайте `REDIS_URL=redis://127.0.0.1:6379/0`. Не используйте приведённые примеры с паролями как реальные учётные данные.

## API

Все REST-маршруты находятся под `/api/`. JSON-запросы отправляются с заголовком `Content-Type: application/json`.

| Метод | Путь | Назначение |
| --- | --- | --- |
| `POST` | `/api/auth/token/` | Получить JWT access/refresh по имени пользователя и паролю |
| `POST` | `/api/auth/token/refresh/` | Обновить access-токен по refresh-токену |
| `GET` | `/api/rooms/` | Список комнат текущего авторизованного пользователя-хозяина |
| `POST` | `/api/rooms/` | Создать комнату; доступно только пользователю с ролью `teacher` |
| `GET` | `/api/rooms/{id}/` | Получить комнату хозяина по ID |
| `POST` | `/api/rooms/join/` | Присоединить игрока к открытой комнате по коду и имени |

Создание токена:

```json
{
  "username": "teacher",
  "password": "your-password"
}
```

Для защищённых маршрутов передавайте access-токен в заголовке:

```text
Authorization: Bearer <access-token>
```

Присоединение к комнате:

```json
{
  "code": "123456",
  "nickname": "Алия"
}
```

Код должен состоять из шести цифр; имя — от 1 до 32 символов. Комната должна быть в статусе `lobby`, а повторяющиеся имена в одной комнате не создают второго игрока. Для ручной проверки API можно использовать браузерный интерфейс DRF на REST-маршрутах или клиент вроде `curl`/Postman.

### WebSocket

Подключение выполняется по адресу:

```text
ws://localhost:8000/ws/rooms/<шестизначный-код>/
```

Для локального запуска через Vite используйте тот же путь на хосте frontend: `ws://localhost:5173/ws/rooms/<код>/` — прокси перенаправит соединение backend. При HTTPS нужен протокол `wss://`. Клиент может отправить JSON `{"type":"ping"}` или `{"type":"lobby_sync"}`; подключённые клиенты комнаты получат событие с тем же типом. При подключении и отключении отправляются `player_connected` и `player_disconnected`.

## Структура проекта

```text
backend/
  apps/accounts/     Пользователь и роли teacher/student
  apps/arena/        Комнаты, игроки, вопросы, команды и игровые модели
  config/            Настройки Django, URL, ASGI и WSGI
  manage.py
  requirements.txt
  .env.example
frontend/
  src/App.tsx        Главный интерфейс
  src/lib/api.ts     REST и WebSocket-клиент
  vite.config.ts     Vite и прокси на backend
  package.json
```

## Полезные команды

Из каталога `backend`:

```powershell
python manage.py check
python manage.py showmigrations
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
```

Из каталога `frontend`:

```powershell
npm run dev
npm run build
npm run preview
```

## Решение проблем

- **`python` или `py` не найден:** установите Python и включите добавление Python в `PATH`, затем откройте новое окно PowerShell.
- **Не активируется `.venv`:** вызывайте ` .\.venv\Scripts\python.exe` напрямую (без начального пробела в самой команде).
- **`ModuleNotFoundError`:** проверьте, что активировано окружение `backend/.venv`, и установите зависимости командой `python -m pip install -r requirements.txt`.
- **Ошибка подключения frontend к API:** убедитесь, что Django запущен на порту `8000`, Vite — на `5173`, и запускайте frontend через `npm run dev`.
- **WebSocket не подключается:** проверьте адрес `/ws/rooms/<код>/`, наличие backend-процесса и, при Redis, доступность Redis. Для локального режима `REDIS_URL` можно оставить пустым.
- **Комната не создаётся:** создание доступно только аутентифицированной учётной записи с ролью `teacher`. Обычный новый пользователь по умолчанию имеет роль `student`.
- **Изменения моделей не отражаются в БД:** выполните `python manage.py makemigrations`, затем `python manage.py migrate`.
- **Порт занят:** остановите процесс, который его использует, или настройте порт в `runserver`/`frontend/vite.config.ts` и обновите прокси и origin.

## Заметка для развертывания

Настройки из `.env.example` рассчитаны на разработку. Перед публикацией задайте уникальный `DJANGO_SECRET_KEY`, отключите `DJANGO_DEBUG`, ограничьте `DJANGO_ALLOWED_HOSTS` и `FRONTEND_ORIGINS` реальными доменами, настройте PostgreSQL и Redis, HTTPS и production ASGI-сервер. Не запускайте production с отладочным сервером `runserver`.
#   m y p r o j e c t 2  
 