# **AI Reviews Analyzer**
# Описание проекта
AI Reviews Analyzer — это интеллектуальная система для автоматического анализа отзывов клиентов с маркетплейсов. Сервис помогает бизнесу выявлять скрытые проблемы в продуктах и получать конкретные рекомендации по улучшению на основе AI-анализа.


## 📂 Документация
[ADR](./docs/ADR.md) - архитектурные решения проекта и обоснование их выбора  \
[C4-Diagram](./docs/C4-diagram.md) - диаграммы архитектуры системы  \
[USE_CASE](./docs/USE_CASE.md) - сценарии взаимодействия пользователей с системой  \
[Endpoints](./docs/endpoints.md) - описание API эндпоинтов

## 🛠️ Технологический стек

- **Frontend:** React + Vite, JS, HTML, CSS
- **Backend:** Java, Spring Boot, Spring Cloud
- **Database:** MySQL
- **Аутентификация и авторизация:** Keycloak, OAuth 2.0, Google Sign-In
- **Межсервисное взаимодействие:** RabbitMQ
- **Обнаружение сервисов:** Netflix Eureka
- **LLM:** Google Gemini API (Gemini 3.5 Flash)



## 📈 Метрики успеха продукта
- Точность AI-анализа тональности: ≥ 85% (текущий результат: - )
- Среднее время ответа API: ≤ 500 мс (текущий результат: 1 сек )
- Время полного анализа (500 отзывов): ≤ 3 мин (текущий результат: 3 мин )
- Время генерации отчета: ≤ 10 сек (текущий результат: 2 сек )
- Доступность системы: ≥ 99% uptime

## 🖥️ Макеты интерфейса

### Главная страница
<img width="525" height="755" alt="Главная страница" src="https://github.com/user-attachments/assets/7cf0b6d7-8962-402d-b4a9-58a696641fcb" />

### Страница аутентификации
<img width="968" height="671" alt="Страница аутентификации" src="https://github.com/user-attachments/assets/174398cd-69eb-4c27-97fb-efd0f7e1c09a" />

### Страница подробного анализа
<img width="935" height="738" alt="Страница подробного анализа" src="https://github.com/user-attachments/assets/470fe2da-009b-4353-b584-3cc05266ad5e" />


## Структура проекта

