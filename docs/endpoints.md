# ReviewsAnalyzer API Документация

## 🔐 Аутентификация и авторизация

### 👤 Получить данные текущего пользователя
```http
GET /api/users/me

Описание: Возвращает данные пользователя, авторизованного в системе.

Параметры: Нет

Заголовки:
Authorization: Bearer <access_token>
```

**Ответ:**
- `200 OK`

**Параметры ответа:**
- `id` (Long) — идентификатор пользователя.
- `email` (string) — электронная почта.
- `name` (string) — имя пользователя.
- `tier` (Tier) — тариф пользователя: FREE, PRO, VIP.
- `monthlyAnalysisCount` (long) — количество анализов за текущий расчётный период.
- `monthlyAnalysisLimit` (integer) — лимит анализов по тарифу.

---

## 📦 Управление товарами

### 📋 Получить список товаров
```http
GET /api/projects

Описание: Возвращает список товаров текущего пользователя с фильтрацией по маркетплейсу, сортировкой по дате добавления и постраничной навигацией.

Параметры query:
marketplace (Marketplace, optional) - Маркетплейс: WILDBERRIES, OZON
sortDirection (Sort.Direction, optional) - Направление сортировки: ASC, DESC (по умолчанию: DESC)
page (integer, optional) - Номер страницы, начиная с 0 (по умолчанию: 0, минимальное значение: 0)

Заголовки:
Authorization: Bearer <access_token>
```

**Ответ:** `200 OK`

**Параметры ответа:**
- `id` (Long) — идентификатор товара.
- `marketplaceUrl` (string) — ссылка на товар.
- `marketplace` (Marketplace) — маркетплейс.
- `productName` (string) — название товара.
- `imageUrl` (string) — ссылка на изображение.
- `currentRating` (double) — текущий рейтинг товара.
- `createdAt` (LocalDateTime) — дата создания.
- `updatedAt` (LocalDateTime) — дата изменения.

Размер страницы задаётся настройкой `pagination.page-size` и в текущей конфигурации составляет 5 товаров.

### ➕ Добавить товар
```http
POST /api/projects
Content-Type: application/json

Описание: Добавляет товар в коллекцию пользователя по ссылке на Wildberries.

Параметры тела:
marketplaceUrl (string, required) - Ссылка на товар Wildberries, корректный URL, максимум 1000 символов
productName (string, required) - Название товара, от 3 до 255 символов
imageUrl (string, optional) - Ссылка на изображение товара, максимум 1000 символов

Заголовки:
Authorization: Bearer <access_token>
```

**Ответ:** `201 Created`

**Параметры ответа:**
- `id` (Long) — идентификатор товара.
- `marketplaceUrl` (string) — ссылка на товар.
- `marketplace` (Marketplace) — маркетплейс.
- `productName` (string) — название товара.
- `imageUrl` (string) — ссылка на изображение товара.
- `currentRating` (double) — текущий рейтинг товара.
- `createdAt` (LocalDateTime) — дата добавления товара.
- `updatedAt` (LocalDateTime) — дата последнего изменения товара.


### 🔎 Получить товар
```http
GET /api/projects/{id}

Описание: Возвращает информацию о товаре текущего пользователя по идентификатору.

Параметры пути:
id (Long, required) - Идентификатор товара

Заголовки:
Authorization: Bearer <access_token>
```

**Ответ:** `200 OK`

**Параметры ответа:**
- `id` (Long) — идентификатор товара.
- `marketplaceUrl` (string) — ссылка на товар.
- `marketplace` (Marketplace) — маркетплейс.
- `productName` (string) — название товара.
- `imageUrl` (string) — ссылка на изображение товара.
- `currentRating` (double) — текущий рейтинг товара.
- `createdAt` (LocalDateTime) — дата добавления товара.
- `updatedAt` (LocalDateTime) — дата последнего изменения товара.

### ✏️ Изменить товар
```http
PUT /api/projects/{id}
Content-Type: application/json

Описание: Изменяет название и изображение товара.

Параметры пути:
id (Long, required) - Идентификатор товара

Параметры тела:
productName (string, required) - Новое название товара, от 3 до 255 символов
imageUrl (string, optional) - Ссылка на изображение товара, максимум 1000 символов

Заголовки:
Authorization: Bearer <access_token>
```

**Ответ:** `200 OK` 

**Параметры ответа:**

- `id` (Long) — идентификатор товара.
- `marketplaceUrl` (string) — ссылка на товар.
- `marketplace` (Marketplace) — маркетплейс.
- `productName` (string) — обновлённое название товара.
- `imageUrl` (string) — ссылка на изображение товара.
- `currentRating` (double) — текущий рейтинг товара.
- `createdAt` (LocalDateTime) — дата добавления товара.
- `updatedAt` (LocalDateTime) — дата последнего изменения товара.

