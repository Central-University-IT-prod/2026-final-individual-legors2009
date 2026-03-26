# Архитектурная документация — «Твоя Игра»

## Обзор

Браузерная викторина для **2–5 игроков** по мотивам телеигры «Своя игра». Построена на **Next.js 16** (App Router, static export) с чисто клиентской логикой — бэкенд не используется, все данные хранятся в `localStorage`.

## Стек технологий

| Технология | Назначение |
|---|---|
| Next.js 16 (App Router) | Фреймворк, static export |
| React 19 + React Compiler | UI, автоматическая мемоизация |
| TypeScript (strict) | Типизация |
| Tailwind CSS v4 | CSS-first стилизация |
| Shadcn/UI | Базовые UI-компоненты |
| Playwright | E2E тестирование |
| localStorage + Custom Events | Хранение состояния и синхронизация |

## Архитектура: Feature-Sliced Design v2

```
src/
├── app/          → Next.js App Router (layout, page, globals.css)
├── views/        → Страничные компоненты
├── widgets/      → Составные UI-блоки
├── features/     → Пользовательские фичи
├── entities/     → Бизнес-модели и их логика
└── shared/       → Переиспользуемые утилиты, типы, UI-kit
```

**Правило импортов:** каждый слой может импортировать только из слоёв правее:

```
app → views → widgets → features → entities → shared
```

## Роутинг

### Маршруты (App Router)

| Маршрут | Файл | Компонент |
|---|---|---|
| `/` | `src/app/page.tsx` | `Home` — основной игровой процесс |
| `/editor` | `src/app/editor/page.tsx` | `EditorPage` — редактор вопросов |
| `/static` | `src/app/static/page.tsx` | `StatsPage` — статистика игр |

### Внутриигровая навигация

Основная игра — SPA на маршруте `/`. Навигация реализована через состояние `round` в `localStorage`:

```
menu → round-1 → round-2 → final → menu
```

| Состояние `round` | Компонент | Описание |
|---|---|---|
| `menu` | `PlayerSetup` | Настройка 2–5 игроков (имена, персонажи) |
| `round-1` | `VictoryTable` | Табло 1-го раунда (100–500 очков) |
| `round-2` | `VictoryTable` | Табло 2-го раунда (200–1 000 очков) |
| `final` | `FinalRound` | Финальный раунд (ставки, ответы, результаты) |

Управление: `src/views/home/ui/Home.tsx` — switch по `round`.

При завершении всех 30 вопросов раунда автоматически показывается `RoundResults` (итоги + кнопка перехода).

## Структура слоёв

### shared/ — переиспользуемый фундамент

| Директория | Содержимое |
|---|---|
| `types/` | `GameData`, `AppData`, `ActiveQuestion`, `PlayerData`, `FinalRoundData`, `CharacterConfig` |
| `lib/` | `Storage-utils.ts` (localStorage CRUD), `check-answer.ts` (Levenshtein + раскладка), `levenshtein.ts`, `validate-name.ts`, `use-tts.ts` (Web Speech API), `get-keys-for-count.ts`, `pixel-utils.ts` |
| `ui/` | `Button`, `Table`, `Progress`, `PixelSVG`, `GameLayout`, `GameButton`, `ScoreTable` |
| `config/` | `data.json` — дефолтный пакет вопросов (2 раунда × 6 тем × 5 вопросов + 4 кота + финал) |
| `providers/` | `ThemeProvider` — тёмная/светлая тема (next-themes) |

### entities/ — бизнес-логика

| Модуль | Ответственность | Ключевые файлы |
|---|---|---|
| `game/` | Глобальное состояние игры | `game-storage.ts` (initAppData, getAppData, setAppData), `load-game-data.ts` |
| `question-modal/` | Логика вопросов: таймер, захват ответа, спецвопросы | `use-question-timer.ts`, `use-keyboard-capture.ts`, `use-answer-submit.ts`, `use-auction.ts`, `use-modal-state.ts` |
| `final-round/` | Стейт-машина финального раунда (7 фаз) | `final-round-actions.ts`, `use-final-round.ts`, `use-final-timer.ts` |
| `character/` | Пиксельный рендеринг персонажей | `builder-pixels.ts`, `portraits/` (8 моделей), `hats/` (7 типов), `accessories/` (7 типов) |
| `victorine/` | Табло вопросов, компонент игрока | `vicTable.tsx`, `player.tsx` |

### features/ — пользовательские фичи

| Модуль | Описание |
|---|---|
| `character-customizer/` | Карточки игроков: карусель персонажей, выбор кожи/одежды/шляп/аксессуаров |
| `theme-toggle/` | Переключатель тёмной/светлой темы |
| `dev-mode/` | Панель разработчика (F2): подсветка спецвопросов, ответы, баланс, раунды |

### widgets/ — составные UI-блоки

| Модуль | Компоненты |
|---|---|
| `player-setup/` | Экран настройки 2–5 игроков с добавлением/удалением |
| `Victory-table/` | Табло с вопросами + карточки игроков внизу |
| `round-results/` | Итоги раунда: таблица очков + кнопка перехода |
| `final-round/` | 7 экранов: Eligibility → Theme → Betting → Readiness → Answering → Reveal → Winner |
| `header/` | Шапка с навигацией и переключателем темы |

### views/ — страничные компоненты

| Модуль | Описание |
|---|---|
| `home/` | `Home.tsx` — корневой компонент игры, switch по `round` + DevPanel |
| `editor/` | `EditorPage.tsx` — редактор пакетов вопросов с импортом/экспортом |
| `stats/` | `StatsPage.tsx` — статистика сыгранных партий |