```text
ReviewsAnalyzer/
├── docker-compose.yml                              # Развёртывание микросервисов и инфраструктуры
├── common-config.yml                               # Общая конфигурация Docker Compose
├── prometheus.yaml                                 # Конфигурация сбора метрик
│
├── core/                                           # Основной микросервис
│   └── src/
│       ├── main/
│       │   ├── java/
│       │   │   └── com/
│       │   │       └── aska/
│       │   │           └── core/
│       │   │               ├── CoreServiceApplication.java     # Точка входа микросервиса
│       │   │               ├── config/                         # Конфигурационные классы
│       │   │               │   ├── GatewayIdentityConverter.java      # Преобразование внутреннего JWT шлюза
│       │   │               │   ├── MetricsConfig.java                 # Регистрация бизнес-метрик
│       │   │               │   ├── OpenTelemetryLoggingConfig.java     # Настройка экспорта логов
│       │   │               │   ├── RabbitConfig.java                  # Конфигурация очередей и обменника RabbitMQ
│       │   │               │   └── SecurityConfig.java                # Настройка безопасности и проверки JWT
│       │   │               │
│       │   │               ├── controller/                     # REST-контроллеры
│       │   │               │   ├── AnalysisController.java            # Управление анализами отзывов
│       │   │               │   ├── ContactController.java             # Обработка обращений пользователей
│       │   │               │   ├── NotificationController.java        # Управление уведомлениями
│       │   │               │   ├── ProjectController.java             # Управление товарами
│       │   │               │   └── UserController.java                # Управление профилем пользователя
│       │   │               │
│       │   │               ├── dto/                            # Объекты передачи данных
│       │   │               │   ├── AnalysisDetailsResponse.java        # Подробный результат анализа
│       │   │               │   ├── AnalysisResponse.java               # Краткая информация об анализе
│       │   │               │   ├── AnalysisResultMessage.java          # Входящее сообщение с результатом анализа
│       │   │               │   ├── AnalysisTaskMessage.java            # Исходящее сообщение с заданием на анализ
│       │   │               │   ├── AvatarResponse.java                # Данные файла аватара
│       │   │               │   ├── ContactRequest.java                 # Запрос отправки обращения
│       │   │               │   ├── ErrorResponse.java                  # Стандартизированный ответ об ошибке
│       │   │               │   ├── NotificationResponse.java           # Данные уведомления
│       │   │               │   ├── ProjectRequest.java                 # Запрос создания товара
│       │   │               │   ├── ProjectResponse.java                # Данные товара
│       │   │               │   ├── ProjectUpdateRequest.java           # Запрос обновления товара
│       │   │               │   ├── Response.java                      # Общий ответ со статусом и сообщением
│       │   │               │   ├── UserRequest.java                   # Запрос обновления профиля
│       │   │               │   └── UserResponse.java                  # Данные пользователя, тарифа и лимита анализов
│       │   │               │
│       │   │               ├── enums/                          # Перечисления
│       │   │               │   ├── AnalysisStatus.java                # Статусы выполнения анализа
│       │   │               │   ├── AnalysisUsageStatus.java           # Статусы использования лимита анализов
│       │   │               │   ├── Marketplace.java                   # Перечень маркетплейсов
│       │   │               │   └── Tier.java                          # Тарифы и месячные лимиты анализов
│       │   │               │
│       │   │               ├── events/                         # События приложения
│       │   │               │   ├── DashboardEventPublisher.java       # Публикация событий в Redis Pub/Sub после коммита
│       │   │               │   └── DashboardUpdate.java               # Событие обновления пользовательского интерфейса
│       │   │               │
│       │   │               ├── exception/                      # Исключения и обработка ошибок
│       │   │               │   ├── BadRequestException.java           # Исключение некорректного запроса
│       │   │               │   ├── ConflictException.java             # Исключение конфликта бизнес-логики
│       │   │               │   ├── GlobalExceptionHandler.java        # Глобальный обработчик исключений
│       │   │               │   ├── NotFoundException.java             # Исключение отсутствующего ресурса
│       │   │               │   └── UnauthorizedException.java         # Исключение отсутствия авторизации
│       │   │               │
│       │   │               ├── listener/                       # Обработчики сообщений RabbitMQ
│       │   │               │   └── AnalysisResultListener.java       # Получение результатов анализа из очереди
│       │   │               │
│       │   │               ├── model/                          # JPA-сущности
│       │   │               │   ├── Analysis.java                     # Анализ отзывов и его результаты
│       │   │               │   ├── AnalysisAspect.java               # Аспекты товара и статистика упоминаний
│       │   │               │   ├── AnalysisRatingDistribution.java    # Распределение отзывов по оценкам
│       │   │               │   ├── AnalysisUsage.java                 # История запусков для учёта лимитов
│       │   │               │   ├── BaseEntity.java                    # Базовая сущность с полями аудита
│       │   │               │   ├── Contact.java                       # Обращение пользователя
│       │   │               │   ├── Notification.java                  # Уведомление пользователя
│       │   │               │   ├── Project.java                       # Товар пользователя
│       │   │               │   └── User.java                          # Пользователь системы
│       │   │               │
│       │   │               ├── repository/                     # Репозитории Spring Data JPA
│       │   │               │   ├── AnalysisRepository.java            # Доступ к анализам отзывов
│       │   │               │   ├── AnalysisUsageRepository.java       # Доступ к истории запусков и подсчёт лимитов
│       │   │               │   ├── ContactRepository.java             # Доступ к обращениям пользователей
│       │   │               │   ├── NotificationRepository.java        # Доступ к уведомлениям
│       │   │               │   ├── ProjectRepository.java             # Доступ к товарам
│       │   │               │   └── UserRepository.java                # Доступ к пользователям
│       │   │               │
│       │   │               ├── service/                        # Сервисный слой
│       │   │               │   ├── AvatarStorageService.java          # Хранение и обработка аватаров
│       │   │               │   ├── IAnalysisResultService.java        # Интерфейс обработки результатов анализа
│       │   │               │   ├── IAnalysisService.java              # Интерфейс управления анализами
│       │   │               │   ├── IAnalysisUsageService.java         # Интерфейс учёта лимитов анализов
│       │   │               │   ├── IContactService.java               # Интерфейс обработки обращений
│       │   │               │   ├── INotificationService.java          # Интерфейс управления уведомлениями
│       │   │               │   ├── IProjectService.java               # Интерфейс управления товарами
│       │   │               │   ├── IUserService.java                  # Интерфейс управления пользователями
│       │   │               │   └── impl/                             # Реализации сервисов
│       │   │               │       ├── AnalysisResultService.java     # Сохранение результатов анализа и обновление статусов
│       │   │               │       ├── AnalysisService.java           # Запуск анализа и отправка заданий в RabbitMQ
│       │   │               │       ├── AnalysisUsageService.java      # Учёт запусков и проверка месячного лимита
│       │   │               │       ├── ContactService.java            # Обработка и сохранение обращений
│       │   │               │       ├── NotificationService.java       # Создание и управление уведомлениями
│       │   │               │       ├── ProjectService.java            # Бизнес-логика управления товарами
│       │   │               │       └── UserService.java               # Управление профилем пользователя
│       │   │               │
│       │   │               └── util/                           # Вспомогательные классы
│       │   │                   └── TransactionUtils.java             # Выполнение действий после коммита транзакции
│       │   │
│       │   └── resources/                                      # Конфигурационные файлы и ресурсы
│       │       ├── application.yml                                   # Настройки микросервиса
│       │       ├── logback-spring.xml                                 # Конфигурация логирования
│       │       └── sql/
│       │           └── script.sql                                    # SQL-скрипт создания базы данных и таблиц
│       └── test/                                               # Тесты микросервиса
│
├── consumer/                                       # Микросервис парсинга и AI-анализа отзывов
│   └── src/
│       ├── main/
│       │   ├── java/
│       │   │   └── com/
│       │   │       └── aska/
│       │   │           └── consumer/
│       │   │               ├── ConsumerServiceApplication.java       # Точка входа микросервиса
│       │   │               ├── config/                               # Конфигурационные классы
│       │   │               │   ├── MetricsConfig.java                 # Регистрация метрик парсинга
│       │   │               │   ├── OpenTelemetryLoggingConfig.java     # Настройка экспорта логов
│       │   │               │   └── RabbitConfig.java                  # Конфигурация RabbitMQ
│       │   │               │
│       │   │               ├── dto/                                  # Объекты передачи данных
│       │   │               │   ├── AnalysisResultMessage.java         # Исходящее сообщение с результатом анализа
│       │   │               │   ├── AnalysisTaskMessage.java           # Входящее задание на анализ
│       │   │               │   ├── LlmAnalysisResult.java             # Структурированный результат ответа LLM
│       │   │               │   └── Review.java                        # Данные отзыва покупателя
│       │   │               │
│       │   │               ├── enums/                                # Перечисления
│       │   │               │   └── AnalysisStatus.java                # Статусы выполнения анализа
│       │   │               │
│       │   │               ├── exception/                            # Исключения
│       │   │               │   ├── LlmException.java                  # Ошибки взаимодействия с языковой моделью
│       │   │               │   └── ParserException.java               # Ошибки парсинга отзывов
│       │   │               │
│       │   │               ├── listener/                             # Обработчики сообщений RabbitMQ
│       │   │               │   └── AnalysisTaskListener.java          # Получение заданий на анализ из очереди
│       │   │               │
│       │   │               ├── llm/                                  # Интеграция с языковой моделью
│       │   │               │   ├── LlmClient.java                     # Клиент для взаимодействия с API LLM
│       │   │               │   ├── Prompts.java                       # Шаблоны промптов для анализа отзывов
│       │   │               │   └── ReviewAnalyzer.java                # Анализ тональности, аспектов и генерация рекомендаций
│       │   │               │
│       │   │               ├── parser/                               # Парсеры отзывов
│       │   │               │   ├── IReviewsParser.java                # Интерфейс парсера отзывов
│       │   │               │   └── impl/
│       │   │               │       └── WildberriesParser.java         # Реализация парсинга отзывов Wildberries
│       │   │               │
│       │   │               └── service/                              # Сервисный слой
│       │   │                   ├── IAnalysisProcessor.java           # Интерфейс обработчика заданий
│       │   │                   └── impl/
│       │   │                       └── AnalysisProcessor.java        # Парсинг, анализ и отправка результатов в RabbitMQ
│       │   │
│       │   ├── jib/                                                  # Файлы контейнерной сборки Jib
│       │   │   └── entrypoint.sh                                     # Запуск Xvfb и Java-приложения в контейнере
│       │   └── resources/
│       │       ├── application.yml                                   # Настройки RabbitMQ, LLM и телеметрии
│       │       └── logback-spring.xml                                # Конфигурация логирования
│       └── test/                                                     # Тесты микросервиса
│
├── eurekaserver/                                    # Сервер обнаружения микросервисов
│   └── src/
│       ├── main/
│       │   ├── java/
│       │   │   └── com/
│       │   │       └── aska/
│       │   │           └── eurekaserver/
│       │   │               ├── EurekaserverApplication.java          # Точка входа сервера Eureka
│       │   │               └── config/
│       │   │                   └── OpenTelemetryLoggingConfig.java   # Настройка экспорта логов
│       │   └── resources/
│       │       ├── application.yml                                   # Конфигурация сервера Eureka
│       │       └── logback-spring.xml                                # Конфигурация логирования
│       └── test/                                                     # Тесты микросервиса
│
├── gatewayserver/                                   # API-шлюз
│   └── src/
│       ├── main/
│       │   ├── java/
│       │   │   └── com/
│       │   │       └── aska/
│       │   │           └── gatewayserver/
│       │   │               ├── GatewayserverApplication.java         # Точка входа, маршрутизация и Rate Limiting
│       │   │               ├── config/                               # Конфигурационные классы
│       │   │               │   ├── GatewayIdentityFilter.java         # Формирование внутреннего JWT для core
│       │   │               │   ├── GatewaySecurityErrors.java          # Обработка ошибок аутентификации и авторизации
│       │   │               │   ├── KeycloakJwtConverter.java          # Преобразование JWT и ролей Keycloak
│       │   │               │   ├── OpenTelemetryLoggingConfig.java    # Настройка экспорта логов
│       │   │               │   └── SecurityConfig.java               # Настройка безопасности API-шлюза
│       │   │               │
│       │   │               ├── controller/                           # Контроллеры
│       │   │               │   ├── DashboardEventController.java      # Передача событий Redis клиенту через SSE
│       │   │               │   └── FallbackController.java            # Обработка недоступности микросервисов
│       │   │               │
│       │   │               └── filters/                              # Глобальные фильтры API-шлюза
│       │   │                   ├── RequestLoggingFilter.java          # Логирование HTTP-запросов и времени выполнения
│       │   │                   └── TraceIdResponseFilter.java         # Добавление Trace ID в HTTP-ответ
│       │   │
│       │   └── resources/
│       │       ├── application.yml                                   # Настройки шлюза, Keycloak, Redis и Eureka
│       │       └── logback-spring.xml                                # Конфигурация логирования
│       └── test/                                                     # Тесты микросервиса
│
├── frontend/                                        # Клиентское приложение React
│   ├── .env.example                                # Пример переменных окружения
│   ├── Dockerfile                                  # Конфигурация сборки Docker-образа
│   ├── index.html                                  # Основной HTML-шаблон приложения
│   ├── package-lock.json                           # Зафиксированные версии npm-зависимостей
│   ├── package.json                                # Зависимости и команды сборки проекта
│   ├── vite.config.js                              # Конфигурация Vite
│   │
│   ├── keycloak/                                   # Пользовательская тема Keycloak
│   │   └── themes/
│   │       └── reviews-theme/
│   │           └── login/
│   │               ├── login-reset-password.ftl    # Страница запроса сброса пароля
│   │               ├── login-update-password.ftl   # Страница установки нового пароля
│   │               ├── login.ftl                   # Страница аутентификации
│   │               ├── recovery-layout.ftl         # Общий шаблон восстановления пароля
│   │               ├── register.ftl                # Страница регистрации
│   │               ├── theme.properties            # Настройки темы Keycloak
│   │               └── resources/
│   │                   └── css/
│   │                       ├── recovery.css        # Стили страниц восстановления пароля
│   │                       └── styles.css          # Стили страниц входа и регистрации
│   │
│   ├── public/                                     # Статические ресурсы
│   │   └── design/                                 # SVG-иконки и изображения
│   │       ├── arrows.svg                          # Иконка стрелок
│   │       ├── back.svg                            # Иконка возврата назад
│   │       ├── bell.svg                            # Иконка уведомлений
│   │       ├── box.svg                             # Иконка товара
│   │       ├── bulb.svg                            # Иконка рекомендаций
│   │       ├── chat.svg                            # Иконка обратной связи
│   │       ├── check.svg                           # Иконка подтверждения
│   │       ├── close.svg                           # Иконка закрытия
│   │       ├── edit.svg                            # Иконка редактирования
│   │       ├── graph.svg                           # Иконка графика
│   │       ├── home.svg                            # Иконка главной страницы
│   │       ├── lock.svg                            # Иконка замка
│   │       ├── plus.svg                            # Иконка добавления
│   │       ├── report.svg                          # Иконка отчёта
│   │       ├── search.svg                          # Иконка поиска
│   │       ├── sliders.svg                         # Иконка настроек и фильтрации
│   │       ├── socks.svg                           # Иконка-заглушка товара
│   │       ├── star.svg                            # Иконка оценки
│   │       ├── time.svg                            # Иконка времени
│   │       ├── trash.svg                           # Иконка удаления
│   │       ├── up.svg                              # Иконка стрелки вверх
│   │       ├── user.svg                            # Иконка пользователя
│   │       └── volgograd-map.svg                   # Изображение карты Волгограда
│   │
│   └── src/                                        # Исходный код React-приложения
│       ├── analysisNavigation.js                   # Навигация между страницами анализов
│       ├── analysisStatus.js                       # Представление статусов анализа
│       ├── main.jsx                                # Точка входа приложения и маршрутизация
│       ├── styles.css                              # Общие стили приложения
│       │
│       ├── api/                                    # Взаимодействие с backend
│       │   ├── auth.js                             # Аутентификация и управление токенами Keycloak
│       │   ├── client.js                           # HTTP-клиент и обработка ошибок API
│       │   ├── dashboardEvents.js                  # Подключение к SSE и обработка событий
│       │   └── reviews.js                          # Методы взаимодействия с REST API
│       │
│       ├── components/                             # Переиспользуемые React-компоненты
│       │   ├── DashboardEvents.jsx                 # Контекст SSE-событий и обновление данных
│       │   ├── layout.jsx                          # Общие макеты страниц и навигация
│       │   ├── Notifications.jsx                   # Компонент уведомлений
│       │   ├── ProfileAvatar.jsx                   # Загрузка и отображение аватара
│       │   ├── ProfilePhoto.jsx                    # Изменение и удаление фотографии профиля
│       │   ├── ProjectForms.jsx                    # Формы создания и редактирования товаров
│       │   ├── RatingDistribution.jsx              # График распределения отзывов по оценкам
│       │   └── ui.jsx                              # Общие компоненты пользовательского интерфейса
│       │
│       ├── hooks/                                  # Пользовательские React-хуки
│       │   ├── useAction.js                        # Выполнение асинхронных действий
│       │   ├── usePagedList.js                     # Пагинация, поиск и фильтрация
│       │   ├── useResource.js                      # Загрузка и обновление данных
│       │   └── useStartAnalysis.js                 # Запуск анализа и обновление данных
│       │
│       └── pages/                                  # Страницы приложения
│           ├── Account.jsx                         # Профиль и настройки пользователя
│           ├── Analysis.jsx                        # Страница подробного анализа
│           ├── History.jsx                         # История анализов товара
│           ├── profile.css                         # Стили профиля и настроек пользователя
│           ├── Project.jsx                         # Карточка товара и последний анализ
│           ├── Projects.jsx                        # Список товаров пользователя
│           └── PublicPages.jsx                     # Главная страница, тарифы и контакты
│
├── grafana/                                        # Конфигурация мониторинга
│   └── dashboards/
│       └── reviews-analyzer-dashboard.json          # Панель визуализации метрик ReviewsAnalyzer
│
└── docs/                                           # Документация проекта
    ├── ADR.md                                      # Архитектурные решения
    ├── C4-diagram.md                               # Диаграммы архитектуры системы
    ├── endpoints.md                                # Документация REST API
    └── USE_CASE.md                                 # Сценарии использования системы
```


