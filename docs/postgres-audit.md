# Аудит PostgreSQL

Публичное чтение (вызов при запросе страницы, до локального изменения):

| Файл | Запрос | Где вызывается |
| --- | --- | --- |
| `lib/site-settings.ts` | SELECT SiteSettings по id | Корневой layout каждого запроса, главная и контакты дополнительно |
| `data/players.ts` | SELECT опубликованных Player, сортировка | Главная, /players, английские версии, sitemap |
| `data/players.ts` | SELECT Player по slug | Страница игрока и её metadata, русская и английская версии |
| `data/news.ts` | SELECT опубликованных News по дате | Главная, /news, английская версия, sitemap |
| `data/news.ts` | SELECT News по slug | Статья и её metadata, русская и английская версии |
| `data/leadership.ts` | SELECT LeadershipMember с сортировкой | Русская и английская главная |
| `app/player-questionnaire/[token]/page.tsx` | SELECT анкеты по token с JOIN Player | Каждый запрос персональной ссылки; приватные данные, кэшировать нельзя |

В этих пяти источниках публичных данных SELECT теперь кэшируются на 300 секунд; ошибки не сохраняются. Настройки и опубликованные материалы могут обновляться с задержкой до пяти минут. Кэш Next.js может быть отдельным на каждом инстансе и зависит от хранилища хостинга. Страницы остаются динамическими из-за корневого layout; это кэш данных, не полноценный ISR HTML. Текущие revalidatePath не сбрасывают этот отдельный кэш данных.

Динамические обращения при действиях пользователя:

- `app/api/applications/route.ts`: SELECT заявок при загрузке и INSERT при отправке; `[id]/route.ts`: UPDATE при изменении.
- `app/api/player-questionnaires/[token]/route.ts`: SELECT анкеты при GET; SELECT и UPDATE при отправке. `photo/route.ts`: SELECT фотографии при запросе. `app/api/player-questionnaires/route.ts`: INSERT публичной анкеты при отправке.
- `app/api/admin/player-questionnaires/route.ts`: SELECT списка при GET, SELECT игрока (если указан) и INSERT приглашения при POST. `[id]/route.ts`: транзакционные SELECT/UPDATE/INSERT при подтверждении или уточнении, DELETE при удалении. `[id]/pdf/route.ts`: SELECT при выгрузке PDF.
- `app/api/admin/players/route.ts`, `[id]/route.ts`: SELECT при просмотре, INSERT/PATCH/DELETE при действиях администратора.
- `app/api/admin/news/route.ts`, `[id]/route.ts`: SELECT при просмотре, INSERT/PATCH/DELETE при действиях администратора.
- `app/api/admin/leadership/route.ts`, `[id]/route.ts`: SELECT списка и UPDATE при сохранении.
- `app/api/admin/settings/route.ts`: SELECT настроек и UPSERT при сохранении.
- `app/admin/(panel)/page.tsx`: агрегатные COUNT при открытии обзора; `applications/page.tsx`, `players/page.tsx`, `news/page.tsx`, `leadership/page.tsx`, `settings/page.tsx`: SELECT при открытии соответствующего раздела; страницы `[id]` игроков, новостей и руководства — SELECT по id. `player-questionnaires/page.tsx`: SELECT списка анкет с JOIN и SELECT игроков при открытии.

Повторные запросы metadata и страницы по одному slug сокращаются общим кэшем. Циклических N+1 запросов в публичном чтении не обнаружено. Индексы по slug, статусу публикации и датам уже описаны в Prisma; без EXPLAIN и реальных данных добавлять индексы преждевременно. В проекте не найдено cron или периодического polling базы; фактические health checks Onreza по коду определить нельзя.

Пул pg создаётся на модуль/процесс, максимум 5 соединений; транзакция освобождает клиент в finally. Несколько процессов могут иметь отдельные пулы. `npm start` запускает `next start`, но фактическую команду работающего контейнера по репозиторию подтвердить нельзя.

Диагностика `DB_QUERY_LOG=1` пишет операцию и время каждого вызова `databaseQuery`, без SQL-параметров и персональных данных. Это не счётчик по страницам: клиентские транзакционные запросы и повторные попытки учитываются не полностью. Для достоверного числа по каждому запросу страницы нужна отдельная request-scoped трассировка и проверка на тестовой БД.