### 🗑️ Удалить товар
```http
DELETE /api/projects/{id}

Описание: Удаляет товар пользователя вместе со связанными анализами.

Параметры пути:
id (Long, required) - Идентификатор товара

Заголовки:
Authorization: Bearer <access_token>
```

**Ответ:** `204 No Content`

---

## 📊 Анализ отзывов

### 🚀 Запустить анализ отзывов
```http
POST /api/projects/{projectId}/analyses

Описание: Создаёт анализ отзывов выбранного товара и отправляет задачу в очередь RabbitMQ для асинхронной обработки. Результат анализа становится доступен после завершения обработки.

Параметры пути:
projectId (Long, required) - Идентификатор товара

Параметры: Нет

Заголовки:
Authorization: Bearer <access_token>
```

**Ответ:** `202 Accepted`

**Параметры ответа:**
- `id` (Long) — идентификатор анализа.

**Особенности:**
- Для одного товара не допускается одновременное выполнение нескольких анализов.
- Количество анализов ограничено тарифом пользователя.
- Анализ создаётся со статусом PENDING.

### 📋 Получить историю анализов товара
```http
GET /api/projects/{projectId}/analyses

Описание: Возвращает историю анализов выбранного товара с возможностью фильтрации по статусу, сортировки и постраничной навигации.

Параметры пути:
projectId (Long, required) - Идентификатор товара

Параметры query:
status (AnalysisStatus, optional) - Статус анализа: PENDING, PROCESSING, COMPLETED, FAILED, NO_DATA
sortDirection (Sort.Direction, optional) - Направление сортировки: ASC, DESC (по умолчанию: DESC)
page (integer, optional) - Номер страницы, начиная с 0 (по умолчанию: 0, минимальное значение: 0)

Заголовки:
Authorization: Bearer <access_token>
```

**Ответ:** `200 OK`

**Параметры ответа:**
- `id` (Long) — идентификатор анализа.
- `status` (AnalysisStatus) — статус анализа.
- `createdAt` (LocalDateTime) — дата создания.
- `startedAt` (LocalDateTime) — дата начала обработки.
- `finishedAt` (LocalDateTime) — дата завершения.
- `totalReviews` (int) — количество проанализированных отзывов.
- `averageRating` (double) — средняя оценка.
- `summary` (string) — краткое резюме анализа.
- `errorMessage` (string) — сообщение об ошибке, если анализ завершился неудачно.
- `number` (int) — порядковый номер анализа товара.

Размер страницы задаётся настройкой `pagination.page-size` и составляет 5 анализов.

### 📈 Получить подробный результат анализа
```http
GET /api/analyses/{analysisId}

Описание: Возвращает подробные результаты анализа, включая статистику отзывов, распределение оценок, аспекты товара и рекомендации.

Параметры пути:
analysisId (Long, required) - Идентификатор анализа

Заголовки:
Authorization: Bearer <access_token>
```

**Ответ:** `200 OK`

**Параметры ответа:**
- `id` (Long) — идентификатор анализа.
- `projectId` (Long) — идентификатор товара.
- `status` (AnalysisStatus) — статус анализа.
- `createdAt` (LocalDateTime) — дата создания.
- `startedAt` (LocalDateTime) — дата начала обработки.
- `finishedAt` (LocalDateTime) — дата завершения.
- `totalReviews` (int) — количество проанализированных отзывов.
- `averageRating` (double) — средняя оценка.
- `positiveReviews` (int) — количество положительных отзывов.
- `neutralReviews` (int) — количество нейтральных отзывов.
- `negativeReviews` (int) — количество отрицательных отзывов.
- `summary` (string) — краткое резюме.
- `recommendations` (string) — рекомендации для продавца.
- `errorMessage` (string) — текст ошибки.
- `number` (int) — порядковый номер анализа.
- `ratingDistribution` (array) — распределение оценок.
- `aspects` (array) — выявленные аспекты товара.

Поля `ratingDistribution`:
- `rating` (int) — оценка от 1 до 5.
- `count` (int) — количество отзывов с соответствующей оценкой.

Поля `aspects`:
- `name` (string) — название аспекта.
- `category` (string) — категория аспекта.
- `mentionCount` (int) — общее количество упоминаний.
- `positiveMentions` (int) — количество положительных упоминаний.
- `negativeMentions` (int) — количество отрицательных упоминаний.

**Статусы анализа:**
- `PENDING` — ожидает обработки.
- `PROCESSING` — выполняется.
- `COMPLETED` — успешно завершён.
- `FAILED` — завершился ошибкой.
- `NO_DATA` — отсутствуют отзывы для анализа.

---

## 🔔 Уведомления

### 📥 Получить список уведомлений
```http
GET /api/notifications

Описание: Возвращает непрочитанные уведомления текущего пользователя в порядке убывания даты создания.

Параметры: Нет

Заголовки:
Authorization: Bearer <access_token>
```

**Ответ:** `200 OK`