# 1. User Segments (Целевые сегменты пользователей)
- Владельцы малого и среднего бизнеса (25-50 лет, работают с маркетплейсами, нуждаются в быстром выявлении проблемных аспектов товаров.)
- Продуктовые менеджеры и аналитики e-commerce компаний (30-50 лет, требуют обобщённой аналитики отзывов для выявления закономерностей и формирования решений.)
- Отделы качества и R&D в производственных компаниях (35–55 лет, следят за стабильностью продукта и сбором обратной связи, заинтересованы в снижении нагрузки на анализ отзывов и устранение проблем.)
# 2. Pain Points (Основные боли пользователей)
- Ручной анализ отзывов субъективен и занимает много времени
- Стандартные рейтинги маркетплейсов, выраженные лишь числовыми оценками, не отражают реальных причин недовольства покупателей.
- Неочевидно, какие действия предпринять на основе отзывов для улучшения бизнеса
- Задержка в реакции на негативные отзывы ведёт к потерям продаж и репутации
 
# 3. Use-cases (Ключевые сценарии использования) 

# 4. Value Proposition (Уникальная ценность продукта)
Собирает и анализирует отзывы с маркетплейсов, чтобы быстро найти проблемы в продукте, которые мешают продажам, и предлагает конкретные улучшения. Помогает бизнесу сократить отток клиентов, повысить рейтинг товара и быстрее принимать решения на основе реальных данных.


# 5. North Star Metric (Главная метрика успеха)
- **Метрика:** Снижение доли негативных отзывов у пользователей относительно исходного уровня.
- **Целевое значение:** ≥60% пользователей, внедривших рекомендации, достигают снижения негатива на ≥20% за 90 дней.
- **Измерение:** Доля негативных отзывов = (Количество отзывов с оценкой 1-2) / (Общее количество отзывов) × 100%; Снижение = (Исходный доля негативных отзывов - доля негативных отзывов через 90дней)