## Поток данных

```
┌──────────────────────────────────────────────────────────┐
│                      UI Components                        │
│  (widgets, features, views)                               │
│                                                           │
│  useState ──── useEffect ──── event listeners             │
└───────────┬───────────────────────┬───────────────────────┘
            │ read                  │ subscribe
            ▼                       ▼
┌──────────────────────────────────────────────────────────┐
│                    Entity Hooks                            │
│                                                           │
│  getAppData()          setAppData()                        │
│  getActiveQuestion()   setActiveQuestion()                 │
│  getFinalData()        setFinalData()                      │
└───────────┬───────────────────────┬───────────────────────┘
            │ getItem()             │ setItem() + dispatchEvent()
            ▼                       ▼
┌──────────────────────────────────────────────────────────┐
│                     localStorage                          │
│                                                           │
│  player-setup │ app-data │ game-data │ Active-question     │
│  final-round-data │ auction-data │ game-stats              │
└──────────────────────────────────────────────────────────┘
```

### Цикл обновления

1. Пользовательское действие → entity hook вызывает `setItem()` + `dispatchEvent(CustomEvent)`
2. Подписанные компоненты получают событие → перечитывают `getItem()` → обновляют стейт
3. React рендерит новый UI

### Используемые Custom Events

| Событие | Когда срабатывает |
|---|---|
| `appdata-change` | Изменение раунда, хода, отвеченных вопросов |
| `question-change` | Открытие/закрытие вопроса, смена отвечающего |
| `final-change` | Смена фазы финального раунда |
| `devmode-change` | Включение/выключение dev-mode |

## Дизайн-система

### CSS-переменные

Определены в `src/app/globals.css` через Tailwind CSS v4 (`@theme`):

- **Цвета** — `--color-background`, `--color-foreground`, `--color-primary`, `--color-secondary`, `--color-accent`, `--color-destructive` (oklch)
- **Радиусы** — `--radius-sm` … `--radius-4xl`
- **Шрифт** — `Outfit` (Google Fonts) через `--font-sans`

### Тёмная тема

- `ThemeProvider` (next-themes) применяет класс `.dark` к `<html>`
- CSS-переменные переопределяются для `.dark` в `globals.css`
- Переключатель — `ModeToggle` в `header`

### Переиспользуемые компоненты

| Компонент | Назначение |
|---|---|
| `GameLayout` | Центрированный контейнер (max-w-4xl) для экранов |
| `GameButton` | Крупная кнопка для основных действий |
| `ScoreTable` | Таблица игроков с аватарами и очками |
| `PixelSVG` | Рендеринг пиксельного арта как SVG |
| `Button` | Shadcn-кнопка с вариантами |
| `Table` | Shadcn-таблица |
| `Progress` | Прогресс-бар (таймер) |

### Анимации

8 CSS keyframes в `globals.css`: `card-float`, `slide-right`, `slide-left`, `fade-up`, `scale-in`, `bounce-in`, `check-pop`. Подключены через `tw-animate-css`.

## Механика спецвопросов

### Кот в мешке

```
Открытие ячейки → CatInPokeScreen (select)
  → Выбор получателя (все, кроме выбиравшего)
  → CatInPokeScreen (bet) — тема из отдельного банка, ставка мин/макс
  → QuestionDisplay — вопрос с таймером
  → Ответ: ±ставка, ход → получателю
```

- 2 кота на раунд, случайные ячейки
- Темы из `GameData.catsInPoke[]` — не совпадают с темами табло
- Ставка: R1 — 100 или 500, R2 — 200 или 1 000

### Аукцион

```
Открытие ячейки → AuctionScreen
  → Торги по кругу: ставка > текущей, ва-банк, пас
  → Последний оставшийся → QuestionDisplay
  → Ответ: ±ставка, ход → отвечавшему
```

- 2 аукциона на раунд, случайные ячейки (не пересекаются с котами)
- Минимальная ставка = номинал вопроса
- Ва-банк — перебивается только ва-банком

### Финальный раунд

```
FinalEligibility → FinalTheme → FinalBetting
  → FinalReadiness → FinalAnswering (60 сек)
  → FinalReveal → FinalWinner
```

- Только игроки с балансом > 0
- Секретные ставки (по одному, 1 — баланс)
- Кнопка готовности перед каждым ответом
- Поочерёдное раскрытие ответов с пересчётом

## Dev Mode

Активируется по **F2**. Перетаскиваемая панель в правом нижнем углу:

| Функция | Описание |
|---|---|
| Подсветка на табло | Оранжевое кольцо — кот, жёлтое — аукцион |
| Правильный ответ | Основной ответ (жирный) + варианты |
| Редактор баланса | Числовое поле + кнопка «Set» для каждого игрока |
| Переключатель раундов | Кнопки: Меню / R1 / R2 / Финал |
| Координаты спецвопросов | Список всех котов и аукционов с позициями |

## Персистентность

Состояние полностью сохраняется и восстанавливается при перезагрузке:

- Обычный вопрос с таймером → `ActiveQuestion.timeStarted` (unix timestamp), таймер пересчитывается
- Пауза (игрок захватил клавишу) → `ActiveQuestion.pausedAt`, таймер замораживается
- Кот в мешке (любая фаза) → восстанавливается по `activePlayer` и `bet`
- Аукцион → отдельный `AuctionState` в localStorage
- Финальный раунд → `FinalRoundData` со всеми ставками и ответами
- Табло → `AppData.answeredQuestions[]`