**Параметры ответа:**
- `id` (Long) — идентификатор уведомления.
- `analysisId` (Long) — идентификатор связанного анализа.
- `title` (string) — заголовок уведомления.
- `message` (string) — текст уведомления.
- `createdAt` (LocalDateTime) — дата создания.

### 🗑️ Удалить уведомление
```http
DELETE /api/notifications/{notificationId}/read

Описание: Удаляет выбранное уведомление текущего пользователя. После удаления отправляется событие об изменении уведомлений через SSE.

Параметры пути:
notificationId (Long, required) - Идентификатор уведомления

Заголовки:
Authorization: Bearer <access_token>
```

**Ответ:** `204 No Content`

### 🗑️ Удалить все непрочитанные уведомления
```http
DELETE /api/notifications/read-all

Описание: Удаляет все непрочитанные уведомления текущего пользователя.

Параметры: Нет

Заголовки:
Authorization: Bearer <access_token>
```

**Ответ:** `204 No Content`

---

## 📡 События панели управления

### 🔄 Подключиться к потоку событий
```http
GET /api/events
Accept: text/event-stream

Описание: Устанавливает SSE-соединение для получения событий об изменениях анализов и уведомлений без повторных HTTP-запросов.

Параметры: Нет

Заголовки:
Authorization: Bearer <access_token>

Формат ответа:
Content-Type: text/event-stream

Особенности:
Максимальное время соединения — 5 минут.
Время соединения ограничивается сроком действия JWT-токена.
Ответ не кэшируется.
```

**Типы событий:**
- `analysis-changed` — изменение состояния анализа.
- `notifications-changed` — изменение списка уведомлений.

**Ответ:** `200 OK`

---

## ✉️ Обратная связь

### 📨 Отправить обращение
```http
POST /api/public/contact
Content-Type: application/json

Описание: Принимает обращение пользователя и сохраняет его в базе данных.

Параметры тела:
name (string, required) - Имя отправителя
email (string, required) - Электронная почта в корректном формате
topic (string, required) - Тема обращения
message (string, required) - Текст обращения

Аутентификация: Не требуется
```

**Ответ:** `200 OK`

---

## 🔄 Коды ответов HTTP

| Код | Описание | Использование |
|-----|-----------|---------------|
| `200` | Успешный запрос | Получение данных пользователя, товаров, анализов и уведомлений; изменение товара; отправка обращения |
| `201` | Создано | Успешное добавление товара |
| `202` | Принято | Анализ поставлен в очередь на асинхронную обработку |
| `204` | Нет содержимого | Удаление товара или уведомлений |
| `400` | Неверный запрос | Ошибки валидации, некорректные параметры, неверный формат данных или несуществующая страница |
| `401` | Не авторизован | Отсутствует или недействителен JWT-токен; пользователь не найден |
| `403` | Доступ запрещён | Запрос запрещён настройками авторизации |
| `404` | Не найдено | Товар или анализ не найден; запрашиваемый ресурс отсутствует |
| `405` | Метод не поддерживается | Использован неподдерживаемый HTTP-метод |
| `409` | Конфликт | Товар уже существует; анализ уже выполняется; превышен лимит анализов; нарушение ограничения целостности данных |
| `500` | Внутренняя ошибка сервера | Непредвиденная ошибка при обработке запроса |

---

## 🚨 Коды ошибок

| Исключение / ситуация | HTTP статус | Описание |
|-----------------------|-------------|----------|
| `BadRequestException` | 400 | Некорректный запрос |
| `MethodArgumentNotValidException` | 400 | Ошибки валидации полей запроса |
| `ConstraintViolationException` | 400 | Нарушение ограничений параметров |
| `MethodArgumentTypeMismatchException` | 400 | Некорректный тип или значение параметра |
| `HttpMessageNotReadableException` | 400 | Некорректное тело запроса |
| `UnauthorizedException` | 401 | Пользователь не найден или не авторизован |
| `AuthenticationException` | 401 | Ошибка аутентификации |
| `AccessDeniedException` | 403 | Доступ запрещён |
| `NotFoundException` | 404 | Ресурс не найден |
| `NoResourceFoundException` | 404 | Запрашиваемый ресурс отсутствует |
| `ConflictException` | 409 | Конфликт данных или состояния |
| `DataIntegrityViolationException` | 409 | Нарушение ограничения базы данных |
| `HttpRequestMethodNotSupportedException` | 405 | HTTP-метод не поддерживается |
| `Exception` | 500 | Непредвиденная ошибка сервера |

**Параметры ответа:**
- `path` (string) — путь запроса.
- `status` (integer) — HTTP-статус ошибки.
- `message` (string) — описание ошибки.
- `timestamp` (LocalDateTime) — дата и время возникновения ошибки.
- `errors` (object) — ошибки валидации по полям. Для ошибок без детализации возвращается пустой объект.

---
