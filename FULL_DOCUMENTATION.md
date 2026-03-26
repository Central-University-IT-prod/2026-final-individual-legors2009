<!-- Этот файл был создан Claude Opus 4.6 -->

# ПОЛНАЯ ДОКУМЕНТАЦИЯ ПРОЕКТА «ТВОЯ ИГРА»

Исчерпывающее описание каждого файла проекта: назначение, внутренняя логика, экспорты, импорты и связи с другими файлами.

---

# СОДЕРЖАНИЕ

1. [Общий обзор проекта](#1-общий-обзор-проекта)
2. [Архитектура FSD v2](#2-архитектура-fsd-v2)
3. [Конфигурационные файлы (корень проекта)](#3-конфигурационные-файлы-корень-проекта)
4. [Слой SHARED — общие утилиты, типы, UI-кит](#4-слой-shared--общие-утилиты-типы-ui-кит)
5. [Слой ENTITIES — бизнес-модели](#5-слой-entities--бизнес-модели)
6. [Слой FEATURES — пользовательские фичи](#6-слой-features--пользовательские-фичи)
7. [Слой WIDGETS — составные блоки UI](#7-слой-widgets--составные-блоки-ui)
8. [Слой VIEWS — страничные компоненты](#8-слой-views--страничные-компоненты)
9. [Слой APP — корень приложения](#9-слой-app--корень-приложения)
10. [Граф зависимостей между файлами](#10-граф-зависимостей-между-файлами)

---

# 1. ОБЩИЙ ОБЗОР ПРОЕКТА

## Что это

«Твоя Игра» — браузерная игра-телевикторина (аналог «Своей Игры»), предназначенная для 2–5 игроков на одном устройстве. Проект создан для финала олимпиады ПРОД 2026.

## Технологический стек

| Технология | Версия | Назначение |
|---|---|---|
| Next.js | 16.1.6 | Фреймворк (App Router, static export) |
| React | 19.2.3 | UI-библиотека |
| TypeScript | ^5 | Типизация (strict mode) |
| Tailwind CSS | v4 | Стилизация (CSS-first конфигурация) |
| Shadcn/UI | — | Компонентная библиотека (Button, Table, Progress, DropdownMenu) |
| next-themes | 0.4.6 | Система тем (светлая/тёмная/системная) |
| React Compiler | — | Автоматическая мемоизация |
| Lucide React | 0.511.0 | Иконки |
| Embla Carousel React | 8.6.0 | Карусель (для будущего использования) |

## Как работает игра

1. **Меню (PlayerSetup)** — 2–5 игроков создают персонажей (пиксельные аватары), вводят имена, подтверждают готовность.
2. **Раунд 1** — Табло 6×5 (6 тем, 5 вопросов с ценой 100-500). На табло случайно распределены 2 «Кота в мешке» и 2 «Аукциона». Игроки по очереди выбирают вопросы, нажимают клавиши для захвата ответа.
3. **Раунд 2** — Аналогичное табло, но цены 200-1000. Ещё 2 «Кота» и 2 «Аукциона».
4. **Финальный раунд** — Отсеиваются игроки с балансом ≤ 0. Оставшиеся делают секретные ставки, отвечают на один общий вопрос. Побеждает игрок с максимальным балансом.

## Управление состоянием

Бэкенда нет. Всё состояние хранится в **localStorage** и синхронизируется между компонентами через **CustomEvent**:
- `appdata-change` — изменение состояния игры (раунд, ход, отвеченные вопросы)
- `question-change` — изменение активного вопроса (открытие модала, захват ответа)
- `final-change` — изменение состояния финального раунда

---

# 2. АРХИТЕКТУРА FSD V2

Проект следует Feature-Sliced Design v2. Каждый слой может импортировать только из слоёв правее себя:

```
app → views → widgets → features → entities → shared
```

### Структура каталогов

```
src/
├── app/                    # Корень Next.js App Router
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Главная страница
│   └── globals.css         # Глобальные стили + Tailwind v4
├── views/                  # Страничные компоненты
│   └── home/
│       ├── index.ts
│       └── ui/Home.tsx
├── widgets/                # Составные блоки UI
│   ├── player-setup/
│   ├── Victory-table/
│   ├── round-results/
│   ├── final-round/
│   ├── header/
│   └── index.ts
├── features/               # Пользовательские фичи
│   ├── character-customizer/
│   ├── dev-mode/
│   ├── theme-toggle/
│   └── index.ts
├── entities/               # Бизнес-модели
│   ├── game/
│   ├── character/
│   ├── question-modal/
│   ├── final-round/
│   ├── victorine/
│   └── index.ts
└── shared/                 # Общие утилиты, типы, UI-кит
    ├── types/
    ├── lib/
    ├── config/
    ├── providers/
    ├── ui/
    └── index.ts
```

### Barrel-экспорты (index.ts)

Каждый модуль и слой имеет barrel-файл `index.ts`, который реэкспортирует публичный API. Это позволяет импортировать через короткие пути:
- `import { PlayerData, PixelSVG } from '@/shared'`
- `import { buildCharacterPixels, setAppData } from '@/entities'`
- `import { PlayerCard } from '@/features'`
- `import { PlayerSetup, VictoryTable } from '@/widgets'`

---

# 3. КОНФИГУРАЦИОННЫЕ ФАЙЛЫ (КОРЕНЬ ПРОЕКТА)

---

## 3.1 `package.json`

**Путь:** `/package.json`
**Назначение:** Манифест npm-пакета. Определяет зависимости, скрипты сборки и метаданные проекта.

### Скрипты

| Скрипт | Команда | Описание |
|---|---|---|
| `dev` | `next dev --turbopack` | Запуск dev-сервера с Turbopack для быстрой разработки |
| `build` | `next build && cp -r out/* public/` | Production-сборка. Статический экспорт (`output: 'export'`), затем копирование `out/` в `public/` |
| `start` | `next start` | Запуск production-сервера (не используется при static export) |
| `lint` | `next lint --fix` | ESLint с автоисправлением |
| `e2e` | `playwright test` | End-to-end тесты |
| `e2e:ui` | `playwright test --ui` | E2E тесты с UI-интерфейсом |

### Зависимости (dependencies)

| Пакет | Версия | Зачем |
|---|---|---|
| `next` | 16.1.6 | Фреймворк |
| `react`, `react-dom` | 19.2.3 | UI-библиотека |
| `@radix-ui/react-dropdown-menu` | 2.1.14 | Примитив для выпадающих меню (Shadcn) |
| `@radix-ui/react-progress` | 1.1.4 | Примитив для прогресс-бара (Shadcn) |
| `@radix-ui/react-slot` | 1.2.3 | Примитив Slot для полиморфных компонентов |
| `class-variance-authority` | 0.7.1 | CVA — утилита для вариантов CSS-классов |
| `clsx` | 2.1.1 | Утилита для условного объединения классов |
| `embla-carousel-react` | 8.6.0 | Карусель (импортирована, но не используется напрямую в коде — зависимость Shadcn) |
| `lucide-react` | 0.511.0 | Библиотека SVG-иконок |
| `next-themes` | 0.4.6 | Управление темами (light/dark/system) |
| `tailwind-merge` | 3.3.0 | Умное слияние Tailwind-классов без конфликтов |
| `tw-animate-css` | 1.3.4 | CSS-анимации для Tailwind |

### Зависимости разработки (devDependencies)

| Пакет | Назначение |
|---|---|
| `typescript` ^5 | Компилятор TypeScript |
| `tailwindcss` ^4 | CSS-фреймворк (v4 — CSS-first) |
| `@tailwindcss/postcss` | PostCSS-плагин для Tailwind v4 |
| `@eslint/js` | Базовые правила ESLint |
| `typescript-eslint` | ESLint для TypeScript |
| `eslint-plugin-prettier` | Интеграция Prettier с ESLint |
| `eslint-config-prettier` | Отключение конфликтующих правил ESLint |
| `eslint-plugin-react` | React-правила для ESLint |
| `eslint-plugin-react-hooks` | Правила для хуков React |
| `eslint-plugin-unused-imports` | Запрет неиспользуемых импортов (error) |
| `@next/eslint-plugin-next` | Next.js-специфичные правила |
| `@playwright/test` | E2E тестирование |
| `globals` | Глобальные переменные для ESLint |

### Связи с другими файлами
- Скрипты используют `next.config.ts` для конфигурации Next.js
- `lint` использует `eslint.config.mjs`
- `e2e` использует `playwright.config.ts`
- Зависимости используются всеми файлами в `src/`

---

## 3.2 `tsconfig.json`

**Путь:** `/tsconfig.json`
**Назначение:** Конфигурация компилятора TypeScript.

### Ключевые настройки

| Опция | Значение | Описание |
|---|---|---|
| `target` | `ES2017` | Целевая версия JS (поддержка async/await нативно) |
| `lib` | `dom, dom.iterable, esnext` | Типы DOM API и ESNext |
| `strict` | `true` | Строгий режим (noImplicitAny, strictNullChecks и т.д.) |
| `module` | `esnext` | ESM-модули |
| `moduleResolution` | `bundler` | Резолюция через бандлер (Next.js/Turbopack) |
| `jsx` | `react-jsx` | Автоматический JSX-трансформ React 17+ |
| `resolveJsonModule` | `true` | Импорт JSON-файлов как модулей |
| `isolatedModules` | `true` | Каждый файл — отдельный модуль (требование бандлера) |
| `noEmit` | `true` | Не генерировать JS-файлы (бандлер делает это сам) |
| `incremental` | `true` | Инкрементальная компиляция для ускорения |

### Path aliases

```json
"paths": { "@/*": ["./src/*"] }
```

Алиас `@/` указывает на `src/`. Это позволяет писать `import { foo } from '@/shared'` вместо относительных путей.

### Плагины

```json
"plugins": [{ "name": "next" }]
```

Плагин Next.js обеспечивает типизацию для App Router (серверные/клиентские компоненты, metadata и т.д.).

### Связи с другими файлами
- Определяет алиас `@/*`, используемый во ВСЕХ файлах `src/`
- `next.config.ts` и весь код компилируются согласно этим настройкам

---

## 3.3 `next.config.ts`

**Путь:** `/next.config.ts`
**Назначение:** Конфигурация фреймворка Next.js.

### Содержимое

```typescript
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  reactCompiler: true,
};

export default nextConfig;
```

### Разбор настроек

| Опция | Значение | Описание |
|---|---|---|
| `output` | `'export'` | Статический экспорт (SPA). Генерирует HTML/JS/CSS в папку `out/`. Бэкенд не нужен — можно хостить на любом статическом хостинге |
| `images.unoptimized` | `true` | Отключение серверной оптимизации изображений (несовместима со static export) |
| `reactCompiler` | `true` | Включение React Compiler — автоматическая мемоизация компонентов и хуков. Устраняет необходимость ручного `useMemo`/`useCallback`/`React.memo` |

### Связи с другими файлами
- Управляет поведением `npm run build` и `npm run dev`
- `reactCompiler: true` влияет на все React-компоненты в проекте
- `output: 'export'` определяет, что приложение — полностью клиентское SPA

---

## 3.4 `eslint.config.mjs`

**Путь:** `/eslint.config.mjs`
**Назначение:** Конфигурация ESLint (flat config формат).

### Импортируемые плагины и конфиги

| Импорт | Назначение |
|---|---|
| `@eslint/js` | Базовые JS-правила (recommended) |
| `typescript-eslint` | TypeScript-парсер и правила |
| `eslint-plugin-prettier/recommended` | Prettier как ESLint-правило |
| `eslint-plugin-react` | React-правила |
| `eslint-plugin-unused-imports` | Запрет неиспользуемых импортов |
| `@next/eslint-plugin-next` | Next.js-правила |
| `globals` | Глобальные переменные (browser + node) |

### Ключевые правила

| Правило | Уровень | Описание |
|---|---|---|
| `unused-imports/no-unused-imports` | **error** | Неиспользуемые импорты — ошибка сборки |
| `@typescript-eslint/no-unused-vars` | warn | Неиспользуемые переменные (кроме `^[A-Z_]` и `^_`) |
| `@next/next/no-img-element` | warn | Предупреждение при использовании `<img>` вместо `next/image` |
| `@next/next/no-sync-scripts` | error | Запрет синхронных `<script>` |
| `react/react-in-jsx-scope` | off | React 17+ не требует импорта React |

### Игнорируемые директории

`dist`, `node_modules`, `public`, `.next`, `out`, `.ai-logs`

### Связи с другими файлами
- Используется при `npm run lint`
- Все `.ts`/`.tsx`/`.js`/`.jsx` файлы проверяются по этим правилам

---

## 3.5 `.prettierrc`

**Путь:** `/.prettierrc`
**Назначение:** Конфигурация форматировщика Prettier.

### Настройки

```json
{
  "singleQuote": true,
  "trailingComma": "all",
  "useTabs": true,
  "semi": true,
  "bracketSpacing": true,
  "printWidth": 100,
  "endOfLine": "auto"
}
```

| Опция | Значение | Описание |
|---|---|---|
| `singleQuote` | `true` | Одинарные кавычки вместо двойных |
| `trailingComma` | `"all"` | Запятая после последнего элемента везде |
| `useTabs` | `true` | Табуляция вместо пробелов |
| `semi` | `true` | Точки с запятой обязательны |
| `bracketSpacing` | `true` | Пробелы в объектных литералах `{ foo }` |
| `printWidth` | `100` | Максимальная ширина строки |
| `endOfLine` | `"auto"` | Авто-определение символа конца строки |

### Связи с другими файлами
- Интегрирован в ESLint через `eslint-plugin-prettier`
- Влияет на форматирование всех файлов проекта

---

## 3.6 `postcss.config.mjs`

**Путь:** `/postcss.config.mjs`
**Назначение:** Конфигурация PostCSS (обработка CSS).

### Содержимое

```javascript
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
  },
};

export default config;
```

Единственный плагин — `@tailwindcss/postcss`. Это плагин Tailwind CSS v4, который обрабатывает директивы `@import "tailwindcss"` и `@theme` в CSS-файлах.

### Связи с другими файлами
- Обрабатывает `src/app/globals.css`
- Подключён через Next.js автоматически

---

## 3.7 `playwright.config.ts`

**Путь:** `/playwright.config.ts`
**Назначение:** Конфигурация E2E-тестов Playwright.

### Ключевые настройки

| Опция | Значение |
|---|---|
| Browser | Только Chromium |
| Base URL | `http://localhost:3000` |
| Timeout | 30 секунд |
| Web Server | `npm run dev` (автозапуск) |

### Связи с другими файлами
- Используется при `npm run e2e`
- Запускает dev-сервер через `npm run dev`

---

# 4. СЛОЙ SHARED — ОБЩИЕ УТИЛИТЫ, ТИПЫ, UI-КИТ

Слой `shared` — фундамент проекта. Он содержит переиспользуемые типы, утилиты, конфигурацию и UI-компоненты. Все остальные слои могут импортировать из `shared`.

---

## 4.1 `src/shared/index.ts` — Barrel-экспорт слоя

**Путь:** `src/shared/index.ts`
**Назначение:** Главный barrel-файл слоя shared. Реэкспортирует всё публичное API.

```typescript
export * from './providers';
export * from './ui';
export * from './types';
export * from './lib';
export * from './config';
```

**Логика:** Последовательно реэкспортирует все модули слоя. Порядок важен — если есть конфликты имён, побеждает последний экспорт. В данном случае конфликтов нет.

**Связи:** Этот файл — единственная точка входа для внешних слоёв. Когда другой файл пишет `import { PlayerData, getItem } from '@/shared'`, резолвится именно этот `index.ts`.

---

## 4.2 ПОДСИСТЕМА ТИПОВ (`src/shared/types/`)

### 4.2.1 `src/shared/types/index.ts` — Barrel типов

**Путь:** `src/shared/types/index.ts`
**Назначение:** Реэкспортирует все типы из подмодулей.

```typescript
export * from './app';
export * from './game';
export * from './question';
export * from './character-types';
export * from './final';
```

---

### 4.2.2 `src/shared/types/app.ts` — Типы состояния приложения

**Путь:** `src/shared/types/app.ts`
**Назначение:** Определяет центральные типы для управления состоянием игры.

#### Экспортируемые типы

**`RoundState`** — Литеральный union, определяющий все возможные экраны игры:
```typescript
type RoundState = 'menu' | 'round-1' | 'round-2' | 'final';
```
- `'menu'` — экран настройки игроков (PlayerSetup)
- `'round-1'` — первый раунд (табло + вопросы)
- `'round-2'` — второй раунд
- `'final'` — финальный раунд (включая итоги и экран победителя)

**`SpecialCell`** — Координаты специальной ячейки на табло:
```typescript
interface SpecialCell {
  themeIndex: number;     // Индекс темы (0-5)
  questionIndex: number;  // Индекс вопроса в теме (0-4)
}
```
Используется для «Кота в мешке» и «Аукциона». При инициализации игры генерируются случайные координаты для 2 «Котов» и 2 «Аукционов» на каждый раунд.

**`AppData`** — Центральное хранилище состояния игры:
```typescript
interface AppData {
  round: RoundState;                    // Текущий экран
  catinpoke: SpecialCell[];             // 4 ячейки «Кот в мешке» (2 для R1 + 2 для R2)
  auction: SpecialCell[];               // 4 ячейки «Аукцион» (2 для R1 + 2 для R2)
  move: number;                         // ID игрока, чей сейчас ход
  answeredQuestions: SpecialCell[];      // Список отвеченных вопросов (координаты)
  usedCatsInPoke: number[];             // Индексы использованных «Котов»
  static: {                             // Статистика сыгранных партий
    rounds: number;
    winners: { player: string; point: number }[];
    maxPoints: number;
    minPoints: number;
  } | null;
}
```

**`AppDataKey`** — Union ключей AppData для типобезопасного доступа:
```typescript
type AppDataKey = keyof AppData;
```

**`AppParams`** — Union всех возможных типов значений AppData:
```typescript
type AppParams = AppData[AppDataKey] | null;
```

#### Связи с другими файлами
- `AppData` хранится в localStorage под ключом `'app-data'` (см. `Storage-utils.ts`)
- `game-storage.ts` (entities/game) читает/пишет `AppData`
- `VictoryTable.tsx`, `Home.tsx`, `DevPanel.tsx` подписываются на изменения `AppData`
- `RoundState` используется в `Home.tsx` для роутинга между экранами

---

### 4.2.3 `src/shared/types/game.ts` — Типы данных игры (вопросы, темы, раунды)

**Путь:** `src/shared/types/game.ts`
**Назначение:** Описывает структуру пакета вопросов (data.json).

#### Экспортируемые типы

**`Question`** — Один вопрос:
```typescript
interface Question {
  id: number;         // Уникальный ID вопроса
  value: number;      // Стоимость (100-500 в R1, 200-1000 в R2)
  question: string;   // Текст вопроса
  answer: string;     // Правильный ответ
}
```

**`Theme`** — Тема (строка табло):
```typescript
interface Theme {
  name: string;           // Название темы
  questions: Question[];  // 5 вопросов (отсортированы по стоимости)
}
```

**`Round`** — Раунд:
```typescript
interface Round {
  id: number;        // 1 или 2
  name: string;      // "Раунд 1" / "Раунд 2"
  themes: Theme[];   // 6 тем
}
```

**`CatInPoke`** — Вопрос «Кот в мешке» (отдельный от табло):
```typescript
interface CatInPoke {
  id: number;
  theme: string;     // Тема «Кота»
  question: string;  // Текст вопроса
  answer: string;    // Правильный ответ
}
```

**`FinalRound`** (тип данных, не путать с компонентом) — Вопрос финального раунда:
```typescript
interface FinalRound {
  id: number;
  theme: string;
  question: string;
  answer: string;
}
```

**`GameData`** — Полный пакет вопросов:
```typescript
interface GameData {
  rounds: Round[];              // 2 раунда
  catsInPoke: CatInPoke[];      // 4 «Кота в мешке»
  finalRound: FinalRound;       // 1 вопрос финала
}
```

#### Связи с другими файлами
- Структура повторяет формат `data.json` (config/data.json)
- `loadGameData()` (entities/game) загружает данные и кэширует в localStorage
- `BaseTable` (entities/victorine) отображает `Round` как HTML-таблицу
- `QuestionModal` (entities/question-modal) использует `Question` для отображения вопросов
- `FinalRound` компоненты используют `FinalRound` тип для финального вопроса

---

### 4.2.4 `src/shared/types/question.ts` — Тип активного вопроса

**Путь:** `src/shared/types/question.ts`
**Назначение:** Описывает состояние текущего открытого вопроса (модальное окно).

#### Экспортируемый тип

**`ActiveQuestion`**:
```typescript
interface ActiveQuestion {
  themeIndex: number;           // Индекс темы на табло (0-5)
  questionIndex: number;        // Индекс вопроса в теме (0-4)
  status: 'waiting' | 'active'; // Статус: 'waiting' (ожидание), 'active' (кто-то нажал)
  activePlayer: number | null;  // ID игрока, захватившего ответ (null если никто не нажал)
  failedPlayers: number[];      // ID игроков, давших неправильный ответ
  timeStarted: number;          // Timestamp начала таймера (Date.now())
  questionType: 'question' | 'catinpoke' | 'auction';  // Тип вопроса
  timeDuration: number;         // Длительность таймера в секундах (30 сек)
  show: boolean;                // true когда модал открыт
  pausedAt: number | null;      // Timestamp паузы (null если не на паузе)
  catInPokeIndex?: number;      // Индекс «Кота» в массиве catsInPoke (только для catinpoke)
  bet?: number;                 // Ставка (только для catinpoke и auction)
}
```

**Значения статуса:** `'waiting'` — ожидание нажатия клавиши, `'active'` — игрок захватил ответ.

#### Связи с другими файлами
- Хранится в localStorage под ключом `'Active-question'`
- `question-storage.ts` управляет чтением/записью
- `use-keyboard-capture.ts` обновляет `activePlayer` при нажатии клавиши
- `use-question-timer.ts` использует `timeStarted` и `timeDuration`
- `modal.tsx` читает и отображает состояние

---

### 4.2.5 `src/shared/types/final.ts` — Типы финального раунда

**Путь:** `src/shared/types/final.ts`
**Назначение:** Описывает фазы и данные финального раунда.

#### Экспортируемые типы

**`FinalPhase`** — 7 фаз финала:
```typescript
type FinalPhase =
  | 'eligibility'  // Проверка: кто допущен (баланс > 0)
  | 'theme'        // Показ темы финального вопроса
  | 'betting'      // Секретные ставки (каждый игрок по очереди)
  | 'readiness'    // Подтверждение готовности перед ответом
  | 'answering'    // Ввод ответа с таймером 60 сек
  | 'reveal'       // Раскрытие ответов по одному
  | 'winner';      // Показ итогов и победителя
```

**`FinalRoundData`** — Полное состояние финального раунда:
```typescript
interface FinalRoundData {
  phase: FinalPhase;
  eligiblePlayers: number[];          // ID допущенных игроков
  bets: Record<number, number>;       // { playerId: betAmount }
  answers: Record<number, string>;    // { playerId: answerText }
  currentPlayerIdx: number;           // Индекс текущего игрока в eligiblePlayers
  revealIdx: number;                  // Индекс следующего раскрытия
  timeStarted: number;                // Timestamp начала ответа
}
```

#### Связи с другими файлами
- Хранится в localStorage под ключом `'final-round-data'`
- `final-storage.ts` (entities/final-round) управляет хранением
- `use-final-round.ts` реализует автомат состояний
- Компоненты `FinalBetting`, `FinalAnswering` и т.д. отображают соответствующие фазы

---

### 4.2.6 `src/shared/types/character-types.ts` — Типы персонажей

**Путь:** `src/shared/types/character-types.ts`
**Назначение:** Определяет систему кастомизации пиксельных персонажей.

#### Экспортируемые константы

**`SKIN_COLORS`** — 8 цветов кожи:
```typescript
const SKIN_COLORS = [
  { hex: '#FFDBB4', name: 'Light' },
  { hex: '#F5C190', name: 'Fair' },
  { hex: '#E5A46E', name: 'Medium' },
  { hex: '#C68642', name: 'Tan' },
  { hex: '#A0522D', name: 'Brown' },
  { hex: '#8B4513', name: 'Dark Brown' },
  { hex: '#654321', name: 'Deep' },
  { hex: '#3B2F2F', name: 'Darkest' },
];
```

**`SHIRT_COLORS`** — 10 цветов одежды:
```typescript
const SHIRT_COLORS = [
  { hex: '#E74C3C', name: 'Red' },
  { hex: '#3498DB', name: 'Blue' },
  { hex: '#2ECC71', name: 'Green' },
  { hex: '#F39C12', name: 'Orange' },
  { hex: '#9B59B6', name: 'Purple' },
  { hex: '#1ABC9C', name: 'Teal' },
  { hex: '#E91E63', name: 'Pink' },
  { hex: '#607D8B', name: 'Gray' },
  { hex: '#FF5722', name: 'Deep Orange' },
  { hex: '#00BCD4', name: 'Cyan' },
];
```

#### Экспортируемые типы

**`HatType`** — 7 вариантов шляп:
```typescript
type HatType = 'none' | 'cap' | 'beanie' | 'crown' | 'headphones' | 'bandana' | 'tophat';
```

**`AccessoryType`** — 7 вариантов аксессуаров:
```typescript
type AccessoryType = 'none' | 'glasses' | 'sunglasses' | 'earrings' | 'scarf' | 'mask' | 'chain';
```

**`CharacterConfig`** — Полная конфигурация персонажа:
```typescript
interface CharacterConfig {
  characterId: number;      // 0-7 (индекс портрета)
  skinColor: string;        // HEX цвет кожи
  shirtColor: string;       // HEX цвет одежды
  hat: HatType;             // Тип шляпы
  accessory: AccessoryType; // Тип аксессуара
}
```

**`DEFAULT_CHARACTER_CONFIG`** — Конфигурация по умолчанию:
```typescript
const DEFAULT_CHARACTER_CONFIG: CharacterConfig = {
  characterId: 0,
  skinColor: SKIN_COLORS[2].hex,  // '#E5A46E' (Medium)
  shirtColor: SHIRT_COLORS[0].hex, // '#E74C3C' (Red)
  hat: 'none',
  accessory: 'none',
};
```

**`PlayerData`** — Полные данные игрока:
```typescript
interface PlayerData {
  id: number;                // 0–4 (зависит от числа игроков)
  name: string;              // Имя игрока (2-15 символов)
  config: CharacterConfig;   // Конфигурация персонажа
  balance: number;           // Текущий счёт
  locked: boolean;           // Подтверждён ли игрок
  key: string;               // Клавиша для захвата ответа ('a', 'f', ' ', 'j' или "'")
}
```

#### Связи с другими файлами
- `PlayerData` — самый используемый тип в проекте, импортируется в 20+ файлах
- `CharacterConfig` используется в `buildCharacterPixels()` для генерации пикселей
- `SKIN_COLORS`/`SHIRT_COLORS` используются в `CustomizerPanel`
- `HatType`/`AccessoryType` используются в `hats/index.ts` и `accessories/index.ts`
- `DEFAULT_CHARACTER_CONFIG` используется в `createDefaultPlayers()`

---

## 4.3 ПОДСИСТЕМА УТИЛИТ (`src/shared/lib/`)

### 4.3.1 `src/shared/lib/index.ts` — Barrel утилит

```typescript
export { getItem, setItem, removeItem, STORAGE_KEYS } from './Storage-utils';
export type { Pixel } from './pixel-utils';
export { fill, bmp, darken, lighten } from './pixel-utils';
export { validateName, MIN_NAME_LENGTH, MAX_NAME_LENGTH } from './validate-name';
export { cn } from './utils';
export { checkAnswer } from './check-answer';
export { useTts } from './use-tts';
export { getKeysForCount } from './get-keys-for-count';
```

---

### 4.3.2 `src/shared/lib/Storage-utils.ts` — Обёртки над localStorage

**Путь:** `src/shared/lib/Storage-utils.ts`
**Назначение:** Типобезопасные обёртки над `localStorage` с защитой от SSR.

#### Экспортируемые константы

**`STORAGE_KEYS`** — Централизованные ключи localStorage:
```typescript
const STORAGE_KEYS = {
  players: 'player-setup',        // PlayerData[]
  appData: 'app-data',            // AppData
  gameData: 'game-data',          // GameData (пакет вопросов)
  question: 'Active-question',    // ActiveQuestion
  finalRound: 'final-round-data', // FinalRoundData
  auction: 'auction-data',        // AuctionState
  ttsEnabled: 'tts-enabled',      // boolean (озвучка вкл/выкл)
  gameStats: 'game-stats',        // Статистика сыгранных партий
  savedPacks: 'saved-packs',      // SavedPack[] (сохранённые пакеты вопросов)
} as const;
```

#### Экспортируемые функции

**`getItem<T>(key: string): T | null`**
```typescript
export function getItem<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;  // SSR-защита
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;  // Обработка невалидного JSON
  }
}
```
- Возвращает `null` на сервере (SSR) или при ошибке парсинга
- Дженерик `T` обеспечивает типобезопасность на стороне вызывающего кода

**`setItem<T>(key: string, value: T): boolean`**
```typescript
export function setItem<T>(key: string, value: T): boolean {
  if (typeof window === 'undefined') return false;
  localStorage.setItem(key, JSON.stringify(value));
  return true;
}
```

**`removeItem(key: string): boolean`**
```typescript
export function removeItem(key: string): boolean {
  if (typeof window === 'undefined') return false;
  localStorage.removeItem(key);
  return true;
}
```

#### Связи с другими файлами
- **Используется практически везде:** `game-storage.ts`, `question-storage.ts`, `final-storage.ts`, `use-auction.ts`, `VictoryTable.tsx`, `PlayerSetup.tsx`, `DevPanel.tsx`, `use-final-round.ts` и др.
- `STORAGE_KEYS` — единый источник истины для ключей localStorage

---

### 4.3.3 `src/shared/lib/pixel-utils.ts` — Утилиты пиксельной графики

**Путь:** `src/shared/lib/pixel-utils.ts`
**Назначение:** Функции для создания пиксельных изображений персонажей.

#### Экспортируемый тип

**`Pixel`** — Один пиксель в изображении:
```typescript
type Pixel = [x: number, y: number, color: string];
```
Это кортеж `[x, y, цвет]`. Координатная система: x — горизонтально, y — вертикально сверху вниз. Холст условно 48×48 пикселей.

#### Экспортируемые функции

**`fill(x, y, w, h, color): Pixel[]`** — Заливка прямоугольника:
```typescript
export function fill(x: number, y: number, w: number, h: number, color: string): Pixel[] {
  const pixels: Pixel[] = [];
  for (let dy = 0; dy < h; dy++)
    for (let dx = 0; dx < w; dx++)
      pixels.push([x + dx, y + dy, color]);
  return pixels;
}
```
Генерирует массив пикселей для прямоугольной области. Используется для больших однотонных блоков (тело, одежда, фон глаз).

**`bmp(rows, x, y, color): Pixel[]`** — Растровая маска:
```typescript
export function bmp(rows: string[], x: number, y: number, color: string): Pixel[] {
  const pixels: Pixel[] = [];
  rows.forEach((row, dy) => {
    [...row].forEach((ch, dx) => {
      if (ch === '#') pixels.push([x + dx, y + dy, color]);
    });
  });
  return pixels;
}
```
Рисует по текстовой маске: `'#'` — закрашенный пиксель, `'.'` — прозрачный. Используется для сложных форм (брови, борода, узоры на одежде).

**`darken(hex, amount): string`** — Затемнение цвета:
```typescript
export function darken(hex: string, amount: number): string
```
Уменьшает RGB-компоненты на `amount` (0-1). Используется для теней на коже, тёмных деталей одежды.

**`lighten(hex, amount): string`** — Осветление цвета:
```typescript
export function lighten(hex: string, amount: number): string
```
Увеличивает RGB-компоненты на `amount` (0-1). Используется для бликов на коже.

#### Связи с другими файлами
- Все 8 файлов портретов (`athlete.ts`, `geek.ts`, `hero.ts`, `hipster.ts`, `mystic.ts`, `princess.ts`, `punk.ts`, `scientist.ts`) используют `fill`, `bmp`, `darken`, `lighten`
- Все 7 файлов шляп и 7 файлов аксессуаров используют эти утилиты
- Тип `Pixel` используется в `PixelSVG` компоненте для рендеринга

---

### 4.3.4 `src/shared/lib/validate-name.ts` — Валидация имени игрока

**Путь:** `src/shared/lib/validate-name.ts`
**Назначение:** Проверка корректности имени игрока.

#### Экспорты

```typescript
export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 15;

export function validateName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= MIN_NAME_LENGTH && trimmed.length <= MAX_NAME_LENGTH;
}
```

- Имя валидно, если после `trim()` содержит от 2 до 15 символов
- Пустая строка, один символ или строка длиннее 15 символов — невалидны

#### Связи с другими файлами
- `player-card.tsx` (features/character-customizer) вызывает `validateName()` при вводе имени
- `PlayerSetup` проверяет, что все имена валидны перед стартом игры

---

### 4.3.5 `src/shared/lib/utils.ts` — Утилита классов

**Путь:** `src/shared/lib/utils.ts`
**Назначение:** Функция `cn()` для умного объединения CSS-классов.

```typescript
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

**Логика:**
1. `clsx()` — объединяет классы с поддержкой условных выражений (`cn('base', isActive && 'active')`)
2. `twMerge()` — разрешает конфликты Tailwind-классов (`cn('p-4', 'p-8')` → `'p-8'`)

#### Связи с другими файлами
- Используется во всех Shadcn/UI компонентах (`button.tsx`, `dropdown-menu.tsx`, `progress.tsx`, `table.tsx`)
- Стандартный паттерн Shadcn для композиции className

---

### 4.3.6 `src/shared/lib/check-answer.ts` — Нечёткая проверка ответа

**Путь:** `src/shared/lib/check-answer.ts`
**Назначение:** Сравнение ответа игрока с правильным ответом с учётом опечаток, раскладки и вариантов.

#### Экспорт

**`checkAnswer(userAnswer: string, correctAnswer: string): boolean`**

#### Алгоритм

1. **Разделение вариантов** — правильный ответ может содержать несколько вариантов через `|` (например, `"бинарный поиск|binary search"`)
2. **Нормализация** (`normalize()`) — приведение к нижнему регистру, удаление пунктуации, замена `ё` → `е`, схлопывание пробелов
3. **Конвертация раскладки** — для каждого кандидата проверяются 3 варианта:
   - Оригинальный текст
   - Конвертированный EN → RU (таблица `EN_TO_RU`)
   - Конвертированный RU → EN (таблица `RU_TO_EN`)
4. **Точное совпадение** — проверяется первым
5. **Расстояние Левенштейна** — допустимые опечатки зависят от длины ответа:
   - ≤3 символа → 0 опечаток (только точное совпадение)
   - 4–5 символов → до 1 опечатки
   - 6+ символов → до 2 опечаток

#### Связи с другими файлами
- Импортирует `levenshtein()` из `./levenshtein`
- Используется в `use-answer-submit.ts` (entities/question-modal) и `final-round-actions.ts` (entities/final-round)

---

### 4.3.7 `src/shared/lib/levenshtein.ts` — Расстояние Левенштейна

**Путь:** `src/shared/lib/levenshtein.ts`
**Назначение:** Вычисление редакторского расстояния между двумя строками.

#### Экспорт

**`levenshtein(a: string, b: string): number`**

Реализация через динамическое программирование (два одномерных массива). Возвращает минимальное число вставок, удалений и замен для превращения строки `a` в `b`.

#### Связи
- Используется в `check-answer.ts`

---

### 4.3.8 `src/shared/lib/use-tts.ts` — Озвучка текста (Text-to-Speech)

**Путь:** `src/shared/lib/use-tts.ts`
**Назначение:** React-хук для озвучивания вопросов через Web Speech API.

#### Экспорт

**`useTts(): { enabled, toggle, speak, stop }`**

| Метод | Описание |
|---|---|
| `enabled` | Текущее состояние (вкл/выкл), хранится в localStorage (`tts-enabled`) |
| `toggle()` | Переключение вкл/выкл, отмена текущей озвучки при выключении |
| `speak(text)` | Озвучить текст (`ru-RU`, rate: 0.95, pitch: 1) |
| `stop()` | Остановить текущую озвучку |

- При размонтировании компонента озвучка автоматически останавливается

#### Связи
- Используется в `modal.tsx` (entities/question-modal) и `FinalAnswering.tsx` (widgets/final-round)

---

### 4.3.9 `src/shared/lib/get-keys-for-count.ts` — Распределение клавиш

**Путь:** `src/shared/lib/get-keys-for-count.ts`
**Назначение:** Выбор оптимального набора клавиш для заданного числа игроков.

#### Экспорт

**`getKeysForCount(count: number): string[]`**

#### Алгоритм

Из полного набора `PLAYER_KEYS = ['a', 'f', ' ', 'j', "'"]` выбирает `count` клавиш, чередуя левую и правую стороны массива для максимального разнесения по клавиатуре:

- 2 игрока → `['a', "'"]` (крайние)
- 3 игрока → `['a', ' ', "'"]` (крайние + центр)
- 4 игрока → `['a', 'f', 'j', "'"]`
- 5 игроков → все 5 клавиш

#### Связи
- Импортирует `PLAYER_KEYS` из `../config`
- Используется в `player-setup.tsx` (widgets) и `CRUDPlayers.ts` при создании/изменении списка игроков

---

## 4.4 ПОДСИСТЕМА КОНФИГУРАЦИИ (`src/shared/config/`)

### 4.4.1 `src/shared/config/index.ts` — Barrel конфигурации

```typescript
import data from './data.json';
export { data };

export const PLAYER_KEYS = ['a', 'f', ' ', 'j', "'"] as const;

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 5;
export const DEFAULT_PLAYER_COUNT = 3;
```

- `PLAYER_KEYS` — 5 клавиш, распределяемых по алгоритму `getKeysForCount(n)` для 2–5 игроков
- `MIN_PLAYERS` / `MAX_PLAYERS` / `DEFAULT_PLAYER_COUNT` — ограничения числа игроков

**`data`** — Полный пакет вопросов, импортированный из JSON.

**`PLAYER_KEYS`** — Клавиши для захвата ответа:
- Игрок 0 → `'a'`
- Игрок 1 → `'k'`
- Игрок 2 → `' '` (пробел)

#### Связи с другими файлами
- `data` используется в `loadGameData()` (entities/game)
- `PLAYER_KEYS` используется в `createDefaultPlayers()` и `use-keyboard-capture.ts`

---

### 4.4.2 `src/shared/config/data.json` — Пакет вопросов

**Путь:** `src/shared/config/data.json`
**Назначение:** Полный набор вопросов для игры. Тематика — IT и компьютерные науки.

#### Структура (469 строк JSON)

```json
{
  "rounds": [
    {
      "id": 1, "name": "Раунд 1",
      "themes": [
        { "name": "Алгоритмы и структуры данных", "questions": [...] },
        { "name": "Языки программирования", "questions": [...] },
        { "name": "Сети и протоколы", "questions": [...] },
        { "name": "Операционные системы", "questions": [...] },
        { "name": "Математика в CS", "questions": [...] },
        { "name": "История вычислительной техники", "questions": [...] }
      ]
    },
    {
      "id": 2, "name": "Раунд 2",
      "themes": [
        { "name": "Архитектура ПО", "questions": [...] },
        { "name": "Базы данных", "questions": [...] },
        { "name": "Криптография", "questions": [...] },
        { "name": "Машинное обучение", "questions": [...] },
        { "name": "DevOps и инфраструктура", "questions": [...] },
        { "name": "Теория вычислений", "questions": [...] }
      ]
    }
  ],
  "catsInPoke": [
    { "id": 61, "theme": "Компиляторы", "question": "...", "answer": "интерпретатор" },
    { "id": 62, "theme": "Квантовые вычисления", "question": "...", "answer": "кубит" },
    { "id": 63, "theme": "Контроль версий", "question": "...", "answer": "git" },
    { "id": 64, "theme": "Основы IT", "question": "...", "answer": "8" }
  ],
  "finalRound": {
    "id": 65,
    "theme": "История Интернета",
    "question": "Создатель Всемирной паутины (WWW), предложивший язык HTML и протокол HTTP.",
    "answer": "тим бернерс-ли"
  }
}
```

**Статистика:**
- Раунд 1: 6 тем × 5 вопросов = 30 вопросов (цены 100-500)
- Раунд 2: 6 тем × 5 вопросов = 30 вопросов (цены 200-1000)
- «Коты в мешке»: 4 штуки (вопросы 61-64)
- Финальный вопрос: 1 (вопрос 65)
- Итого: 65 вопросов

#### Связи с другими файлами
- Импортируется в `config/index.ts` как `data`
- `loadGameData()` кэширует его в localStorage
- `BaseTable` рендерит таблицу тем/вопросов
- `QuestionModal` отображает текст вопросов
- `FinalRound` компоненты используют `finalRound`
- `CatInPokeScreen` и `DevPanel` используют `catsInPoke`

---

## 4.5 ПРОВАЙДЕРЫ (`src/shared/providers/`)

### 4.5.1 `src/shared/providers/index.ts`

```typescript
export { ThemeProvider } from './theme-provider';
```

### 4.5.2 `src/shared/providers/theme-provider.tsx` — Провайдер тем

**Путь:** `src/shared/providers/theme-provider.tsx`
**Назначение:** Обёртка над `next-themes` для управления светлой/тёмной темой.

```typescript
'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
```

**Логика:** Простая обёртка. Директива `'use client'` необходима, т.к. `next-themes` работает на клиенте (обращается к `localStorage` и `document.documentElement`).

#### Связи с другими файлами
- Используется в `layout.tsx` (app) — оборачивает всё приложение
- `ModeToggle` (features/theme-toggle) использует `useTheme()` из `next-themes`
- CSS-переменные для тем определены в `globals.css`

---

## 4.6 UI-КОМПОНЕНТЫ (`src/shared/ui/`)

### 4.6.1 `src/shared/ui/index.ts` — Barrel UI

```typescript
export * from './button';
export * from './dropdown-menu';
export * from './dropdown-menu-advanced';
export * from './table';
export * from './pixel-svg';
export * from './progress';
export * from './game-button';
export * from './game-layout';
export * from './score-table';
```

---

### 4.6.2 `src/shared/ui/pixel-svg.tsx` — Рендер пиксельных изображений

**Путь:** `src/shared/ui/pixel-svg.tsx`
**Назначение:** Компонент для рендеринга пиксельных персонажей в SVG.

#### Props

```typescript
interface PixelSVGProps {
  pixels: Pixel[];       // Массив пикселей [x, y, color]
  size?: number;         // Размер SVG в пикселях CSS (по умолчанию 128)
  bg?: string;           // Цвет фона (по умолчанию 'transparent')
  className?: string;    // Дополнительные CSS-классы
}
```

#### Логика рендеринга

1. SVG viewBox установлен как `"0 0 48 48"` — фиксированный холст 48×48
2. Фон рисуется как `<rect>` на весь viewBox
3. Каждый пиксель рисуется как `<rect x={px} y={py} width={1} height={1} fill={color} />`
4. CSS-размер управляется пропом `size` (по умолчанию 128px)
5. `shapeRendering="crispEdges"` — отключает антиалиасинг для чёткости пикселей

#### Связи с другими файлами
- Используется в `Player` (victorine) — аватар на табло (size=160)
- Используется в `PlayerCard` (character-customizer) — аватар в карточке
- Используется в `CharacterCarousel` — карусель выбора персонажа
- Используется в `CustomizerPanel` — превью персонажа
- Используется во всех компонентах финального раунда (size=96)

---

### 4.6.3 `src/shared/ui/button.tsx` — Кнопка (Shadcn)

**Путь:** `src/shared/ui/button.tsx`
**Назначение:** Полиморфная кнопка с вариантами стилей (Shadcn/UI паттерн).

#### Варианты (CVA)

| variant | Описание |
|---|---|
| `default` | Основная кнопка (primary цвет) |
| `destructive` | Красная кнопка (для опасных действий) |
| `outline` | Прозрачная с бордером |
| `secondary` | Вторичная кнопка |
| `ghost` | Прозрачная без бордера (только hover) |
| `link` | Стилизована как ссылка |

| size | Описание |
|---|---|
| `default` | h-9 px-4 py-2 |
| `sm` | h-8 px-3 |
| `lg` | h-10 px-6 |
| `icon` | h-9 w-9 (квадратная) |

Использует `@radix-ui/react-slot` (Slot) для полиморфизма — можно рендерить как `<a>`, `<Link>` или другой компонент через `asChild` проп.

#### Связи с другими файлами
- Используется в `ModeToggle`, `DevPanel`, `RoundResults`

---

### 4.6.4 `src/shared/ui/game-button.tsx` — Игровая кнопка

**Путь:** `src/shared/ui/game-button.tsx`
**Назначение:** Стилизованная кнопка для игровых экранов (крупнее стандартной).

```typescript
interface GameButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}
```

Стили: `w-full py-4 rounded-xl text-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50`

#### Связи с другими файлами
- Используется во всех компонентах финального раунда
- Используется в `PlayerSetup` (кнопка «Все игроки готовы»)
- Используется в `CatInPokeScreen`, `AuctionScreen`

---

### 4.6.5 `src/shared/ui/game-layout.tsx` — Игровой layout

**Путь:** `src/shared/ui/game-layout.tsx`
**Назначение:** Центрированный контейнер для игровых экранов.

```typescript
export function GameLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-2xl w-full text-center">{children}</div>
    </div>
  );
}
```

Создаёт полноэкранный центрированный контейнер шириной max-w-2xl. Используется во всех экранах финального раунда.

---

### 4.6.6 `src/shared/ui/table.tsx` — Компоненты таблицы (Shadcn)

**Путь:** `src/shared/ui/table.tsx`
**Назначение:** Набор компонентов для HTML-таблиц в стиле Shadcn/UI.

#### Экспортируемые компоненты

| Компонент | HTML-аналог | Описание |
|---|---|---|
| `Table` | `<table>` | Контейнер с `overflow-auto` |
| `TableHeader` | `<thead>` | Заголовок таблицы |
| `TableBody` | `<tbody>` | Тело таблицы |
| `TableFooter` | `<tfoot>` | Подвал таблицы |
| `TableRow` | `<tr>` | Строка с hover-эффектом |
| `TableHead` | `<th>` | Ячейка заголовка |
| `TableCell` | `<td>` | Ячейка данных |
| `TableCaption` | `<caption>` | Подпись таблицы |

Все компоненты используют `React.forwardRef` и `cn()` для объединения классов.

#### Связи с другими файлами
- `BaseTable` (victorine) — игровое табло использует `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableCell`

---

### 4.6.7 `src/shared/ui/dropdown-menu.tsx` — Выпадающее меню (Shadcn)

**Путь:** `src/shared/ui/dropdown-menu.tsx`
**Назначение:** Компоненты выпадающего меню на базе `@radix-ui/react-dropdown-menu`.

Экспортирует: `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuSeparator` и другие.

#### Связи с другими файлами
- Используется в `ModeToggle` (theme-toggle) для переключения тем

---

### 4.6.8 `src/shared/ui/dropdown-menu-advanced.tsx` — Расширенное меню

**Путь:** `src/shared/ui/dropdown-menu-advanced.tsx`
**Назначение:** Дополнительные компоненты: `DropdownMenuCheckboxItem`, `DropdownMenuRadioItem`, `DropdownMenuLabel`, `DropdownMenuSub*`.

В текущей версии не используется в UI, но импортирован как часть Shadcn/UI кита.

---

### 4.6.9 `src/shared/ui/progress.tsx` — Прогресс-бар (Shadcn)

**Путь:** `src/shared/ui/progress.tsx`
**Назначение:** Прогресс-бар на базе `@radix-ui/react-progress`.

```typescript
interface ProgressProps extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  value?: number;   // 0-100
}
```

Внутренний `<ProgressPrimitive.Indicator>` анимированно сдвигается через `transform: translateX(-(100 - value)%)`.

#### Связи с другими файлами
- Используется в `use-question-timer.ts` / `modal.tsx` для отображения таймера
- Используется в `FinalAnswering.tsx` для таймера финального раунда

---

### 4.6.10 `src/shared/ui/score-table.tsx` — Таблица очков

**Путь:** `src/shared/ui/score-table.tsx`
**Назначение:** Компонент таблицы результатов с аватарами и рейтингом.

#### Props

```typescript
interface ScoreTableProps {
  players: PlayerData[];
  title: string;
}
```

#### Логика

1. Сортирует игроков по `balance` (по убыванию)
2. Определяет победителя (первый в отсортированном списке)
3. Рендерит таблицу с колонками: номер, аватар+имя, баланс
4. Победитель получает emoji 🏆 рядом с именем

#### Связи с другими файлами
- Используется в `RoundResults` для показа результатов раунда
- Используется в `FinalWinner` для итоговой таблицы

---

---

# 5. СЛОЙ ENTITIES — БИЗНЕС-МОДЕЛИ

Слой `entities` содержит бизнес-логику игры: управление состоянием, систему персонажей, модал вопросов, аукцион, финальный раунд, игровое табло.

---

## 5.0 `src/entities/index.ts` — Barrel-экспорт слоя

```typescript
export * from './question-modal';
export * from './character';
export * from './game';
export * from './victorine';
export * from './final-round';
```

Реэкспортирует публичное API всех entity-модулей. Внешние слои (features, widgets, views) импортируют через `'@/entities'`.

---

## 5.1 МОДУЛЬ GAME — Управление состоянием игры

### 5.1.1 `src/entities/game/index.ts`

```typescript
export { initAppData, getAppData, setAppData, onAppDataChange } from './lib/game-storage';
export { loadGameData } from './lib/load-game-data';
```

---

### 5.1.2 `src/entities/game/lib/game-storage.ts` — Хранилище состояния игры

**Путь:** `src/entities/game/lib/game-storage.ts`
**Назначение:** CRUD-операции над `AppData` в localStorage + система событий для реактивности.

#### Внутренние механизмы

**Система событий:**
```typescript
const APPDATA_EVENT = 'appdata-change';
```
При каждом вызове `setAppData()` диспатчится `CustomEvent`. Компоненты подписываются через `onAppDataChange()` и обновляют своё состояние.

**Генерация случайных специальных ячеек:**
```typescript
function generateRandomCells(
  themesCount: number,
  questionsCount: number,
  count: number,
  exclude: SpecialCell[] = [],
): SpecialCell[]
```
- Приватная функция (не экспортируется)
- Генерирует `count` уникальных координат `{themeIndex, questionIndex}` на табло 6×5
- `exclude` — массив ячеек, которые нельзя использовать (чтобы «Коты» и «Аукционы» не попали на одну клетку)
- Цикл `while` до достижения нужного количества — теоретически может зависнуть при count > themesCount×questionsCount, но в практике count=2 при 30 ячейках

#### Экспортируемые функции

**`initAppData(): AppData | undefined`**

Инициализация состояния игры при первом запуске:

1. Проверяет localStorage — если есть кэш, возвращает его (восстановление сессии)
2. Если кэша нет, создаёт свежее состояние:
   - Генерирует 2 «Кота» + 2 «Аукциона» для раунда 1
   - Генерирует 2 «Кота» + 2 «Аукциона» для раунда 2 (независимо от R1)
   - Создаёт `AppData` с `round: 'menu'`, `state: 'noGame'`, пустыми `answeredQuestions`
   - Создаёт начальный `ActiveQuestion` с `status: 'waiting'`, `show: false`
3. Сохраняет оба объекта в localStorage

**`getAppData(key: AppDataKey): AppParams`**

Чтение одного поля из `AppData`:
```typescript
const round = getAppData('round') as RoundState;
const move = getAppData('move') as number;
```

**`setAppData(key: AppDataKey, value: AppParams): void`**

Обновление одного поля в `AppData`:
1. Читает текущий `AppData` из localStorage
2. Обновляет указанное поле
3. **Особая логика:** если `key === 'round'` и `value === 'round-2'`, то `answeredQuestions` сбрасывается в `[]` (начало нового раунда)
4. Сохраняет обновлённый `AppData` в localStorage
5. Диспатчит событие `'appdata-change'`

**`onAppDataChange(callback: () => void): () => void`**

Подписка на изменения AppData:
```typescript
useEffect(() => {
  return onAppDataChange(() => {
    setRound(getAppData('round') as RoundState);
  });
}, []);
```
Возвращает функцию отписки (паттерн cleanup для `useEffect`).

#### Связи с другими файлами

| Файл | Использование |
|---|---|
| `Home.tsx` | `initAppData()`, `getAppData('round')`, `onAppDataChange()` |
| `VictoryTable.tsx` | `onAppDataChange()` для обновления табло |
| `Player.tsx` | `getAppData('move')`, `onAppDataChange()` для подсветки хода |
| `RoundResults.tsx` | `setAppData('round', 'round-2')`, `setAppData('move', ...)` |
| `DevPanel.tsx` | `setAppData()` для ручного переключения раундов |
| `use-final-round.ts` | `setAppData('round', 'menu')` при завершении игры |
| `use-answer-submit.ts` | `setAppData('move', nextPlayerId)` после ответа |
| `question-storage.ts` | `markQuestionAnswered()` обновляет `answeredQuestions` |

---

### 5.1.3 `src/entities/game/lib/load-game-data.ts` — Загрузка пакета вопросов

**Путь:** `src/entities/game/lib/load-game-data.ts`
**Назначение:** Загрузка и кэширование пакета вопросов из `data.json`.

```typescript
export function loadGameData(mustUpdate: boolean = false): GameData {
  if (typeof window !== 'undefined') {
    const cached = getItem<GameData>(STORAGE_KEYS.gameData);
    if (cached && !mustUpdate) {
      return cached;
    }
    const gameData = data as unknown as GameData;
    setItem(STORAGE_KEYS.gameData, gameData);
    return gameData;
  }
  return data as unknown as GameData;
}
```

**Логика:**
1. На клиенте: проверяет localStorage. Если кэш есть и `mustUpdate=false`, возвращает кэш
2. Если кэша нет или `mustUpdate=true`: берёт `data` из JSON-импорта, кэширует в localStorage
3. На сервере (SSR): просто возвращает данные из JSON (без localStorage)

**Параметр `mustUpdate`:** Используется в `DevPanel` для принудительного обновления данных.

#### Связи с другими файлами

| Файл | Использование |
|---|---|
| `Home.tsx` | `loadGameData()` при инициализации |
| `VictoryTable.tsx` | `loadGameData()` для получения данных раунда |
| `DevPanel.tsx` | `loadGameData(true)` для принудительного обновления |
| `use-final-round.ts` | Через `getItem(STORAGE_KEYS.gameData)` напрямую |

---

## 5.2 МОДУЛЬ CHARACTER — Система пиксельных персонажей

### 5.2.1 `src/entities/character/index.ts`

```typescript
export { CHARACTER_BUILDERS, CHARACTER_COUNT } from './model/portraits';
export { buildHat } from './model/hats';
export { buildAccessory } from './model/accessories';
export { buildCharacterPixels } from './model/builder-pixels';
```

---

### 5.2.2 `src/entities/character/model/builder-pixels.ts` — Сборка персонажа

**Путь:** `src/entities/character/model/builder-pixels.ts`
**Назначение:** Центральная функция, собирающая пиксельное изображение из портрета + шляпы + аксессуара.

```typescript
export function buildCharacterPixels(config: CharacterConfig): Pixel[] {
  const builder = CHARACTER_BUILDERS[config.characterId];
  if (!builder) return [];
  return [
    ...builder(config.skinColor, config.shirtColor),  // Портрет
    ...buildHat(config.hat),                           // Шляпа
    ...buildAccessory(config.accessory),               // Аксессуар
  ];
}
```

**Логика:**
1. Получает builder-функцию портрета по `characterId` (0-7)
2. Вызывает builder с цветом кожи и одежды → массив пикселей портрета
3. Вызывает `buildHat()` → массив пикселей шляпы
4. Вызывает `buildAccessory()` → массив пикселей аксессуара
5. Объединяет все массивы через spread — **порядок важен**: более поздние пиксели рисуются поверх ранних

**Почему порядок важен:** SVG рендерит `<rect>` в порядке массива. Шляпа рисуется поверх волос портрета. Аксессуар (маска, очки) рисуется поверх шляпы и лица.

#### Связи с другими файлами
- Вызывается в `Player.tsx`, `PlayerCard.tsx`, `CharacterCarousel.tsx`, `CustomizerPanel.tsx`
- Вызывается во всех компонентах финального раунда
- Результат передаётся в `<PixelSVG pixels={...} />`

---

### 5.2.3 Портреты (`src/entities/character/model/portraits/`)

#### `portraits/index.ts` — Реестр портретов

```typescript
export const CHARACTER_BUILDERS = [
  hero, hipster, athlete, scientist, punk, princess, geek, mystic,
] as const;

export const CHARACTER_COUNT = CHARACTER_BUILDERS.length; // 8
```

Массив `CHARACTER_BUILDERS` индексируется `characterId` из `CharacterConfig`. Порядок определяет ID персонажей:
- 0 = hero, 1 = hipster, 2 = athlete, 3 = scientist
- 4 = punk, 5 = princess, 6 = geek, 7 = mystic

#### `portraits/constants.ts` — Общие константы

```typescript
export const W = '#FFFFFF';     // Белый (белки глаз)
export const PU = '#1A1A2E';    // Тёмно-синий (зрачки)
export const MO = '#C0392B';    // Красный (рот)
export const OL = '#2C2C3A';    // Тёмно-серый (брови)

export type Builder = (skin: string, shirt: string) => Pixel[];
```

Тип `Builder` — сигнатура функции-портрета: принимает цвет кожи и одежды, возвращает массив пикселей.

#### Общий паттерн всех 8 портретов

Каждый портрет — отдельный `.ts` файл, экспортирующий функцию типа `Builder`:

```typescript
export const [name]: Builder = (sk, sh) => {
  const sd = darken(sk, 0.1);    // Тень кожи
  const sl = lighten(sk, 0.06);  // Блик кожи
  const hd = darken(sh, 0.15);   // Тень одежды
  const p: Pixel[] = [];

  // 1. Волосы / головной убор персонажа
  p.push(...fill(...), ...fill(...));

  // 2. Лицо (основа кожи + тени + блики)
  p.push(...fill(x, y, w, h, sk));

  // 3. Уши
  p.push(...fill(..., sk));

  // 4. Глаза (белки → зрачки → блики)
  p.push(
    ...fill(..., W),      // Белки
    ...fill(..., PU),     // Зрачки
    ...fill(..., color),  // Цвет радужки (уникален для каждого)
  );

  // 5. Брови
  p.push(...bmp([...], x, y, OL));

  // 6. Нос (тень)
  p.push(...fill(..., sd));

  // 7. Рот
  p.push(...fill(..., MO));

  // 8. Шея
  p.push(...fill(..., sk));

  // 9. Одежда (туловище)
  p.push(...fill(..., sh), ...fill(..., hd));

  // 10. Детали одежды (уникальны для каждого)
  p.push(...bmp([...], x, y, color));

  return p;
};
```

#### Уникальные особенности каждого портрета

| Файл | Персонаж | Уникальные детали |
|---|---|---|
| `hero.ts` | Герой | Тёмно-коричневые волосы, коричневые глаза, V-вырез одежды |
| `hipster.ts` | Хипстер | Рыжая (#6B3A2A) пышная причёска + борода (bmp-узор), коричневые глаза |
| `athlete.ts` | Атлет | Бритая голова (darken(sk, 0.22)), красный рот с зубами, числовой принт на одежде |
| `scientist.ts` | Учёный | Коричневые волосы с проседью, очки (fill рамки), белый лабораторный халат с пуговицами и ручкой в кармане |
| `punk.ts` | Панк | Красный ирокез (#E74C3C), пирсинг (#C0C0C0 на ушах и носу), молния на одежде, заклёпки |
| `princess.ts` | Принцесса | Золотые (#DAA520) длинные волосы, голубые (#3498DB) глаза, розовые щёки (#FFB6C1), розовый рот, кружевной узор на платье |
| `geek.ts` | Гик | Фиолетовая (#4A4A6A) шапочка с антенной (#7B68EE), зелёные (#00FF00) глаза как монитор, binary-узор на одежде |
| `mystic.ts` | Мистик | Тёмно-фиолетовый (#1A0533) капюшон со звёздами, пурпурные (#9B59B6) глаза, третий глаз (#9B59B6), золотая (#FFD700) полоса и амулет на одежде |

---

### 5.2.4 Шляпы (`src/entities/character/model/hats/`)

#### `hats/index.ts` — Реестр шляп

```typescript
const builders: Record<HatType, () => Pixel[]> = {
  none, cap, beanie, crown, headphones, bandana, tophat,
};

export function buildHat(type: HatType): Pixel[] {
  return builders[type]();
}
```

Маппинг `HatType` → функция-builder. Каждая функция не принимает параметров (шляпы одинаковы для всех персонажей) и возвращает массив пикселей.

#### Описание каждой шляпы

| Файл | Тип | Описание | Цвета |
|---|---|---|---|
| `none.ts` | `'none'` | Без шляпы | Возвращает `[]` |
| `cap.ts` | `'cap'` | Кепка с козырьком | Красная (#E74C3C) с тёмным козырьком и белой кнопкой на макушке |
| `beanie.ts` | `'beanie'` | Вязаная шапка | Зелёная (#2ECC71) с белым помпоном и полосатым узором |
| `crown.ts` | `'crown'` | Корона | Золотая (#FFD700) с цветными драгоценностями (красный, синий, зелёный) |
| `headphones.ts` | `'headphones'` | Наушники | Тёмно-синие (#2C3E50) с красными (#E74C3C) чашками |
| `bandana.ts` | `'bandana'` | Бандана | Оранжевая (#E67E22) с полосатым узором и свисающим хвостом |
| `tophat.ts` | `'tophat'` | Цилиндр | Тёмно-синий (#1A1A2E) с красной лентой и золотой пряжкой |

---

### 5.2.5 Аксессуары (`src/entities/character/model/accessories/`)

#### `accessories/index.ts` — Реестр аксессуаров

```typescript
const builders: Record<AccessoryType, () => Pixel[]> = {
  none, glasses, sunglasses, earrings, scarf, mask, chain,
};

export function buildAccessory(type: AccessoryType): Pixel[] {
  return builders[type]();
}
```

Аналогичный маппинг для аксессуаров.

#### Описание каждого аксессуара

| Файл | Тип | Описание | Цвета |
|---|---|---|---|
| `none.ts` | `'none'` | Без аксессуара | Возвращает `[]` |
| `glasses.ts` | `'glasses'` | Очки | Тёмно-серые (#444) прямоугольные оправы с дужками |
| `sunglasses.ts` | `'sunglasses'` | Солнечные очки | Чёрные (#111) с тёмно-синими (#1A1A2E) линзами и синим бликом (#4A6FA5) |
| `earrings.ts` | `'earrings'` | Серьги | Золотые (#FFD700) подвески с красными (#E74C3C) камнями на обоих ушах |
| `scarf.ts` | `'scarf'` | Шарф | Синий (#3498DB) обёрнутый вокруг шеи с свисающим концом и бахромой (#5DADE2) |
| `mask.ts` | `'mask'` | Маска | Тёмно-синяя (#1A1A2E) полумаска с красной (#C0392B) полосой сверху и белыми глазами |
| `chain.ts` | `'chain'` | Цепь | Золотая (#FFD700) цепочка на шее с кулоном (#DAA520 + красный камень) |

---

## 5.3 МОДУЛЬ QUESTION-MODAL — Модальное окно вопроса

Это самый сложный модуль проекта. Он управляет всем процессом ответа на вопрос: от открытия до подсчёта баллов.

### 5.3.1 `src/entities/question-modal/index.ts`

```typescript
export { QuestionModal } from './ui/modal';
export {
  getActiveQuestion,
  setActiveQuestion,
  onQuestionChange,
  getQuestionData,
  getCatInPokeData,
  markQuestionAnswered,
  markCatUsed,
} from './lib/question-storage';
```

---

### 5.3.2 `src/entities/question-modal/lib/question-storage.ts` — Хранилище вопроса

**Путь:** `src/entities/question-modal/lib/question-storage.ts`
**Назначение:** CRUD для `ActiveQuestion` + вспомогательные функции доступа к данным вопроса.

#### Система событий

```typescript
const QUESTION_EVENT = 'question-change';
```

Аналогично `APPDATA_EVENT` — при каждом `setActiveQuestion()` диспатчится событие, на которое подписываются компоненты.

#### Экспортируемые функции

**`getActiveQuestion(): ActiveQuestion | null`** — Чтение из localStorage.

**`setActiveQuestion(q: ActiveQuestion): void`** — Запись + диспатч события.

**`onQuestionChange(callback): () => void`** — Подписка на изменения.

**`getQuestionData(themeIndex, questionIndex): Question | null`** — Получение данных вопроса по координатам. Загружает `GameData` из localStorage, находит вопрос по индексам, возвращает объект `Question` (текст, ответ, цена).

**`getCatInPokeData(catIndex): CatInPoke | null`** — Получение данных «Кота в мешке» по индексу.

**`markQuestionAnswered(themeIndex, questionIndex): void`** — Помечает вопрос как отвеченный:
1. Читает `AppData` из localStorage
2. Добавляет `{themeIndex, questionIndex}` в `answeredQuestions`
3. Сохраняет и диспатчит `appdata-change`

**`markCatUsed(catIndex): void`** — Помечает «Кота» как использованного:
1. Читает `AppData`
2. Добавляет `catIndex` в `usedCatsInPoke`
3. Сохраняет и диспатчит `appdata-change`

#### Связи с другими файлами

| Файл | Использование |
|---|---|
| `modal.tsx` | `getActiveQuestion()`, `setActiveQuestion()`, `onQuestionChange()` |
| `vicTable.tsx` | `setActiveQuestion()` при клике на ячейку |
| `Player.tsx` | `getActiveQuestion()`, `onQuestionChange()` для подсветки |
| `VictoryTable.tsx` | `onQuestionChange()` для обновления |
| `use-answer-submit.ts` | `markQuestionAnswered()`, `markCatUsed()` |

---

### 5.3.3 `src/entities/question-modal/lib/use-modal-state.ts` — Управление фазами модала

**Путь:** `src/entities/question-modal/lib/use-modal-state.ts`
**Назначение:** Хук, управляющий последовательностью экранов внутри модального окна.

#### Тип `ModalPhase`

```typescript
type ModalPhase =
  | 'catinpoke-select'  // «Кот»: выбор кому передать
  | 'catinpoke-bet'     // «Кот»: ставка получателя
  | 'auction-intro'     // Аукцион: торги
  | 'question';         // Обычный вопрос (или после спец-фазы)
```

#### Логика

```typescript
export function useModalState(questionType, show) {
  const [phase, setPhase] = useState<ModalPhase>('question');

  useEffect(() => {
    if (!show) { setPhase('question'); return; }
    if (questionType === 'catinpoke') setPhase('catinpoke-select');
    else if (questionType === 'auction') setPhase('auction-intro');
    else setPhase('question');
  }, [show, questionType]);

  return { phase, setPhase };
}
```

**Workflow:**
1. При открытии модала (`show=true`):
   - Обычный вопрос → сразу `'question'`
   - «Кот в мешке» → `'catinpoke-select'` → `'catinpoke-bet'` → `'question'`
   - Аукцион → `'auction-intro'` → `'question'`
2. При закрытии → сброс в `'question'`

---

### 5.3.4 `src/entities/question-modal/lib/use-keyboard-capture.ts` — Захват ответа клавишей

**Путь:** `src/entities/question-modal/lib/use-keyboard-capture.ts`
**Назначение:** Слушает нажатия клавиш игроков для «захвата» права ответа.

#### Параметры

```typescript
interface UseKeyboardCaptureOptions {
  players: PlayerData[];
  activeQuestion: ActiveQuestion | null;
  enabled: boolean;  // Активен только в фазе 'question' при status === 'waiting'
}
```

#### Логика

1. Слушает событие `keydown` на `window`
2. Проверяет, что нажатая клавиша — одна из `PLAYER_KEYS` (`'a'`, `'k'`, `' '`)
3. Находит игрока по клавише
4. Проверяет, что игрок не в `failedPlayers` (не ошибся ранее)
5. Обновляет `ActiveQuestion`: `activePlayer = playerId`, `status = 'active'`
6. Ставит таймер на паузу (`pausedAt = Date.now()`)

**Важно:** Если вопрос типа `'catinpoke'` или `'auction'`, клавишный захват отключён — в этих режимах игрок определяется иначе.

#### Связи с другими файлами
- Вызывается в `modal.tsx`
- Использует `setActiveQuestion()` из `question-storage.ts`
- Использует `PLAYER_KEYS` из `config/index.ts`

---

### 5.3.5 `src/entities/question-modal/lib/use-question-timer.ts` — Таймер вопроса

**Путь:** `src/entities/question-modal/lib/use-question-timer.ts`
**Назначение:** Реализует таймер обратного отсчёта для ответа на вопрос.

#### Параметры

```typescript
interface UseQuestionTimerOptions {
  timeStarted: number;    // Timestamp начала
  timeDuration: number;   // Длительность в секундах (30)
  pausedAt: number | null; // Timestamp паузы
  isActive: boolean;      // Активен ли таймер
  onTimeout: () => void;  // Callback при истечении
}
```

#### Внутренняя логика

**Анимация через `requestAnimationFrame`:**
```typescript
const tick = () => {
  const now = Date.now();
  const pauseOffset = pausedAt ? now - pausedAt : 0;
  const elapsed = now - timeStarted - pauseOffset;
  const total = timeDuration * 1000;

  if (elapsed >= total) {
    setProgress(100);
    onTimeoutRef.current();
    return;
  }

  setProgress((elapsed / total) * 100);
  rafRef.current = requestAnimationFrame(tick);
};
```

1. Использует `requestAnimationFrame` (60fps) для плавного обновления прогресса
2. Учитывает паузу: вычитает `pauseOffset` из elapsed
3. При достижении 100% вызывает `onTimeout()`
4. Cleanup: `cancelAnimationFrame` при размонтировании

#### Возвращаемые значения

```typescript
return {
  progress: number,     // 0-100 (для Progress-бара)
  secondsLeft: number,  // Оставшиеся секунды (отображаются в UI)
};
```

#### Связи с другими файлами
- Используется в `modal.tsx` для рендеринга таймера
- `onTimeout` вызывает штрафную логику (списание баллов у текущего игрока)

---

### 5.3.6 `src/entities/question-modal/lib/use-answer-submit.ts` — Обработка ответов

**Путь:** `src/entities/question-modal/lib/use-answer-submit.ts`
**Назначение:** Хук для проверки ответа и обновления баланса.

#### Логика проверки ответа

```typescript
const isCorrect = submitted.trim().toLowerCase() === correctAnswer.toLowerCase();
```

Проверка case-insensitive с trim.

#### Обработка правильного ответа

1. **Обычный вопрос:** `player.balance += question.value` (100-1000)
2. **«Кот в мешке»:** `player.balance += bet` (ставка получателя)
3. **Аукцион:** `player.balance += bet` (ставка победителя торгов)
4. Помечает вопрос как отвеченный (`markQuestionAnswered`)
5. Передаёт ход ответившему игроку (`setAppData('move', playerId)`)
6. Закрывает модал (`setActiveQuestion({...show: false})`)

#### Обработка неправильного ответа

1. **Обычный вопрос:** `player.balance -= question.value`
2. **«Кот»:** `player.balance -= bet`
3. **Аукцион:** `player.balance -= bet`
4. Добавляет игрока в `failedPlayers`
5. **Если все игроки ошиблись:** закрывает вопрос, помечает как отвеченный
6. **Если есть ещё игроки:** возобновляет таймер для следующего

#### Обработка таймаута

Когда таймер истекает без ответа — штраф текущему активному игроку (`balance -= value/bet`), вопрос закрывается.

#### Связи с другими файлами
- Вызывается из `answer-form.tsx`
- Использует `question-storage.ts` (`markQuestionAnswered`, `markCatUsed`)
- Обновляет `PlayerData` в localStorage
- Обновляет `AppData` через `setAppData`

---

### 5.3.7 Аукцион — Типы и утилиты

#### `src/entities/question-modal/lib/auction-types.ts`

```typescript
export interface AuctionState {
  biddingOrder: number[];       // ID игроков в порядке торгов (ротация от ходящего)
  currentBidderIdx: number;     // Индекс текущего торгующего
  currentBid: number;           // Текущая ставка
  currentWinner: number;        // ID победителя текущих торгов
  passedPlayers: number[];      // ID игроков, спасовавших
  biddingActive: boolean;       // Активны ли торги
  isVaBank: boolean;            // Сделал ли кто-то ва-банк
}

export interface UseAuctionOptions {
  players: PlayerData[];
  nominal: number;              // Номинал вопроса (стартовая цена)
  movePlayer: number;           // ID ходящего игрока (он начинает торги)
  onComplete: (winnerId: number, bet: number) => void;
}
```

#### `src/entities/question-modal/lib/auction-utils.ts`

**`createInitialAuctionState(players, nominal, movePlayer): AuctionState`**

Создаёт начальное состояние аукциона:
1. Определяет порядок торгов: начинает с `movePlayer`, далее по кругу
2. Стартовая ставка = `nominal` (цена вопроса)
3. Стартовый победитель = `movePlayer`

**`findNextBidder(state, currentIdx): number | null`**

Находит следующего игрока, который ещё не спасовал:
1. Перебирает `biddingOrder` по кругу от `currentIdx + 1`
2. Пропускает `passedPlayers`
3. Пропускает игроков с балансом ≤ текущей ставки (не могут повысить)
4. Если `isVaBank` — пропускает игроков с балансом ≤ текущей ставки
5. Возвращает `null`, если подходящих нет

---

### 5.3.8 `src/entities/question-modal/lib/use-auction.ts` — Автомат аукциона

**Путь:** `src/entities/question-modal/lib/use-auction.ts`
**Назначение:** Хук, реализующий полный автомат состояний аукциона.

#### Инициализация

```typescript
const [auction, setAuction] = useState<AuctionState>(() => {
  const saved = getItem<AuctionState>(STORAGE_KEYS.auction);
  return saved ?? createInitialAuctionState(players, nominal, movePlayer);
});
```

Восстанавливает состояние из localStorage (если аукцион был прерван) или создаёт новое.

#### Действия

**`placeBid(amount: number)`** — Повышение ставки:
1. Проверяет: торги активны, ставка больше текущей, ≤ баланса игрока
2. Обновляет `currentBid`, `currentWinner`
3. Ищет следующего торгующего через `findNextBidder()`
4. Если следующего нет → завершает аукцион
5. Иначе → переход к следующему

**`placeVaBank()`** — Ва-банк (ставка = весь баланс):
1. Проверяет: баланс > текущей ставки (или ваш баланс > если уже был ва-банк)
2. Устанавливает `isVaBank: true`
3. Ищет следующего (теперь другие должны иметь баланс > ва-банка)
4. Если никто не может перебить → завершает

**`pass()`** — Пас (отказ от торгов):
1. Добавляет игрока в `passedPlayers`
2. Если остался 1 участник → завершает аукцион
3. Иначе → следующий

**`acceptNoBid()`** — Принять без торгов (когда никто не хочет повышать).

**`finishAuction(state)`** — Завершение:
1. Удаляет данные аукциона из localStorage
2. Вызывает `onComplete(currentWinner, currentBid)`

#### Связи с другими файлами
- Вызывается в `auction-screen.tsx`
- `onComplete` → запускает фазу `'question'` с установленным `bet` и `activePlayer`

---

### 5.3.9 UI-компоненты модала

#### `src/entities/question-modal/ui/modal.tsx` — Главный оркестратор

**Путь:** `src/entities/question-modal/ui/modal.tsx`
**Назначение:** Центральный компонент, объединяющий все подсистемы вопроса.

**Логика:**
1. Подписывается на `onQuestionChange()` — обновляет `activeQuestion`
2. Загружает `players` и `gameData` из localStorage
3. Инициализирует хуки:
   - `useModalState()` — фазы (catinpoke/auction/question)
   - `useQuestionTimer()` — таймер
   - `useKeyboardCapture()` — захват клавишей
   - `useAnswerSubmit()` — обработка ответов
4. Рендерит по фазе:
   - `'catinpoke-select'` / `'catinpoke-bet'` → `<CatInPokeScreen />`
   - `'auction-intro'` → `<AuctionScreen />`
   - `'question'` → `<QuestionDisplay />` + `<AnswerForm />` + Progress bar
5. Оборачивает в `<ModalBackdrop />`

#### `src/entities/question-modal/ui/modal-backdrop.tsx` — Фон модала

Полноэкранный затемнённый фон с центрированным контентом и анимацией появления.

#### `src/entities/question-modal/ui/question-display.tsx` — Отображение вопроса

Показывает: название темы, текст вопроса, стоимость. Для «Кота» — тему «Кота» вместо табло-темы.

#### `src/entities/question-modal/ui/answer-form.tsx` — Форма ответа

Текстовое поле + кнопка «Ответить». Появляется только когда `activePlayer !== null` (кто-то нажал клавишу). При submit вызывает `handleSubmit(answer)`.

#### `src/entities/question-modal/ui/catinpoke-screen.tsx` — Экран «Кота в мешке»

Два экрана:
1. **Выбор получателя:** Показывает карточки игроков, ходящий игрок выбирает кому передать «Кота»
2. **Ставка получателя:** Получатель делает ставку (1 — его баланс), затем переход к вопросу

#### `src/entities/question-modal/ui/auction-screen.tsx` — Экран аукциона

Объединяет `AuctionPlayerCards` + `AuctionBiddingPanel`. Использует хук `useAuction()`.

#### `src/entities/question-modal/ui/auction-player-cards.tsx` — Карточки игроков аукциона

Показывает все игроков с их балансом, статусом (торгуется/спасовал/ожидает) и подсветкой текущего.

#### `src/entities/question-modal/ui/auction-bidding-panel.tsx` — Панель торгов

Кнопки: ввод суммы + «Повысить», «Ва-банк», «Пас». Отображает текущую ставку и имя лидера.

---

## 5.4 МОДУЛЬ FINAL-ROUND — Финальный раунд (entities)

### 5.4.1 `src/entities/final-round/index.ts`

```typescript
export { getFinalData, setFinalData, onFinalChange, initFinalRound } from './lib/final-storage';
export { useFinalRound } from './lib/use-final-round';
export { useFinalTimer } from './lib/use-final-timer';
```

---

### 5.4.2 `src/entities/final-round/lib/final-storage.ts` — Хранилище финала

**Путь:** `src/entities/final-round/lib/final-storage.ts`
**Назначение:** CRUD для `FinalRoundData` + система событий.

```typescript
const FINAL_EVENT = 'final-change';
```

**`initFinalRound(): FinalRoundData`**

Инициализирует финальный раунд:
1. Загружает игроков из localStorage
2. Фильтрует: `eligiblePlayers` = игроки с `balance > 0`
3. Создаёт начальное состояние:
   ```typescript
   {
     phase: 'eligibility',
     eligiblePlayers: [...],
     bets: {},
     answers: {},
     currentPlayerIdx: 0,
     revealIdx: 0,
     timeStarted: 0,
   }
   ```

---

### 5.4.3 `src/entities/final-round/lib/use-final-round.ts` — Автомат финала

**Путь:** `src/entities/final-round/lib/use-final-round.ts`
**Назначение:** Полный автомат состояний финального раунда.

#### Действия (useCallback)

| Функция | Переход | Описание |
|---|---|---|
| `initialize()` | → `'eligibility'` | Создаёт `FinalRoundData` |
| `startFinal()` | `'eligibility'` → `'theme'` | Показать тему |
| `startBetting()` | `'theme'` → `'betting'` | Начать ставки |
| `placeBet(id, bet)` | Внутри `'betting'` | Записать ставку, перейти к следующему игроку. После последнего → `'readiness'` |
| `confirmReady()` | `'readiness'` → `'answering'` | Запустить таймер (`timeStarted = Date.now()`) |
| `submitAnswer(id, answer)` | Внутри `'answering'` | Записать ответ. Если не последний → `'readiness'` (для след. игрока). Если последний → `'reveal'` |
| `revealNext()` | Внутри `'reveal'` | Раскрыть ответ: проверить правильность, обновить баланс. После всех → `'winner'` |
| `finishGame()` | `'winner'` → menu | Удалить `FinalRoundData`, `setAppData('round', 'menu')` |

#### Логика `revealNext()` (самая сложная)

```typescript
const revealNext = useCallback(() => {
  const d = getFinalData();
  if (d.revealIdx >= d.eligiblePlayers.length) {
    setFinalData({ ...d, phase: 'winner' });
    return;
  }

  const playerId = d.eligiblePlayers[d.revealIdx];
  const answer = d.answers[playerId] ?? '';
  const bet = d.bets[playerId] ?? 0;
  const correctAnswer = gameData.finalRound.answer;
  const isCorrect = answer.trim().toLowerCase() === correctAnswer.toLowerCase();

  const player = players.find(p => p.id === playerId);
  player.balance += isCorrect ? bet : -bet;
  setItem(STORAGE_KEYS.players, players);

  setFinalData({ ...d, revealIdx: d.revealIdx + 1 });
}, []);
```

1. Берёт следующего игрока по `revealIdx`
2. Сравнивает ответ с правильным (case-insensitive)
3. Обновляет баланс: +bet за правильный, -bet за неправильный
4. Инкрементирует `revealIdx`
5. После всех → фаза `'winner'`

---

### 5.4.4 `src/entities/final-round/lib/use-final-timer.ts` — Таймер финала

**Путь:** `src/entities/final-round/lib/use-final-timer.ts`
**Назначение:** 60-секундный таймер для фазы answering.

```typescript
const FINAL_TIMER_DURATION = 60_000; // 60 секунд

export function useFinalTimer(timeStarted: number, isActive: boolean, onTimeout: () => void) {
  // ... requestAnimationFrame-based timer (аналогично use-question-timer.ts)
  return { progress, secondsLeft };
}
```

Отличие от `useQuestionTimer`: без паузы, фиксированная длительность 60 сек.

---

## 5.5 МОДУЛЬ VICTORINE — Игровое табло и игроки

### 5.5.1 `src/entities/victorine/index.ts`

```typescript
export { Player } from './ui/player';
export { BaseTable } from './ui/vicTable';
export { showKey } from './lib/showKey';
export { createDefaultPlayers } from './lib/create-default-players';
```

---

### 5.5.2 `src/entities/victorine/lib/create-default-players.ts` — Создание игроков

**Путь:** `src/entities/victorine/lib/create-default-players.ts`
**Назначение:** Генерирует массив игроков (по умолчанию 3) с настройками по умолчанию. Поддерживает от 2 до 5 игроков.

```typescript
export function createDefaultPlayers(): PlayerData[] {
  return [
    {
      id: 0, name: '', balance: 0,
      config: { ...DEFAULT_CHARACTER_CONFIG, characterId: 0, shirtColor: SHIRT_COLORS[0].hex },
      locked: false, key: PLAYER_KEYS[0],  // 'a'
    },
    {
      id: 1, name: '', balance: 0,
      config: { ...DEFAULT_CHARACTER_CONFIG, characterId: 2, shirtColor: SHIRT_COLORS[1].hex },
      locked: false, key: PLAYER_KEYS[1],  // 'k'
    },
    {
      id: 2, name: '', balance: 0,
      config: { ...DEFAULT_CHARACTER_CONFIG, characterId: 5, shirtColor: SHIRT_COLORS[4].hex },
      locked: false, key: PLAYER_KEYS[2],  // ' '
    },
  ];
}
```

**Дизайн-решения:**
- Каждый игрок стартует с уникальным персонажем (hero=0, athlete=2, princess=5)
- Каждый с уникальным цветом одежды (Red, Blue, Purple)
- Имена пустые — игроки должны ввести свои
- `locked: false` — игроки ещё не подтверждены
- `balance: 0` — стартовый счёт

#### Связи с другими файлами
- Вызывается в `PlayerSetup` при первом рендере (если нет сохранённых игроков)

---

### 5.5.3 `src/entities/victorine/lib/showKey.ts` — Отображение клавиши

```typescript
export function showKey(player: PlayerData): string {
  const key = player.key;
  if (key == ' ') return 'Пробел';
  return key;
}
```

Преобразует пробел в читаемый текст «Пробел». Для `'a'` и `'k'` возвращает как есть.

---

### 5.5.4 `src/entities/victorine/ui/player.tsx` — Компонент игрока на табло

**Путь:** `src/entities/victorine/ui/player.tsx`
**Назначение:** Карточка игрока под игровым табло (аватар + имя + клавиша + счёт).

#### Реактивность

```typescript
const [move, setMove] = useState(() => getAppData('move') as number);
const [activeQuestion, setActiveQuestion] = useState(getActiveQuestion());

useEffect(() => {
  const unsubQuestion = onQuestionChange(() => setActiveQuestion(getActiveQuestion()));
  const unsubAppData = onAppDataChange(() => setMove(getAppData('move') as number));
  return () => { unsubQuestion(); unsubAppData(); };
}, []);
```

Подписывается на ОБА события — и при изменении хода, и при изменении вопроса. Это нужно для корректной подсветки.

#### Логика подсветки (border)

```typescript
const hasBorder = activeQuestion?.show
  ? activeQuestion.activePlayer === player.id  // Если модал открыт — подсвечиваем отвечающего
  : move === player.id;                         // Иначе — подсвечиваем ходящего
```

Двойная логика:
- **Модал закрыт:** подсвечен тот, чей ход (выбирает вопрос на табло)
- **Модал открыт:** подсвечен тот, кто нажал клавишу (отвечает)

---

### 5.5.5 `src/entities/victorine/ui/vicTable.tsx` — Игровое табло

**Путь:** `src/entities/victorine/ui/vicTable.tsx`
**Назначение:** HTML-таблица с темами и вопросами. Основной игровой экран.

#### Props

```typescript
interface TableDemoProps {
  round: Round;
  answeredQuestions: { themeIndex: number; questionIndex: number }[];
  catinpoke: SpecialCell[];
  auction: SpecialCell[];
  catinpokeOffset: number;  // 0 для R1, 2 для R2 (индексация в catsInPoke[])
}
```

#### Логика определения типа вопроса

```typescript
const getQuestionType = (ti, qi) => {
  if (catinpoke.some(c => c.themeIndex === ti && c.questionIndex === qi)) return 'catinpoke';
  if (auction.some(c => c.themeIndex === ti && c.questionIndex === qi)) return 'auction';
  return 'question';
};
```

Сравнивает координаты ячейки со списком специальных ячеек.

#### Dev-mode подсветка

```typescript
const getDevHighlight = (ti, qi) => {
  if (!devMode || isAnswered(ti, qi)) return '';
  const type = getQuestionType(ti, qi);
  if (type === 'catinpoke') return 'ring-2 ring-orange-500';  // Оранжевая рамка
  if (type === 'auction') return 'ring-2 ring-yellow-500';    // Жёлтая рамка
  return '';
};
```

В dev-mode (F2) «Коты» и «Аукционы» подсвечиваются цветными рамками.

#### Обработка клика

```typescript
const handleClick = (themeIndex, questionIndex) => {
  if (isAnswered(themeIndex, questionIndex)) return;  // Нельзя переоткрыть
  const questionType = getQuestionType(themeIndex, questionIndex);

  // Для «Кота» — вычисляем глобальный индекс
  let catInPokeIndex;
  if (questionType === 'catinpoke') {
    const localIdx = catinpoke.findIndex(c => ...);
    if (localIdx !== -1) catInPokeIndex = catinpokeOffset + localIdx;
  }

  setActiveQuestion({
    themeIndex, questionIndex,
    status: 'waiting',
    activePlayer: null,
    failedPlayers: [],
    timeStarted: Date.now(),
    questionType,
    timeDuration: 30,
    show: true,
    pausedAt: null,
    catInPokeIndex,
  });
};
```

1. Проверяет, не отвечен ли уже вопрос
2. Определяет тип (обычный/кот/аукцион)
3. Для «Кота» — вычисляет глобальный индекс в `catsInPoke[]`
4. Создаёт `ActiveQuestion` и сохраняет → автоматически откроется модал

#### Рендеринг

HTML-таблица: строки = темы, столбцы = вопросы. Отвеченные ячейки показывают `\u00A0` (неразрывный пробел) вместо цены и выглядят бледными.

---

# 6. СЛОЙ FEATURES — ПОЛЬЗОВАТЕЛЬСКИЕ ФИЧИ

Слой `features` содержит самостоятельные пользовательские фичи: кастомизация персонажей, dev-mode панель, переключение темы.

---

## 6.0 `src/features/index.ts` — Barrel-экспорт

```typescript
export * from './theme-toggle';
export * from './character-customizer';
export * from './dev-mode';
```

---

## 6.1 ФИЧА CHARACTER-CUSTOMIZER — Кастомизация персонажей

### 6.1.1 `src/features/character-customizer/index.ts`

```typescript
export { HAT_OPTIONS, ACCESSORY_OPTIONS } from './lib/options';
export { PlayerCard } from './ui/player-card';
```

---

### 6.1.2 `src/features/character-customizer/lib/options.ts` — Опции кастомизации

**Путь:** `src/features/character-customizer/lib/options.ts`
**Назначение:** Массивы опций для UI выбора шляп и аксессуаров с русскими названиями.

```typescript
export const HAT_OPTIONS: { value: HatType; label: string }[] = [
  { value: 'none', label: 'Нет' },
  { value: 'cap', label: 'Кепка' },
  { value: 'beanie', label: 'Шапка' },
  { value: 'crown', label: 'Корона' },
  { value: 'headphones', label: 'Наушники' },
  { value: 'bandana', label: 'Бандана' },
  { value: 'tophat', label: 'Цилиндр' },
];

export const ACCESSORY_OPTIONS: { value: AccessoryType; label: string }[] = [
  { value: 'none', label: 'Нет' },
  { value: 'glasses', label: 'Очки' },
  { value: 'sunglasses', label: 'Солнечные' },
  { value: 'earrings', label: 'Серьги' },
  { value: 'scarf', label: 'Шарф' },
  { value: 'mask', label: 'Маска' },
  { value: 'chain', label: 'Цепь' },
];
```

---

### 6.1.3 `src/features/character-customizer/ui/player-card.tsx` — Карточка игрока

**Путь:** `src/features/character-customizer/ui/player-card.tsx`
**Назначение:** Основной компонент карточки игрока на экране настройки. Объединяет карусель персонажа, ввод имени, кастомизатор и кнопки действий.

#### Props

```typescript
interface PlayerCardProps {
  player: PlayerData;
  onUpdate: (updated: PlayerData) => void;
  onConfirm: () => void;
  onReset: () => void;
}
```

#### Состояния

```typescript
const [showCustomizer, setShowCustomizer] = useState(false);
const [animDir, setAnimDir] = useState<'left' | 'right'>('right');
```

- `showCustomizer` — переключение между каруселью и панелью кастомизации
- `animDir` — направление анимации при смене персонажа (для slide-in/slide-out)

#### Логика

1. **Режим просмотра (locked=true):** Показывает аватар + имя + LockedBadge. Нет интерактивных элементов
2. **Режим редактирования (locked=false):**
   - **Без кастомизатора:** CharacterCarousel + input имени + кнопки «Кастомизация» / «Подтвердить»
   - **С кастомизатором:** CustomizerPanel

#### Обработчики

- `handleCharChange(direction)` — смена персонажа в карусели (index ±1 по модулю CHARACTER_COUNT)
- `handleNameChange` — обновление имени с валидацией
- `handleConfigChange(partial)` — обновление конфигурации (цвет, шляпа, аксессуар)

#### Связи с другими файлами
- Используется в `PlayerSetup` (widgets) — по одному на каждого игрока
- Внутри использует `CharacterCarousel`, `CustomizerPanel`, `PlayerCardActions`, `LockedBadge`
- Вызывает `buildCharacterPixels()` из entities/character

---

### 6.1.4 `src/features/character-customizer/ui/character-carousel.tsx` — Карусель персонажей

**Путь:** `src/features/character-customizer/ui/character-carousel.tsx`
**Назначение:** Компонент навигации между 8 персонажами с анимацией перехода.

#### Props

```typescript
interface CharacterCarouselProps {
  config: CharacterConfig;
  locked: boolean;
  animDir: 'left' | 'right';
  onPrev: () => void;
  onNext: () => void;
}
```

#### Логика анимации

```typescript
const animClass = animDir === 'right'
  ? 'animate-slide-right'
  : 'animate-slide-left';
```

При смене `characterId` PixelSVG получает CSS-класс анимации. Анимации `slide-right` и `slide-left` определены в `globals.css`:
```css
@keyframes slide-right { from { transform: translateX(100%); opacity: 0; } to { ... } }
@keyframes slide-left { from { transform: translateX(-100%); opacity: 0; } to { ... } }
```

#### Рендеринг

- Стрелки `<` и `>` по бокам (скрыты когда `locked=true`)
- PixelSVG в центре с анимацией
- Точки-индикаторы внизу (8 точек, активная выделена)

---

### 6.1.5 `src/features/character-customizer/ui/customizer-panel.tsx` — Панель кастомизации

**Путь:** `src/features/character-customizer/ui/customizer-panel.tsx`
**Назначение:** Панель выбора цвета кожи, одежды, шляпы и аксессуара.

#### Props

```typescript
interface CustomizerPanelProps {
  config: CharacterConfig;
  onChange: (partial: Partial<CharacterConfig>) => void;
  onBack: () => void;
}
```

#### Секции

1. **Превью** — PixelSVG с текущей конфигурацией (компактный, плавает слева)
2. **Цвет кожи** — `Section` с 8 `ColorSwatch` (из `SKIN_COLORS`)
3. **Цвет одежды** — `Section` с 10 `ColorSwatch` (из `SHIRT_COLORS`)
4. **Шляпа** — `Section` с 7 `OptBtn` (из `HAT_OPTIONS`)
5. **Аксессуар** — `Section` с 7 `OptBtn` (из `ACCESSORY_OPTIONS`)
6. **Кнопка «Назад»** — возврат к карусели

---

### 6.1.6 Вспомогательные UI-компоненты

#### `color-swatch.tsx` — Кнопка выбора цвета

```typescript
interface ColorSwatchProps {
  color: string;
  isActive: boolean;
  onClick: () => void;
}
```

Круглая кнопка с заливкой `background-color: color`. При `isActive` — выделена кольцом (`ring-2 ring-primary`).

#### `section.tsx` — Секция кастомизатора

```typescript
interface SectionProps {
  label: string;
  children: React.ReactNode;
}
```

Обёртка с заголовком и `flex-wrap` контейнером для дочерних элементов.

#### `opt-btn.tsx` — Кнопка опции

```typescript
interface OptBtnProps {
  label: string;
  isActive: boolean;
  onClick: () => void;
}
```

Текстовая кнопка для выбора шляпы/аксессуара. При `isActive` — `bg-primary text-primary-foreground`.

#### `locked-badge.tsx` — Бейдж подтверждения

Зелёная галочка с анимацией `check-pop` при появлении. Показывается поверх аватара когда `locked=true`.

#### `player-card-actions.tsx` — Кнопки действий

```typescript
interface PlayerCardActionsProps {
  isValid: boolean;        // Имя валидно?
  locked: boolean;
  onConfirm: () => void;
  onReset: () => void;
  playerKey: string;       // Клавиша для отображения
}
```

Если `locked=false`:
- Кнопка «Подтвердить» (disabled если имя невалидно)
- Показывает клавишу игрока

Если `locked=true`:
- Кнопка «Изменить» для сброса

---

## 6.2 ФИЧА DEV-MODE — Режим разработчика

### 6.2.1 `src/features/dev-mode/index.ts`

```typescript
export { useDevMode } from './lib/use-dev-mode';
export { DevPanel } from './ui/DevPanel';
```

---

### 6.2.2 `src/features/dev-mode/lib/use-dev-mode.ts` — Хук активации dev-mode

**Путь:** `src/features/dev-mode/lib/use-dev-mode.ts`
**Назначение:** Управляет активацией dev-mode по клавише F2.

#### Логика

```typescript
export function useDevMode() {
  const [isOpen, setIsOpen] = useState(() => getItem<boolean>('dev-mode') ?? false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'F2') {
        e.preventDefault();
        setIsOpen(prev => {
          const next = !prev;
          setItem('dev-mode', next);
          return next;
        });
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return { isOpen, toggle: () => setIsOpen(prev => !prev) };
}
```

1. Инициализирует из localStorage (сохраняется между сессиями)
2. Слушает F2 — переключает состояние
3. При каждом переключении сохраняет в localStorage

---

### 6.2.3 `src/features/dev-mode/lib/use-dev-panel.ts` — Хук панели dev-mode

**Путь:** `src/features/dev-mode/lib/use-dev-panel.ts`
**Назначение:** Управление состоянием и перетаскиванием dev-панели.

#### Функциональность

1. **Перетаскивание (drag):**
   - `position: { x, y }` — позиция панели
   - `isDragging` — флаг перетаскивания
   - `dragOffset` — смещение курсора от края панели
   - Обработчики: `onMouseDown`, `onMouseMove`, `onMouseUp`

2. **Редактирование балансов:**
   - `editedBalances: Record<number, string>` — строковые значения из инпутов
   - `handleBalanceChange(playerId, value)` — обновляет баланс в localStorage

3. **Переключение раундов:**
   - `handleRoundChange(round)` — `setAppData('round', round)`

4. **Показ ответов:**
   - `showAnswers: boolean` — переключатель видимости правильных ответов в панели

---

### 6.2.4 `src/features/dev-mode/ui/DevPanel.tsx` — UI dev-панели

**Путь:** `src/features/dev-mode/ui/DevPanel.tsx`
**Назначение:** Перетаскиваемая панель разработчика.

#### Props

```typescript
interface DevPanelProps {
  onClose: () => void;
}
```

#### Секции панели

1. **Заголовок** — «Dev Panel» + кнопка ✕. Draggable (перемещение мышью)
2. **Специальные ячейки** — Показывает координаты «Котов» и «Аукционов» для текущего раунда
3. **Правильные ответы** — Toggle «Показать ответы» с текстами ответов для всех вопросов
4. **Балансы игроков** — Инпуты для ручного изменения баланса каждого игрока
5. **Раунды** — Кнопки «Меню», «Раунд 1», «Раунд 2», «Финал» для переключения

#### Связи с другими файлами
- Рендерится в `Home.tsx` когда `devOpen === true`
- Использует `loadGameData()`, `getItem()`, `setItem()`, `setAppData()`
- Показывает данные из `AppData` (catinpoke, auction)

---

## 6.3 ФИЧА THEME-TOGGLE — Переключение темы

### 6.3.1 `src/features/theme-toggle/index.ts`

```typescript
export { ModeToggle } from './ui/mode-toggle';
```

---

### 6.3.2 `src/features/theme-toggle/ui/mode-toggle.tsx` — Переключатель темы

**Путь:** `src/features/theme-toggle/ui/mode-toggle.tsx`
**Назначение:** Кнопка с выпадающим меню для выбора цветовой темы.

```typescript
'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/shared';

export function ModeToggle() {
  const { setTheme } = useTheme();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 dark:rotate-[-90deg] dark:scale-0" />
          <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 dark:rotate-0 dark:scale-100" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => setTheme('light')}>Light</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('dark')}>Dark</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('system')}>System</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

**Логика анимации иконок:**
- Светлая тема: Солнце видимо (`scale-100`), Луна скрыта (`scale-0 rotate-90`)
- Тёмная тема: Луна видима (`dark:scale-100`), Солнце скрыта (`dark:scale-0 dark:rotate-[-90deg]`)
- Переход анимирован через CSS transition

#### Связи с другими файлами
- Рендерится в `Header` (widgets/header)
- Использует `useTheme()` из `next-themes` (провайдер в `layout.tsx`)
- Темы определены CSS-переменными в `globals.css`

---

# 7. СЛОЙ WIDGETS — СОСТАВНЫЕ БЛОКИ UI

Виджеты объединяют features и entities в самостоятельные блоки интерфейса.

---

## 7.0 `src/widgets/index.ts` — Barrel-экспорт

```typescript
export { PlayerSetup } from './player-setup';
export { VictoryTable } from './Victory-table';
export { RoundResults } from './round-results';
export { FinalRound } from './final-round';
```

---

## 7.1 ВИДЖЕТ PLAYER-SETUP — Настройка игроков

### 7.1.1 `src/widgets/player-setup/index.ts`

```typescript
export { PlayerSetup } from './ui/player-setup';
```

### 7.1.2 `src/widgets/player-setup/ui/player-setup.tsx`

**Путь:** `src/widgets/player-setup/ui/player-setup.tsx`
**Назначение:** Экран настройки 2–5 игроков перед началом игры. Поддерживает добавление и удаление игроков кнопками «+» / «−».

#### Логика инициализации

```typescript
const [players, setPlayers] = useState<PlayerData[]>(() => {
  const saved = getItem<PlayerData[]>(STORAGE_KEYS.players);
  return saved ?? createDefaultPlayers();
});
```

Восстанавливает игроков из localStorage или создаёт дефолтных.

#### Обработчики

- `handleUpdate(index, player)` — обновляет игрока по индексу, сохраняет в localStorage
- `handleConfirm(index)` — устанавливает `locked: true` для игрока
- `handleReset(index)` — `locked: false`, сбрасывает имя

#### Кнопка «Все игроки готовы»

```typescript
const allReady = players.every(p => p.locked);

const handleStart = () => {
  setAppData('round', 'round-1');
  setAppData('state', 'Game');
};
```

Условие: все игроки `locked`. При нажатии → переход к `'round-1'`.

#### Рендеринг

3 `PlayerCard` в grid-колонках. Внизу — анимированная кнопка «ВСЕ ИГРОКИ ГОТОВЫ» (с `animate-bounce-in` при `allReady`).

---

## 7.2 ВИДЖЕТ VICTORY-TABLE — Игровое табло

### 7.2.1 `src/widgets/Victory-table/index.ts`

```typescript
export { VictoryTable } from './ui/VictoryTable';
```

### 7.2.2 `src/widgets/Victory-table/ui/VictoryTable.tsx`

**Путь:** `src/widgets/Victory-table/ui/VictoryTable.tsx`
**Назначение:** Объединяет игровое табло (`BaseTable`) и карточки игроков. Детектирует завершение раунда.

#### Логика получения специальных ячеек

```typescript
function getRoundSpecials(all: SpecialCell[], round: AppData['round']): SpecialCell[] {
  if (round === 'round-1') return all.slice(0, 2);   // Первые 2
  if (round === 'round-2') return all.slice(2, 4);    // Последние 2
  return [];
}
```

Массив из 4 ячеек делится пополам: [0-1] для раунда 1, [2-3] для раунда 2.

#### Детекция завершения раунда

```typescript
const totalQuestions =
  data.rounds[roundIndex].themes.length *
  data.rounds[roundIndex].themes[0].questions.length;
const isRoundComplete = appData.answeredQuestions.length >= totalQuestions;
```

Когда все 30 вопросов отвечены → рендерится `<RoundResults />` вместо табло.

#### Реактивность

```typescript
useEffect(() => {
  const refresh = () => {
    setPlayers(getItem<PlayerData[]>(STORAGE_KEYS.players));
    setAppData(getItem<AppData>(STORAGE_KEYS.appData));
  };
  const unsubQuestion = onQuestionChange(refresh);
  const unsubApp = onAppDataChange(refresh);
  return () => { unsubQuestion(); unsubApp(); };
}, []);
```

Подписывается на ОБА события для полного обновления при любых изменениях.

---

## 7.3 ВИДЖЕТ ROUND-RESULTS — Результаты раунда

### 7.3.1 `src/widgets/round-results/index.ts`

```typescript
export { RoundResults } from './ui/RoundResults';
```

### 7.3.2 `src/widgets/round-results/ui/RoundResults.tsx`

**Путь:** `src/widgets/round-results/ui/RoundResults.tsx`
**Назначение:** Экран итогов раунда с таблицей очков и кнопкой перехода к следующему.

#### Props

```typescript
interface RoundResultsProps {
  players: PlayerData[];
  roundNumber: number;  // 1 или 2
}
```

#### Логика перехода к следующему раунду

```typescript
const handleNextRound = () => {
  // Определяем стартового игрока для следующего раунда
  // (игрок с наименьшим балансом начинает)
  const sorted = [...players].sort((a, b) => a.balance - b.balance);
  const startPlayer = sorted[0].id;

  if (roundNumber === 1) {
    setAppData('round', 'round-2');
    setAppData('move', startPlayer);
  } else {
    setAppData('round', 'final');
  }
};
```

**Правило «Своей Игры»:** Во 2 раунде первым ходит игрок с наименьшим счётом.

#### Рендеринг

- `<ScoreTable>` с результатами
- Текст: «Раунд N завершён!»
- Кнопка: «Следующий раунд» (R1→R2) или «Финальный раунд» (R2→финал)

---

## 7.4 ВИДЖЕТ FINAL-ROUND — Финальный раунд (widgets)

### 7.4.1 `src/widgets/final-round/index.ts`

```typescript
export { FinalRound } from './ui/FinalRound';
```

### 7.4.2 `src/widgets/final-round/ui/FinalRound.tsx` — Оркестратор финала

**Путь:** `src/widgets/final-round/ui/FinalRound.tsx`
**Назначение:** Рендерит один из 7 компонентов в зависимости от фазы финала.

```typescript
export function FinalRound() {
  const { data, initialize, startFinal, startBetting, placeBet,
    confirmReady, submitAnswer, revealNext, finishGame } = useFinalRound();

  useEffect(() => {
    if (!data) initialize();
  }, [data, initialize]);

  if (!data) return null;

  switch (data.phase) {
    case 'eligibility': return <FinalEligibility ... />;
    case 'theme':       return <FinalTheme ... />;
    case 'betting':     return <FinalBetting ... />;
    case 'readiness':   return <FinalReadiness ... />;
    case 'answering':   return <FinalAnswering ... />;
    case 'reveal':      return <FinalReveal ... />;
    case 'winner':      return <FinalWinner ... />;
  }
}
```

---

### 7.4.3 `src/widgets/final-round/ui/FinalEligibility.tsx` — Допуск к финалу

**Путь:** `src/widgets/final-round/ui/FinalEligibility.tsx`
**Назначение:** Показывает кто допущен к финалу (баланс > 0) и кто выбывает.

**Логика:**
- Загружает `players` из localStorage
- Делит на `eligible` (balance > 0) и `ineligible` (balance ≤ 0)
- Если никто не допущен — кнопка «Вернуться в меню»
- Если 1+ допущен — кнопка «Начать финальный раунд»

---

### 7.4.4 `src/widgets/final-round/ui/FinalTheme.tsx` — Тема финала

**Путь:** `src/widgets/final-round/ui/FinalTheme.tsx`
**Назначение:** Отображает тему финального вопроса.

Загружает `gameData.finalRound.theme` и показывает его крупным текстом. Кнопка «Перейти к ставкам» → `startBetting()`.

---

### 7.4.5 `src/widgets/final-round/ui/FinalBetting.tsx` — Секретные ставки

**Путь:** `src/widgets/final-round/ui/FinalBetting.tsx`
**Назначение:** Экран ввода секретной ставки (по одному игроку).

#### Props

```typescript
interface FinalBettingProps {
  player: PlayerData;
  nextPlayer: PlayerData | null;
  onPlaceBet: (playerId: number, bet: number) => void;
}
```

#### Два состояния

1. **Ввод ставки:** Форма с `<input type="number" min={1} max={player.balance} />`, аватар игрока, кнопка «Подтвердить ставку»
2. **Передача устройства:** «Ставка принята! Передайте устройство игроку [имя]» + аватар следующего + кнопка «Готово»

**Подтверждение ставки:**
- Ставка зажимается: `Math.max(1, Math.min(parsed, player.balance))`
- После подтверждения показывается экран передачи
- При нажатии «Готово» вызывается `onPlaceBet()`

---

### 7.4.6 `src/widgets/final-round/ui/FinalReadiness.tsx` — Подтверждение готовности

Экран «Передайте устройство игроку [имя]» → кнопка «Я готов(а) отвечать» → `confirmReady()`.

Между фазами `betting` и `answering` вставлена фаза `readiness`, чтобы следующий игрок не увидел ответ предыдущего. Устройство передаётся физически.

---

### 7.4.7 `src/widgets/final-round/ui/FinalAnswering.tsx` — Ввод ответа

**Путь:** `src/widgets/final-round/ui/FinalAnswering.tsx`
**Назначение:** Экран ответа на финальный вопрос с 60-секундным таймером.

**Логика:**
- Загружает текст вопроса из `gameData.finalRound.question`
- Запускает `useFinalTimer(timeStarted, isActive, onTimeout)`
- Рендерит `<Progress value={progress} />` и оставшиеся секунды
- Текстовое поле для ответа + кнопка «Отправить ответ»
- При таймауте: автоматически отправляет пустой ответ

---

### 7.4.8 `src/widgets/final-round/ui/FinalReveal.tsx` — Раскрытие ответов

**Путь:** `src/widgets/final-round/ui/FinalReveal.tsx`
**Назначение:** Последовательное раскрытие ответов игроков.

**Логика:**
1. Загружает `players`, `gameData`, `finalData`
2. Для каждого `eligiblePlayer` (до `revealIdx`):
   - Показывает имя, аватар, ответ, ставку
   - Правильный ответ — зелёный фон, `+bet`
   - Неправильный — красный фон, `-bet`
3. Кнопка «Раскрыть следующий» → `revealNext()`
4. После всех → кнопка «Показать итоги» → `revealNext()` → фаза `'winner'`

---

### 7.4.9 `src/widgets/final-round/ui/FinalWinner.tsx` — Итоги игры

**Путь:** `src/widgets/final-round/ui/FinalWinner.tsx`
**Назначение:** Финальная таблица очков и объявление победителя.

- `<ScoreTable>` с обновлёнными балансами
- Заголовок: «Победитель — [имя]!» (игрок с макс. балансом)
- Кнопка «Новая игра» → `finishGame()` → удаление данных финала, переход в `'menu'`

---

## 7.5 ВИДЖЕТ HEADER — Шапка

### 7.5.1 `src/widgets/header/index.ts`

```typescript
export { Header } from './ui/header';
```

### 7.5.2 `src/widgets/header/ui/header.tsx`

**Путь:** `src/widgets/header/ui/header.tsx`
**Назначение:** Верхняя панель приложения.

#### Логика

```typescript
const [round, setRound] = useState<RoundState | null>(null);

useEffect(() => {
  setRound(getAppData('round') as RoundState);
  return onAppDataChange(() => setRound(getAppData('round') as RoundState));
}, []);
```

Подписывается на изменения раунда для динамического отображения.

#### Рендеринг

| Элемент | Описание |
|---|---|
| Логотип | Иконка (слева) |
| Заголовок | «Твоя Игра» |
| Раунд | «Раунд 1» / «Раунд 2» / «Финал» (при round-1/2/final) |
| Приветствие | «Добро пожаловать!» (только при menu) |
| ModeToggle | Переключатель темы (справа) |

---

# 8. СЛОЙ VIEWS — СТРАНИЧНЫЕ КОМПОНЕНТЫ

### 8.0 `src/views/index.ts`

```typescript
export { default as Home } from './home';
```

### 8.1 `src/views/home/index.ts`

```typescript
export { default as Home } from './ui/Home';
```

### 8.2 `src/views/home/ui/Home.tsx` — Главный роутер

**Путь:** `src/views/home/ui/Home.tsx`
**Назначение:** Корневой компонент, выбирающий экран по текущему раунду.

```typescript
'use client';

const Home = () => {
  const [round, setRound] = useState<RoundState | null>(null);
  const { isOpen: devOpen, toggle: toggleDev } = useDevMode();

  useEffect(() => {
    loadGameData();
    initAppData();
    setRound(getAppData('round') as RoundState);
    return onAppDataChange(() => {
      setRound(getAppData('round') as RoundState);
    });
  }, []);

  if (round === null) return null;

  if (round === 'menu') {
    return <main><PlayerSetup />{devOpen && <DevPanel onClose={toggleDev} />}</main>;
  }

  if (round === 'final') {
    return <main><FinalRound />{devOpen && <DevPanel onClose={toggleDev} />}</main>;
  }

  return (
    <main>
      <VictoryTable />
      <QuestionModal />
      {devOpen && <DevPanel onClose={toggleDev} />}
    </main>
  );
};

export default Home;
```

#### Инициализация (useEffect)

1. `loadGameData()` — загружает/кэширует пакет вопросов
2. `initAppData()` — создаёт/восстанавливает состояние игры
3. `setRound(...)` — устанавливает текущий раунд
4. `onAppDataChange(...)` — подписка на изменения

#### Маршрутизация по раунду

| round | Рендеринг |
|---|---|
| `null` | `null` (загрузка) |
| `'menu'` | `<PlayerSetup />` |
| `'round-1'`, `'round-2'` | `<VictoryTable />` + `<QuestionModal />` |
| `'final'` | `<FinalRound />` |

#### DevPanel

`<DevPanel />` рендерится на ВСЕХ экранах когда `devOpen === true`. Это наложение (overlay) с `position: fixed`.

---

### 8.3 VIEW: STATS — Статистика игр

#### 8.3.1 `src/views/stats/index.ts`

```typescript
export { default as StatsPage } from './ui/StatsPage';
```

#### 8.3.2 `src/views/stats/ui/StatsPage.tsx`

**Путь:** `src/views/stats/ui/StatsPage.tsx`
**Назначение:** Страница статистики сыгранных партий (маршрут `/static`).

##### Логика

- При монтировании читает `STORAGE_KEYS.gameStats` из localStorage
- Если данных нет — «Ещё не сыграно ни одной игры»
- Если есть — отображает 3 карточки + таблицу победителей

##### Отображаемые данные

| Блок | Описание |
|---|---|
| Всего игр | `stats.rounds` |
| Рекорд | `stats.maxPoints` (зелёный) |
| Антирекорд | `stats.minPoints` (красный) |
| Таблица победителей | Номер игры, имя игрока, итоговые очки |

##### Кнопки
- **Очистить историю** — `removeItem(STORAGE_KEYS.gameStats)`
- **Вернуться в меню** — `<Link href="/">`

##### Связи
- Импортирует `Table`, `GameLayout`, `GameButton`, `getItem`, `removeItem` из `@/shared`
- Монтируется через `src/app/static/page.tsx`

---

### 8.4 VIEW: EDITOR — Редактор пакетов вопросов

#### 8.4.1 `src/views/editor/index.ts`

```typescript
export { default as EditorPage } from './ui/EditorPage';
```

#### 8.4.2 `src/views/editor/ui/EditorPage.tsx` — Главный компонент редактора

**Путь:** `src/views/editor/ui/EditorPage.tsx`
**Назначение:** Страница редактора пакетов вопросов (маршрут `/editor`).

##### Защита
- При монтировании проверяет `getAppData('round')`. Если игра уже идёт (не `'menu'`) — редирект на `/`

##### Состояние
- `gameData` — текущий пакет (из localStorage)
- `editMode` — переключатель превью/редактирование
- `message` — уведомления (success/error, автоскрытие 4 сек)
- `savedPacksKey` — триггер обновления компонента SavedPacks

##### Функциональность

| Действие | Функция |
|---|---|
| Экспорт | `exportGameData()` — скачивание JSON-файла |
| Импорт | `importGameData(file)` — загрузка + валидация JSON |
| Сброс | `loadGameData(true)` — возврат к дефолтному пакету |
| Сохранить пакет | Добавление в `STORAGE_KEYS.savedPacks[]` с именем и датой |

##### Подкомпоненты

| Компонент | Назначение |
|---|---|
| `EditorToolbar` | Панель кнопок (экспорт, импорт, сброс, сохранить) |
| `SavedPacks` | Список сохранённых пакетов (загрузить / удалить) |
| `PackPreview` | Превью структуры пакета (с blur до раскрытия) |
| `PackEditor` | Редактирование раундов, тем, вопросов |

#### 8.4.3 `src/views/editor/ui/PackEditor.tsx`

**Назначение:** Редактор содержимого пакета. Табы по раундам, внутри — `ThemeEditor` для каждой темы + `CatsEditor` + `FinalEditor`.

#### 8.4.4 `src/views/editor/ui/ThemeEditor.tsx`

**Назначение:** Редактор одной темы. Collapsible-блок (`<details>`) с полями: название темы + 5 вопросов (стоимость, текст, ответ).

#### 8.4.5 `src/views/editor/ui/CatsEditor.tsx`

**Назначение:** Редактор вопросов «Кот в мешке». Для каждого кота: поля тема, вопрос, ответ.

#### 8.4.6 `src/views/editor/ui/FinalEditor.tsx`

**Назначение:** Редактор финального вопроса. Поля: тема, вопрос, ответ.

#### 8.4.7 `src/views/editor/ui/PackPreview.tsx`

**Назначение:** Превью пакета. Показывает метрики (число раундов, вопросов, котов), структуру тем с blur-скрытием содержимого (кнопка «Показать вопросы» / «Скрыть вопросы»).

#### 8.4.8 `src/views/editor/ui/SavedPacks.tsx`

**Назначение:** Список сохранённых пакетов из `STORAGE_KEYS.savedPacks`. Для каждого: имя, дата, кнопки «Загрузить» и «Удалить».

#### 8.4.9 Библиотека редактора (`src/views/editor/lib/`)

**Barrel (`index.ts`):**
```typescript
export { validateGameData, isValidGameData } from './validate-game-data';
export { exportGameData } from './export-game-data';
export { importGameData } from './import-game-data';
export { updateRoundName, updateThemeName, updateQuestion, updateCat, updateFinal } from './update-game-data';
```

| Файл | Назначение |
|---|---|
| `validate-game-data.ts` | Рекурсивная валидация JSON-пакета: 2 раунда, 6 тем по 5 вопросов, непустые строки, числовые стоимости. Возвращает строку ошибки или `null` |
| `export-game-data.ts` | Скачивание текущего пакета как `game-data.json` через Blob + `<a>` click |
| `import-game-data.ts` | Чтение файла через FileReader, парсинг JSON, валидация, запись в localStorage. Возвращает `Promise<string \| null>` |
| `update-game-data.ts` | Иммутабельные утилиты обновления: `updateRoundName`, `updateThemeName`, `updateQuestion`, `updateCat`, `updateFinal`. Каждая возвращает новый `GameData` |

##### Связи
- Все UI-компоненты импортируют утилиты из `../lib`
- `EditorPage` монтируется через `src/app/editor/page.tsx`

---

# 9. СЛОЙ APP — КОРЕНЬ ПРИЛОЖЕНИЯ

### 9.1 `src/app/page.tsx` — Точка входа страницы

**Путь:** `src/app/page.tsx`
**Назначение:** Минимальный серверный компонент, рендерящий клиентский `Home`.

```typescript
import { Home } from '@/views';

export default function Page() {
  return <Home />;
}
```

Простая обёртка. Вся логика — в клиентском `Home`.

---

### 9.1b `src/app/editor/page.tsx` — Страница редактора

**Путь:** `src/app/editor/page.tsx`
**Назначение:** Маршрут `/editor`. Рендерит `EditorPage` из `@/views/editor`.

```typescript
import { EditorPage } from '@/views/editor';

export default function Page() {
  return <EditorPage />;
}
```

---

### 9.1c `src/app/static/page.tsx` — Страница статистики

**Путь:** `src/app/static/page.tsx`
**Назначение:** Маршрут `/static`. Рендерит `StatsPage` из `@/views/stats`.

```typescript
import { StatsPage } from '@/views/stats';

export default function Page() {
  return <StatsPage />;
}
```

---

### 9.2 `src/app/layout.tsx` — Корневой layout

**Путь:** `src/app/layout.tsx`
**Назначение:** Root layout приложения (оборачивает все страницы).

```typescript
import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import { ThemeProvider, Header } from '@/shared';
import './globals.css';

const outfit = Outfit({ subsets: ['latin', 'cyrillic'] });

export const metadata: Metadata = {
  title: 'Твоя Игра',
  description: 'Игра-телевикторина для олимпиады ПРОД',
  icons: { icon: '/Sicon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className={`${outfit.className} antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Header />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

#### Шрифт

`Outfit` — Google Font с подмножествами `latin` + `cyrillic`. Применяется к `<body>` через `className`.

#### ThemeProvider

- `attribute="class"` — тема переключается через CSS-класс `dark` на `<html>`
- `defaultTheme="system"` — по умолчанию берётся тема ОС
- `enableSystem` — разрешает системную тему

#### suppressHydrationWarning

На `<html>` — подавляет предупреждение React о несовпадении серверного и клиентского HTML (из-за `class="dark"` который добавляется клиентом).

---

### 9.3 `src/app/globals.css` — Глобальные стили

**Путь:** `src/app/globals.css`
**Назначение:** Tailwind v4 конфигурация, CSS-переменные тем, кастомные анимации.

#### Импорты

```css
@import "tailwindcss";
@import "tw-animate-css";
```

#### Тема (@theme inline)

```css
@theme inline {
  --color-background: oklch(1 0 0);
  --color-foreground: oklch(0.145 0 0);
  --color-primary: oklch(0.205 0.08 265);
  /* ... 20+ CSS-переменных */

  --animate-card-float: card-float 3s ease-in-out infinite;
  --animate-slide-right: slide-right 0.25s ease-out;
  --animate-slide-left: slide-left 0.25s ease-out;
  --animate-fade-up: fade-up 0.5s ease-out;
  --animate-scale-in: scale-in 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
  --animate-bounce-in: bounce-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  --animate-check-pop: check-pop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

Используется система цветов `oklch()` — перцептуально однородное цветовое пространство.

#### Светлая тема (`:root`)

```css
:root {
  --background: oklch(1 0 0);           /* Белый */
  --foreground: oklch(0.145 0 0);       /* Почти чёрный */
  --primary: oklch(0.205 0.08 265);     /* Тёмно-синий */
  --secondary: oklch(0.97 0 0);         /* Светло-серый */
  /* ... */
}
```

#### Тёмная тема (`.dark`)

```css
.dark {
  --background: oklch(0.145 0 0);       /* Почти чёрный */
  --foreground: oklch(0.985 0 0);       /* Почти белый */
  --primary: oklch(0.922 0.08 265);     /* Светло-синий */
  --secondary: oklch(0.269 0 0);        /* Тёмно-серый */
  /* ... */
}
```

#### Кастомные анимации (keyframes)

| Анимация | Описание | Используется в |
|---|---|---|
| `card-float` | Плавное покачивание (translateY ±6px) | PlayerCard (когда idle) |
| `slide-right` | Вход справа (translateX 100% → 0) | CharacterCarousel |
| `slide-left` | Вход слева (translateX -100% → 0) | CharacterCarousel |
| `fade-up` | Появление снизу (translateY 20px → 0, opacity 0 → 1) | Различные элементы |
| `scale-in` | Масштабирование (scale 0 → 1) | Кнопки, карточки |
| `bounce-in` | Пружинящее появление (scale 0 → 1.1 → 1) | Кнопка «Все готовы» |
| `check-pop` | Галочка подтверждения (scale 0 → 1.3 → 1) | LockedBadge |

---

# 10. ГРАФ ЗАВИСИМОСТЕЙ МЕЖДУ ФАЙЛАМИ

## Направление потока данных

```
localStorage
     ↕ (read/write через Storage-utils.ts)
game-storage.ts ← → question-storage.ts ← → final-storage.ts
     ↓ CustomEvent                ↓ CustomEvent          ↓ CustomEvent
     ↓ 'appdata-change'          ↓ 'question-change'    ↓ 'final-change'
     ↓                            ↓                       ↓
Home.tsx ─────────────────────────────────────────────────────→ Рендеринг
     │
     ├── 'menu'  → PlayerSetup → PlayerCard → CharacterCarousel
     │                                      → CustomizerPanel
     │                                      → PlayerCardActions
     │
     ├── 'round-1/2' → VictoryTable → BaseTable (vicTable.tsx)
     │               → QuestionModal → CatInPokeScreen
     │                              → AuctionScreen → useAuction
     │                              → QuestionDisplay + AnswerForm
     │                              → useQuestionTimer
     │                              → useKeyboardCapture
     │                              → useAnswerSubmit
     │
     └── 'final'     → FinalRound → FinalEligibility
                                  → FinalTheme
                                  → FinalBetting
                                  → FinalReadiness
                                  → FinalAnswering → useFinalTimer
                                  → FinalReveal
                                  → FinalWinner
```

## Общие зависимости

| Файл/функция | Сколько файлов зависит | Описание |
|---|---|---|
| `Storage-utils.ts` | 20+ | Фундамент — все операции с localStorage |
| `PlayerData` (тип) | 25+ | Самый используемый тип |
| `buildCharacterPixels()` | 10+ | Генерация аватаров |
| `PixelSVG` | 10+ | Рендеринг аватаров |
| `getItem/setItem` | 20+ | Чтение/запись данных |
| `setAppData/getAppData` | 15+ | Управление состоянием игры |
| `setActiveQuestion` | 5+ | Открытие вопроса |
| `cn()` | 10+ | Объединение CSS-классов |

---

**Конец документации.**

Общая статистика проекта:
- ~100 файлов исходного кода
- 6 слоёв FSD
- 65 вопросов в пакете
- 8 персонажей × 7 шляп × 7 аксессуаров = 392 комбинации внешности
- 3 системы событий (appdata, question, final)
- 7 фаз финального раунда
- 4 фазы модала вопроса
