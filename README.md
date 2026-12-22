# 🦉 LingoUp

**LingoUp** — сайт онлайн-школы английского языка. Посетитель смотрит каталог курсов (поиск, фильтр по уровню, сортировка), проходит мини-тесты и оставляет заявку на курс. Курсы и заявки хранятся в базе данных PostgreSQL, сервер на Node.js + Express отдаёт их сайту через JSON API, а на служебной админ-странице команда видит заявки, добавляет и удаляет курсы.

Курс CSS 2001 · Fundamentals of Web Technologies · Final Assessment.
Технологии: HTML, CSS, JavaScript (без фреймворков), Node.js, Express, PostgreSQL.

---

## 1. Команда и кто что сделал

| Участник | Final (сервер и база) | Midterm 2 (JavaScript) |
|---|---|---|
| **Участник 1 - Медеу** — … | `server.js` (Express, статика, обработка ошибок), `db.js` (подключение к PostgreSQL), `.env.example`, `.gitignore`, `package.json`, раздел «Как запустить» | R1 бургер-меню, кнопка «наверх» |
| **Участник 2 - Санжар ** — … | `database/schema.sql`, `database/seed.sql`, маршруты курсов `routes/courses.js` (GET, POST, DELETE) | R2 тёмная тема, аккордеон FAQ |
| **Участник 3 - Денис** — … | Загрузка курсов с сервера `public/js/courses.js` (fetch, «Загрузка…», ошибка), админ-страница: добавление и удаление курсов (`public/js/admin.js`, блоки 2–3) | R3 каталог с поиском и фильтром, сортировка |
| **Участник 4 - Нурсултан** — … | Маршруты заявок `routes/applications.js` (POST, GET), отправка формы `public/js/contacts.js`, `public/admin.html` и список заявок (`public/js/admin.js`, блок 1) | R4 проверка формы, счётчик символов |

Презентация `docs/presentation.pdf` — вся команда.

---

## 2. Исправления по замечаниям (Fixes)

     | No mistakes in the Midterm feedback | — | — | -->
---

## 3. Как запустить на новом компьютере

Нужно установить:
- **Node.js** версии 18 или новее — <https://nodejs.org> (кнопка LTS). Проверка: `node -v`
- **PostgreSQL** 14 или новее — <https://www.postgresql.org/download/>. При установке запомните пароль пользователя `postgres`. Вместе с ним ставятся `psql` и pgAdmin.

### Шаг 1. Скачать проект

```bash
git clone https://github.com/<username>/<repo>.git
cd <repo>
```

### Шаг 2. Создать базу данных

```bash
psql -U postgres -c "CREATE DATABASE lingoup;"
psql -U postgres -d lingoup -f database/schema.sql
psql -U postgres -d lingoup -f database/seed.sql
```

`schema.sql` создаёт две таблицы, `seed.sql` добавляет 12 курсов. Команды можно запускать повторно: база соберётся заново с нуля.

> **Windows:** если команда `psql` не найдена, используйте полный путь, например
> `"C:\Program Files\PostgreSQL\16\bin\psql.exe" -U postgres ...`,
> или откройте pgAdmin → база `lingoup` → Query Tool → откройте файл `schema.sql` → ▶, затем так же `seed.sql`.

### Шаг 3. Настройки и пароль

Скопируйте файл `.env.example` в `.env` и впишите свой пароль от PostgreSQL:

```bash
cp .env.example .env        # Windows: copy .env.example .env
```

```
DB_PASSWORD=ваш_пароль
```

Файл `.env` не попадает на GitHub (он в `.gitignore`).

### Шаг 4. Установить зависимости и запустить сервер

```bash
npm install
npm start
```

В терминале появится `LingoUp server: http://localhost:3000`.

### Шаг 5. Открыть сайт

- Сайт: <http://localhost:3000>
- Админ-панель (нет в меню сайта): <http://localhost:3000/admin.html>

Остановить сервер: `Ctrl + C` в терминале.

### Если что-то не работает

| Сообщение | Что делать |
|---|---|
| `password authentication failed` | неверный `DB_PASSWORD` в `.env` |
| `database "lingoup" does not exist` | не выполнен шаг 2 |
| `relation "courses" does not exist` | не запущен `schema.sql` |
| `EADDRINUSE: address already in use :::3000` | сервер уже запущен в другом окне, или поменяйте `PORT` в `.env` |
| на сайте «Не удалось загрузить курсы» | сайт открыт как файл, а не через `http://localhost:3000`, или сервер остановлен |

---

## 4. API

Все ответы — JSON. Данные посетителя проверяются ещё раз на сервере; ошибка → `400` и `{ "error": "..." }`.

| Метод | Маршрут | Что делает | Ответ |
|---|---|---|---|
| GET | `/api/courses` | все курсы для каталога | `200` + массив |
| POST | `/api/courses` | добавляет курс (админ-страница) | `201` + курс / `400` |
| DELETE | `/api/courses/:id` | удаляет курс по id (админ-страница) | `204` / `404` |
| POST | `/api/applications` | сохраняет заявку из формы на «Контактах» | `201` + заявка / `400` |
| GET | `/api/applications` | все заявки, новые сверху (админ-страница) | `200` + массив |

Ошибка базы данных пишется в терминал через `console.error`, посетитель получает `500` и `{ "error": "..." }`.

Пример тела `POST /api/applications`:

```json
{
  "name": "Айгерим",
  "email": "aigerim@mail.kz",
  "level": "A1 — Начальный",
  "startDate": "2026-12-25",
  "message": "Хочу начать с нуля"
}
```

Пример ошибки: `400 { "error": "Choose a start date from today on" }`.

---

## 5. База данных: две таблицы

### `courses` — курсы (карточки на странице «Курсы»)

| Поле | Тип | Правила |
|---|---|---|
| `id` | `SERIAL` | первичный ключ |
| `title` | `VARCHAR(100)` | `NOT NULL` |
| `level` | `VARCHAR(2)` | `NOT NULL`, `CHECK` один из A1, A2, B1, B2, C1, C2 |
| `category` | `VARCHAR(20)` | `NOT NULL`, `CHECK` beginner / intermediate / advanced (для фильтра) |
| `price` | `INTEGER` | `NOT NULL`, `CHECK (price > 0)`, тенге в месяц |
| `lessons` | `INTEGER` | `NOT NULL`, `CHECK (lessons > 0)` |
| `emoji` | `VARCHAR(10)` | `NOT NULL`, по умолчанию 📘 |
| `color` | `VARCHAR(20)` | `NOT NULL`, `CHECK` mint / peach / lavender (цвет карточки) |
| `description` | `TEXT` | `NOT NULL` |
| `created_at` | `TIMESTAMP` | `NOT NULL`, по умолчанию `NOW()` |

### `applications` — заявки посетителей (форма на «Контактах»)

| Поле | Тип | Правила |
|---|---|---|
| `id` | `SERIAL` | первичный ключ |
| `name` | `VARCHAR(100)` | `NOT NULL`, `CHECK` минимум 2 символа |
| `email` | `VARCHAR(150)` | `NOT NULL` |
| `level` | `VARCHAR(50)` | `NOT NULL` |
| `start_date` | `DATE` | `NOT NULL`, дата первого урока |
| `message` | `TEXT` | `NOT NULL`, по умолчанию пусто, `CHECK` до 300 символов |
| `created_at` | `TIMESTAMP` | `NOT NULL`, по умолчанию `NOW()` |

Во всех запросах с данными посетителя используются плейсхолдеры `$1, $2, …` — данные никогда не вклеиваются в текст SQL (защита от SQL-инъекций).

---

## 6. Возможности сайта

**Final:** курсы загружаются из базы (`fetch` + `async/await`, «Загрузка…», сообщение об ошибке); форма сохраняет заявку в базу; админ-страница: заявки, добавление и удаление курсов; данные остаются после перезапуска сервера.

**Midterm 2:** бургер-меню, тёмная тема с `localStorage`, каталог с поиском и фильтром, проверка формы, кнопка «наверх», аккордеон FAQ, сортировка, счётчик символов.

**Midterm 1:** 4 страницы на HTML и CSS, адаптивная вёрстка (375px, 768px, 1280px).

## Структура

```
LingoUp/
├── server.js            сервер Express: API + раздача сайта
├── db.js                подключение к PostgreSQL (настройки из .env)
├── routes/
│   ├── courses.js       GET / POST / DELETE /api/courses
│   └── applications.js  POST / GET /api/applications
├── database/
│   ├── schema.sql       создаёт таблицы
│   └── seed.sql         12 курсов
├── public/              сайт (отдаётся через express.static)
│   ├── index.html, courses.html, contacts.html, practice.html
│   ├── admin.html       админ-панель (нет в меню)
│   ├── css/style.css
│   └── js/              common.js, courses.js, contacts.js, practice.js, admin.js
├── docs/presentation.pdf
├── .env.example         имена настроек без настоящего пароля
├── .gitignore           node_modules/ и .env
└── package.json
```
