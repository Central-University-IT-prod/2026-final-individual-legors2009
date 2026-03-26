# ПОЛНЫЙ ГРАФ ЗАВИСИМОСТЕЙ ПРОЕКТА «ТВОЯ ИГРА»

> Каждый файл → что он импортирует → кто импортирует его.
> Все пути относительно `src/`.

---

## СОДЕРЖАНИЕ

1. [Общая архитектура (ASCII)](#1-общая-архитектура)
2. [Поток данных через localStorage](#2-поток-данных-через-localstorage)
3. [SHARED — детальный граф](#3-shared--детальный-граф)
4. [ENTITIES — детальный граф](#4-entities--детальный-граф)
5. [FEATURES — детальный граф](#5-features--детальный-граф)
6. [WIDGETS — детальный граф](#6-widgets--детальный-граф)
7. [VIEWS — детальный граф](#7-views--детальный-граф)
8. [APP — детальный граф](#8-app--детальный-граф)
9. [Матрица зависимостей «файл ↔ файл»](#9-матрица-зависимостей)
10. [Кросс-слойные и необычные зависимости](#10-кросс-слойные-и-необычные-зависимости)
11. [Цепочки зависимостей (dependency chains)](#11-цепочки-зависимостей)
12. [Обратный индекс: «кто использует эту функцию»](#12-обратный-индекс)

---

# 1. ОБЩАЯ АРХИТЕКТУРА

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              APP LAYER                                  │
│                                                                         │
│  layout.tsx ──────────────┬──→ @/shared (ThemeProvider)                  │
│                           └──→ @/widgets (Header)                       │
│                                                                         │
│  page.tsx ────────────────────→ @/views/home (Home)                      │
│                                                                         │
│  editor/page.tsx ────────────→ @/views/editor (EditorPage)              │
│                                                                         │
│  static/page.tsx ────────────→ @/views/stats (StatsPage)                │
│                                                                         │
│  globals.css ─────────────────→ tailwindcss, tw-animate-css, shadcn     │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                             VIEWS LAYER                                 │
│                                                                         │
│  Home.tsx ────────┬──→ @/entities (loadGameData, initAppData,           │
│                   │                getAppData, onAppDataChange,         │
│                   │                QuestionModal)                        │
│                   ├──→ @/widgets  (PlayerSetup, VictoryTable,           │
│                   │                FinalRound)                           │
│                   ├──→ @/features (useDevMode, DevPanel)                │
│                   └──→ @/shared   (RoundState)                          │
│                                                                         │
│  StatsPage.tsx ──────→ @/shared   (Table*, getItem, removeItem,        │
│                                    STORAGE_KEYS, GameLayout, GameButton,│
│                                    AppData)                             │
│                                                                         │
│  EditorPage.tsx ─┬──→ @/shared   (GameData, getItem, setItem,          │
│                  │                 STORAGE_KEYS, RoundState)             │
│                  ├──→ @/entities (loadGameData, getAppData)             │
│                  └──→ ./lib      (exportGameData, importGameData)       │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                            WIDGETS LAYER                                │
│                                                                         │
│  Header ──────────┬──→ @/features (ModeToggle)                          │
│                   ├──→ @/entities (getAppData)                          │
│                   └──→ @/shared   (RoundState)                          │
│                                                                         │
│  PlayerSetup ─────┬──→ @/features (PlayerCard)                          │
│                   ├──→ @/entities (setAppData, createDefaultPlayers)    │
│                   └──→ @/shared   (getItem, setItem, STORAGE_KEYS,     │
│                                    PlayerData)                          │
│                                                                         │
│  VictoryTable ────┬──→ @/entities (BaseTable, Player, loadGameData,    │
│                   │                onQuestionChange, onAppDataChange)   │
│                   ├──→ @/shared   (getItem, STORAGE_KEYS, PlayerData,  │
│                   │                AppData, SpecialCell)                │
│                   └──→ @/widgets  (RoundResults)  ← самоссылка         │
│                                                                         │
│  RoundResults ────┬──→ @/entities (buildCharacterPixels, setAppData)   │
│                   └──→ @/shared   (GameLayout, GameButton, ScoreTable, │
│                                    PlayerData)                          │
│                                                                         │
│  FinalRound ──────┬──→ @/entities (useFinalRound)                      │
│                   ├──→ @/shared   (getItem, STORAGE_KEYS, PlayerData,  │
│                   │                GameData)                            │
│                   └──→ ./Final*   (7 подкомпонентов)                   │
│                                                                         │
│  FinalEligibility ┬──→ @/entities (buildCharacterPixels)               │
│                   └──→ @/shared   (PixelSVG, GameLayout, GameButton,   │
│                                    PlayerData)                          │
│                                                                         │
│  FinalTheme ──────────→ @/shared  (GameLayout, GameButton)             │
│                                                                         │
│  FinalBetting ────┬──→ @/entities (buildCharacterPixels)               │
│                   └──→ @/shared   (PixelSVG, GameLayout, GameButton,   │
│                                    PlayerData)                          │
│                                                                         │
│  FinalReadiness ──┬──→ @/entities (buildCharacterPixels)               │
│                   └──→ @/shared   (PixelSVG, GameLayout, GameButton,   │
│                                    PlayerData)                          │
│                                                                         │
│  FinalAnswering ──┬──→ @/entities (useFinalTimer)                      │
│                   └──→ @/shared   (Progress, GameLayout, GameButton,   │
│                                    PlayerData)                          │
│                                                                         │
│  FinalReveal ─────┬──→ @/entities (buildCharacterPixels)               │
│                   └──→ @/shared   (PixelSVG, GameLayout, GameButton,   │
│                                    PlayerData, GameData, getItem,      │
│                                    STORAGE_KEYS, FinalRoundData)       │
│                                                                         │
│  FinalWinner ─────┬──→ @/entities (buildCharacterPixels)               │
│                   └──→ @/shared   (GameLayout, GameButton, ScoreTable, │
│                                    PlayerData)                          │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           FEATURES LAYER                                │
│                                                                         │
│  ModeToggle ──────┬──→ @/shared   (Button, DropdownMenu*, ...)         │
│                   └──→ npm        (lucide-react, next-themes)           │
│                                                                         │
│  PlayerCard ──────┬──→ @/entities (buildCharacterPixels)               │
│                   ├──→ @/shared   (validateName, CharacterConfig,      │
│                   │                PlayerData, MIN/MAX_NAME_LENGTH)     │
│                   └──→ ./         (CharacterCarousel, CustomizerPanel, │
│                                    PlayerCardActions, LockedBadge)      │
│                                                                         │
│  CharacterCarousel┬──→ @/entities (CHARACTER_COUNT)                    │
│                   └──→ @/shared   (PixelSVG, Pixel)                    │
│                                                                         │
│  CustomizerPanel ─┬──→ @/entities (buildCharacterPixels)               │
│                   ├──→ @/shared   (PixelSVG, SKIN_COLORS,             │
│                   │                SHIRT_COLORS, CharacterConfig)       │
│                   └──→ ./         (Section, ColorSwatch, OptBtn,       │
│                                    HAT_OPTIONS, ACCESSORY_OPTIONS)     │
│                                                                         │
│  PlayerCardActions──→ @/shared   (PlayerData)                          │
│                   └──→ @/entities (showKey)                             │
│                                                                         │
│  useDevMode ──────────→ @/shared  (getItem, setItem)                   │
│                                                                         │
│  useDevPanel ─────┬──→ @/entities (setAppData, onAppDataChange,        │
│                   │                onQuestionChange)                    │
│                   └──→ @/shared   (AppData, PlayerData, GameData,      │
│                                    ActiveQuestion, getItem, setItem,   │
│                                    STORAGE_KEYS)                       │
│                                                                         │
│  DevPanel ────────────→ ./        (useDevPanel)                         │
│                                                                         │
│  ColorSwatch ─────────→ (нет импортов)                                 │
│  Section ─────────────→ (нет импортов)                                 │
│  OptBtn ──────────────→ (нет импортов)                                 │
│  LockedBadge ─────────→ (нет импортов)                                 │
│  options.ts ──────────→ @/shared   (HatType, AccessoryType) [type-only]│
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           ENTITIES LAYER                                │
│                                                                         │
│  ┌── game ──────────────────────────────────────────────────────┐       │
│  │  game-storage.ts ──→ @/shared (AppData, AppDataKey, AppParams│       │
│  │                                ActiveQuestion, SpecialCell,  │       │
│  │                                getItem, setItem, STORAGE_KEYS│       │
│  │                                                              │       │
│  │  load-game-data.ts ─→ @/shared (GameData, data, getItem,    │       │
│  │                                 setItem, STORAGE_KEYS)       │       │
│  └──────────────────────────────────────────────────────────────┘       │
│                                                                         │
│  ┌── character ─────────────────────────────────────────────────┐       │
│  │  builder-pixels.ts ─┬→ @/shared (CharacterConfig, Pixel)    │       │
│  │                     ├→ ./portraits (CHARACTER_BUILDERS)      │       │
│  │                     ├→ ./hats (buildHat)                     │       │
│  │                     └→ ./accessories (buildAccessory)        │       │
│  │                                                              │       │
│  │  portraits/constants.ts → @/shared (Pixel)                  │       │
│  │  portraits/hero.ts ─────→ @/shared (fill,bmp,darken,lighten)│       │
│  │                         → ./constants (W,PU,MO,OL,Builder)  │       │
│  │  portraits/hipster.ts ──→ (аналогично hero)                 │       │
│  │  portraits/athlete.ts ──→ (аналогично hero)                 │       │
│  │  portraits/scientist.ts → @/shared (fill,darken,lighten)    │       │
│  │                         → ./constants (W,MO,Builder)        │       │
│  │  portraits/punk.ts ─────→ @/shared (fill,bmp,darken)        │       │
│  │                         → ./constants (W,PU,MO,OL,Builder)  │       │
│  │  portraits/princess.ts ─→ @/shared (fill,bmp,darken,lighten)│       │
│  │                         → ./constants (W,OL,Builder)        │       │
│  │  portraits/geek.ts ────→ @/shared (fill,bmp,darken)         │       │
│  │                         → ./constants (Builder)             │       │
│  │  portraits/mystic.ts ──→ @/shared (fill,bmp,darken)         │       │
│  │                         → ./constants (MO,Builder)          │       │
│  │                                                              │       │
│  │  hats/cap.ts ──────────→ @/shared (fill,darken,Pixel)       │       │
│  │  hats/beanie.ts ───────→ @/shared (fill,bmp,darken,Pixel)   │       │
│  │  hats/crown.ts ────────→ @/shared (fill,bmp,Pixel)          │       │
│  │  hats/headphones.ts ───→ @/shared (fill,Pixel)              │       │
│  │  hats/bandana.ts ──────→ @/shared (fill,bmp,darken,Pixel)   │       │
│  │  hats/tophat.ts ───────→ @/shared (fill,Pixel)              │       │
│  │  hats/none.ts ─────────→ @/shared (Pixel)                  │       │
│  │                                                              │       │
│  │  accessories/glasses.ts ────→ @/shared (fill,Pixel)         │       │
│  │  accessories/sunglasses.ts ─→ @/shared (fill,Pixel)         │       │
│  │  accessories/earrings.ts ───→ @/shared (fill,Pixel)         │       │
│  │  accessories/scarf.ts ──────→ @/shared (fill,bmp,Pixel)     │       │
│  │  accessories/mask.ts ───────→ @/shared (fill,Pixel)         │       │
│  │  accessories/chain.ts ──────→ @/shared (fill,bmp,Pixel)     │       │
│  │  accessories/none.ts ───────→ @/shared (Pixel)              │       │
│  └──────────────────────────────────────────────────────────────┘       │
│                                                                         │
│  ┌── question-modal ────────────────────────────────────────────┐       │
│  │  question-storage.ts ──→ @/shared (ActiveQuestion, Question,│       │
│  │                                    GameData, AppData,       │       │
│  │                                    CatInPoke, getItem,      │       │
│  │                                    setItem, STORAGE_KEYS)   │       │
│  │                                                              │       │
│  │  use-modal-state.ts ───┬→ @/shared (getItem, STORAGE_KEYS, │       │
│  │                        │           PlayerData, AppData)      │       │
│  │                        └→ ./question-storage                │       │
│  │                                                              │       │
│  │  use-keyboard-capture.ts ┬→ @/shared (getItem, STORAGE_KEYS,│       │
│  │                          │           PlayerData)             │       │
│  │                          └→ ./question-storage               │       │
│  │                                                              │       │
│  │  use-answer-submit.ts ─┬→ @/shared (getItem, setItem,      │       │
│  │                        │           STORAGE_KEYS, PlayerData, │       │
│  │                        │           Question)                 │       │
│  │                        ├→ @/entities (setAppData)           │       │
│  │                        └→ ./question-storage                │       │
│  │                                                              │       │
│  │  use-question-timer.ts ┬→ @/shared (ActiveQuestion, getItem,│       │
│  │                        │           setItem, STORAGE_KEYS,    │       │
│  │                        │           PlayerData)               │       │
│  │                        ├→ @/entities/game (setAppData)      │       │
│  │                        └→ ./question-storage                │       │
│  │                                                              │       │
│  │  auction-types.ts ─────→ @/shared (PlayerData)              │       │
│  │  auction-utils.ts ─────┬→ @/shared (PlayerData)             │       │
│  │                        └→ ./auction-types (AuctionState)    │       │
│  │  use-auction.ts ───────┬→ @/shared (getItem, setItem,       │       │
│  │                        │           removeItem, STORAGE_KEYS) │       │
│  │                        ├→ ./auction-types                   │       │
│  │                        └→ ./auction-utils                   │       │
│  │                                                              │       │
│  │  modal.tsx ────────────┬→ @/shared (Progress, getItem,      │       │
│  │                        │           STORAGE_KEYS, AppData)    │       │
│  │                        ├→ ./question-storage (getQuestionData│       │
│  │                        ├→ ./use-question-timer              │       │
│  │                        ├→ ./use-keyboard-capture            │       │
│  │                        ├→ ./use-answer-submit               │       │
│  │                        ├→ ./use-modal-state                 │       │
│  │                        ├→ ./modal-backdrop                  │       │
│  │                        ├→ ./question-display                │       │
│  │                        ├→ ./answer-form                     │       │
│  │                        ├→ ./catinpoke-screen                │       │
│  │                        └→ ./auction-screen                  │       │
│  │                                                              │       │
│  │  modal-backdrop.tsx ───→ react (ReactNode)                  │       │
│  │  question-display.tsx ─→ (нет импортов)                     │       │
│  │  answer-form.tsx ──────→ @/shared (getItem, STORAGE_KEYS,   │       │
│  │                                    PlayerData)              │       │
│  │  catinpoke-screen.tsx ─┬→ @/shared (PixelSVG, PlayerData)  │       │
│  │                        └→ @/entities/character              │       │
│  │                           (buildCharacterPixels)            │       │
│  │  auction-screen.tsx ───┬→ @/shared (PlayerData)             │       │
│  │                        ├→ ./use-auction                     │       │
│  │                        ├→ ./auction-player-cards            │       │
│  │                        └→ ./auction-bidding-panel           │       │
│  │  auction-bidding-panel ┬→ @/shared (PlayerData)             │       │
│  │                        └→ ./auction-types (AuctionState)    │       │
│  │  auction-player-cards ─┬→ @/shared (PixelSVG, PlayerData)  │       │
│  │                        ├→ @/entities/character              │       │
│  │                        │  (buildCharacterPixels)            │       │
│  │                        └→ ./auction-types (AuctionState)    │       │
│  └──────────────────────────────────────────────────────────────┘       │
│                                                                         │
│  ┌── victorine ─────────────────────────────────────────────────┐       │
│  │  player.tsx ───────────┬→ @/shared (PixelSVG, PlayerData)   │       │
│  │                        ├→ @/entities (buildCharacterPixels,  │       │
│  │                        │  getAppData, onAppDataChange,       │       │
│  │                        │  getActiveQuestion, onQuestionChange│       │
│  │                        └→ ./showKey                          │       │
│  │                                                              │       │
│  │  vicTable.tsx ─────────┬→ @/shared (Round, SpecialCell,     │       │
│  │                        │  getItem, Table, TableBody,         │       │
│  │                        │  TableCell, TableHeader, TableRow)  │       │
│  │                        └→ @/entities/question-modal          │       │
│  │                           (setActiveQuestion)               │       │
│  │                                                              │       │
│  │  showKey.ts ───────────→ @/shared (PlayerData)              │       │
│  │  create-default-players → @/shared (DEFAULT_CHARACTER_CONFIG,│       │
│  │                                     PLAYER_KEYS,            │       │
│  │                                     SHIRT_COLORS, PlayerData)│       │
│  └──────────────────────────────────────────────────────────────┘       │
│                                                                         │
│  ┌── final-round ───────────────────────────────────────────────┐       │
│  │  final-storage.ts ─────→ @/shared (FinalRoundData,          │       │
│  │                                    PlayerData, getItem,     │       │
│  │                                    setItem, STORAGE_KEYS)   │       │
│  │                                                              │       │
│  │  use-final-round.ts ──┬→ @/shared (FinalRoundData,          │       │
│  │                       │           PlayerData, GameData,      │       │
│  │                       │           getItem, setItem,          │       │
│  │                       │           removeItem, STORAGE_KEYS)  │       │
│  │                       ├→ @/entities/game (setAppData)       │       │
│  │                       └→ ./final-storage                    │       │
│  │                                                              │       │
│  │  use-final-timer.ts ──→ react (useState, useRef,            │       │
│  │                                useCallback, useEffect)      │       │
│  │                         (нет проектных импортов)             │       │
│  └──────────────────────────────────────────────────────────────┘       │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                            SHARED LAYER                                 │
│                                                                         │
│  Типы ─────────────── app.ts, game.ts, question.ts, final.ts,          │
│                        character-types.ts  (нет импортов)               │
│                                                                         │
│  Утилиты ──────────── Storage-utils.ts, pixel-utils.ts,                │
│                        validate-name.ts    (нет импортов)               │
│                        utils.ts            (→ clsx, tailwind-merge)     │
│                                                                         │
│  Конфиг ───────────── data.json (статический JSON)                     │
│                                                                         │
│  Провайдеры ───────── theme-provider.tsx (→ next-themes)               │
│                                                                         │
│  UI-компоненты ────── button.tsx     (→ cva, radix-ui, cn)             │
│                        dropdown-menu  (→ radix-ui, cn)                  │
│                        dropdown-menu-advanced (→ radix-ui, cn, lucide)  │
│                        table.tsx      (→ cn)                            │
│                        pixel-svg.tsx  (→ Pixel)                         │
│                        progress.tsx   (→ radix-ui, cn)                  │
│                        score-table.tsx(→ PlayerData, Pixel, PixelSVG)   │
│                        game-layout.tsx(нет импортов)                    │
│                        game-button.tsx(нет импортов)                    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          NPM ЗАВИСИМОСТИ                                │
│                                                                         │
│  react, react-dom          — ядро React 19                              │
│  next                      — Next.js 16 (App Router, Image, Font)       │
│  next-themes               — переключение тем                           │
│  radix-ui                  — примитивы UI (DropdownMenu, Progress, Slot)│
│  class-variance-authority  — cva() для вариантов стилей                 │
│  clsx                      — объединение CSS-классов                    │
│  tailwind-merge            — умное слияние Tailwind-классов             │
│  lucide-react              — иконки (Sun, Moon, Check, ChevronRight)    │
│  tailwindcss v4            — CSS-фреймворк                              │
└─────────────────────────────────────────────────────────────────────────┘
```

---

# 2. ПОТОК ДАННЫХ ЧЕРЕЗ LOCALSTORAGE

```
┌──────────────────────────────────────────────────────────────────────┐
│                        localStorage                                   │
│                                                                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                │
│  │ 'app-data'   │  │'Active-      │  │'final-round- │                │
│  │              │  │ question'    │  │ data'        │                │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘                │
│         │                 │                 │                         │
│  ┌──────┤──────┐  ┌───────┤──────┐  ┌───────┤──────┐                │
│  │ 'player-    │  │'auction-     │  │'game-data'   │                │
│  │  setup'     │  │ data'        │  │              │                │
│  └─────────────┘  └──────────────┘  └──────────────┘                │
└──────────────────────────────────────────────────────────────────────┘
         │                 │                 │
         ▼                 ▼                 ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    Storage-utils.ts                                    │
│              getItem() / setItem() / removeItem()                     │
│                 STORAGE_KEYS = { ... }                                 │
└──────────────────────────────────────────────────────────────────────┘
         │                 │                 │
         ▼                 ▼                 ▼
┌─────────────┐   ┌─────────────────┐   ┌──────────────┐
│game-storage │   │question-storage │   │final-storage │
│    .ts      │   │      .ts        │   │     .ts      │
│             │   │                 │   │              │
│ initAppData │   │setActiveQuestion│   │ initFinal    │
│ getAppData  │   │getActiveQuestion│   │   Round      │
│ setAppData  │   │markQuestion     │   │ getFinalData │
│             │   │  Answered       │   │ setFinalData │
└──────┬──────┘   └────────┬────────┘   └──────┬───────┘
       │                   │                    │
       │ CustomEvent       │ CustomEvent        │ CustomEvent
       │ 'appdata-change'  │'question-change'   │ 'final-change'
       ▼                   ▼                    ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      ПОДПИСЧИКИ СОБЫТИЙ                               │
│                                                                       │
│  'appdata-change':                                                    │
│    ├── Home.tsx            (onAppDataChange → перерисовка)            │
│    ├── VictoryTable.tsx    (onAppDataChange → обновление табло)       │
│    ├── player.tsx          (onAppDataChange → обновление состояния)   │
│    └── useDevPanel.ts      (onAppDataChange → синхронизация панели)   │
│                                                                       │
│  'question-change':                                                   │
│    ├── VictoryTable.tsx    (onQuestionChange → обновление answered)   │
│    ├── player.tsx          (onQuestionChange → подсветка активного)   │
│    └── useDevPanel.ts      (onQuestionChange → показ текущего вопроса)│
│                                                                       │
│  'final-change':                                                      │
│    └── useFinalRound.ts    (onFinalChange → обновление фазы)         │
└──────────────────────────────────────────────────────────────────────┘
```

### Какой ключ localStorage кто читает и пишет

| Ключ localStorage | Пишут | Читают |
|---|---|---|
| `'player-setup'` | player-setup.tsx, use-answer-submit.ts, use-dev-panel.ts | player-setup.tsx, VictoryTable.tsx, player.tsx, use-keyboard-capture.ts, use-modal-state.ts, answer-form.tsx, use-answer-submit.ts, use-question-timer.ts, FinalRound.tsx, use-dev-panel.ts |
| `'app-data'` | game-storage.ts (initAppData, setAppData), use-dev-panel.ts | game-storage.ts (getAppData), VictoryTable.tsx, modal.tsx, use-modal-state.ts, use-dev-panel.ts, vicTable.tsx |
| `'Active-question'` | game-storage.ts (init), question-storage.ts, use-keyboard-capture.ts, use-answer-submit.ts, use-question-timer.ts | question-storage.ts, use-keyboard-capture.ts, use-answer-submit.ts, use-question-timer.ts, use-modal-state.ts, use-dev-panel.ts |
| `'game-data'` | load-game-data.ts | load-game-data.ts, use-dev-panel.ts |
| `'final-round-data'` | final-storage.ts, use-final-round.ts | final-storage.ts, use-final-round.ts |
| `'auction-data'` | use-auction.ts | use-auction.ts |

---

# 3. SHARED — ДЕТАЛЬНЫЙ ГРАФ

### Barrel-файлы (цепочка реэкспортов)

```
shared/index.ts
  ├── export * from './providers'
  │     └── providers/index.ts
  │           └── export { ThemeProvider } from './theme-provider'
  │                 └── theme-provider.tsx
  │                       ИМПОРТ ← next-themes
  │
  ├── export * from './ui'
  │     └── ui/index.ts
  │           ├── export { Button, buttonVariants } from './button'
  │           │     └── button.tsx
  │           │           ИМПОРТ ← cva (class-variance-authority)
  │           │           ИМПОРТ ← Slot (radix-ui)
  │           │           ИМПОРТ ← cn (shared/lib/utils)
  │           │
  │           ├── export { DropdownMenu* } from './dropdown-menu'
  │           │     └── dropdown-menu.tsx
  │           │           ИМПОРТ ← DropdownMenuPrimitive (radix-ui)
  │           │           ИМПОРТ ← cn (shared/lib/utils)
  │           │
  │           ├── export { DropdownMenu*Advanced } from './dropdown-menu-advanced'
  │           │     └── dropdown-menu-advanced.tsx
  │           │           ИМПОРТ ← DropdownMenuPrimitive (radix-ui)
  │           │           ИМПОРТ ← cn (shared/lib/utils)
  │           │           ИМПОРТ ← CheckIcon, ChevronRightIcon (lucide-react)
  │           │
  │           ├── export { Table* } from './table'
  │           │     └── table.tsx
  │           │           ИМПОРТ ← cn (shared/lib/utils)
  │           │
  │           ├── export { PixelSVG } from './pixel-svg'
  │           │     └── pixel-svg.tsx
  │           │           ИМПОРТ ← Pixel (shared/lib/pixel-utils)
  │           │
  │           ├── export { Progress } from './progress'
  │           │     └── progress.tsx
  │           │           ИМПОРТ ← ProgressPrimitive (radix-ui)
  │           │           ИМПОРТ ← cn (shared/lib/utils)
  │           │
  │           ├── export { GameLayout } from './game-layout'
  │           │     └── game-layout.tsx  (нет импортов)
  │           │
  │           ├── export { GameButton } from './game-button'
  │           │     └── game-button.tsx  (нет импортов)
  │           │
  │           └── export { ScoreTable } from './score-table'
  │                 └── score-table.tsx
  │                       ИМПОРТ ← PlayerData (shared/types)
  │                       ИМПОРТ ← Pixel (shared/lib)
  │                       ИМПОРТ ← PixelSVG (./pixel-svg)
  │
  ├── export * from './types'
  │     └── types/index.ts
  │           ├── export from './question'      → question.ts (нет импортов)
  │           ├── export from './game'           → game.ts (нет импортов)
  │           ├── export from './character-types' → character-types.ts (нет импортов)
  │           ├── export from './app'            → app.ts (нет импортов)
  │           └── export from './final'          → final.ts (нет импортов)
  │
  ├── export * from './lib'
  │     └── lib/index.ts
  │           ├── export from './Storage-utils'  → Storage-utils.ts (нет импортов)
  │           ├── export from './pixel-utils'    → pixel-utils.ts (нет импортов)
  │           ├── export from './validate-name'  → validate-name.ts (нет импортов)
  │           ├── export from './utils'          → utils.ts
  │           │                                    ИМПОРТ ← clsx
  │           │                                    ИМПОРТ ← tailwind-merge
  │           ├── export from './check-answer'   → check-answer.ts
  │           │                                    ИМПОРТ ← ./levenshtein
  │           ├── export from './levenshtein'    → levenshtein.ts (нет импортов)
  │           ├── export from './use-tts'        → use-tts.ts
  │           │                                    ИМПОРТ ← ./Storage-utils
  │           └── export from './get-keys-for-count' → get-keys-for-count.ts
  │                                                ИМПОРТ ← ../config (PLAYER_KEYS)
  │
  └── export * from './config'
        └── config/index.ts
              ИМПОРТ ← ./data.json (статический JSON с вопросами)
```

### Кто использует shared-экспорты (обратные зависимости)

| Экспорт из shared | Используется в файлах |
|---|---|
| `getItem` | game-storage, load-game-data, question-storage, use-auction, use-keyboard-capture, use-modal-state, use-answer-submit, use-question-timer, use-final-round, final-storage, use-dev-panel, player-setup, VictoryTable, answer-form, modal, FinalRound, FinalReveal, **StatsPage**, **EditorPage**, **SavedPacks**, **export-game-data** |
| `setItem` | game-storage, load-game-data, question-storage, use-auction, use-answer-submit, use-question-timer, use-final-round, final-storage, use-dev-mode, use-dev-panel, player-setup, **EditorPage**, **SavedPacks**, **import-game-data** |
| `removeItem` | use-auction, use-final-round, game-storage, **StatsPage** |
| `STORAGE_KEYS` | game-storage, load-game-data, question-storage, use-auction, use-keyboard-capture, use-modal-state, use-answer-submit, use-question-timer, use-final-round, final-storage, use-dev-panel, player-setup, VictoryTable, answer-form, modal, FinalRound, FinalReveal, **StatsPage**, **EditorPage**, **SavedPacks**, **export-game-data**, **import-game-data** |
| `PlayerData` (тип) | question-storage (неявно), auction-types, auction-utils, use-keyboard-capture, use-modal-state, use-answer-submit, use-question-timer, use-final-round, final-storage, use-dev-panel, player-setup, VictoryTable, player, showKey, create-default-players, player-card, player-card-actions, answer-form, catinpoke-screen, auction-screen, auction-bidding-panel, auction-player-cards, FinalRound, FinalEligibility, FinalBetting, FinalReadiness, FinalAnswering, FinalReveal, FinalWinner, RoundResults, score-table |
| `AppData` (тип) | game-storage, use-modal-state, use-dev-panel, VictoryTable, modal, **StatsPage** |
| `ActiveQuestion` (тип) | game-storage, use-question-timer, use-dev-panel |
| `GameData` (тип) | load-game-data, question-storage (неявно), use-final-round, use-dev-panel, FinalRound (неявно), **EditorPage**, **SavedPacks**, **export-game-data**, **PackEditor**, **ThemeEditor**, **CatsEditor**, **FinalEditor**, **PackPreview**, **validate-game-data**, **update-game-data** |
| `FinalRoundData` (тип) | final-storage, use-final-round, FinalReveal |
| `CharacterConfig` (тип) | builder-pixels, customizer-panel, player-card |
| `RoundState` (тип) | header, Home, **EditorPage** |
| `SpecialCell` (тип) | game-storage, VictoryTable, vicTable |
| `Pixel` (тип) | pixel-svg, score-table, builder-pixels, constants (portraits), все hats, все accessories, character-carousel |
| `fill` | все 8 portraits, 6 hats (кроме none), 6 accessories (кроме none) |
| `bmp` | hero, hipster, athlete, punk, princess, geek, mystic, beanie, crown, bandana, scarf, chain |
| `darken` | hero, hipster, athlete, scientist, punk, princess, geek, mystic, cap, beanie, bandana |
| `lighten` | hero, hipster, athlete, scientist, princess |
| `PixelSVG` | score-table, player, catinpoke-screen, auction-player-cards, character-carousel, customizer-panel, FinalEligibility, FinalBetting, FinalReadiness, FinalReveal |
| `Progress` | modal, FinalAnswering |
| `GameLayout` | FinalTheme, FinalEligibility, FinalBetting, FinalReadiness, FinalAnswering, FinalReveal, FinalWinner, RoundResults, **StatsPage** |
| `GameButton` | FinalTheme, FinalEligibility, FinalBetting, FinalReadiness, FinalAnswering, FinalReveal, FinalWinner, RoundResults, **StatsPage** |
| `ScoreTable` | RoundResults, FinalWinner |
| `Button` | mode-toggle |
| `DropdownMenu*` | mode-toggle |
| `Table*` | vicTable, **StatsPage** |
| `validateName` | player-card |
| `checkAnswer` | **use-answer-submit** |
| `useTts` | **modal** |
| `getKeysForCount` | **create-default-players** |
| `DEFAULT_PLAYER_COUNT` | **create-default-players** |
| `CatInPoke` (тип) | **update-game-data** |
| `cn` | button, dropdown-menu, dropdown-menu-advanced, table, progress |
| `SKIN_COLORS` | customizer-panel |
| `SHIRT_COLORS` | customizer-panel, create-default-players |
| `DEFAULT_CHARACTER_CONFIG` | create-default-players |
| `PLAYER_KEYS` | **get-keys-for-count** |
| `data` (JSON) | load-game-data |
| `ThemeProvider` | layout.tsx |
| `HatType` (тип) | hats/index, options.ts |
| `AccessoryType` (тип) | accessories/index, options.ts |

---

# 4. ENTITIES — ДЕТАЛЬНЫЙ ГРАФ

### 4.1 game

```
game/index.ts [BARREL]
  ├── export { initAppData, getAppData, setAppData, onAppDataChange }
  │     └── game-storage.ts
  │           ИМПОРТ ← @/shared: AppData, AppDataKey, AppParams,
  │           │                   ActiveQuestion, SpecialCell,
  │           │                   getItem, setItem, STORAGE_KEYS
  │           │
  │           ИСПОЛЬЗУЕТСЯ В:
  │           ├── Home.tsx          (initAppData, getAppData, onAppDataChange)
  │           ├── header.tsx        (getAppData)
  │           ├── player-setup.tsx  (setAppData)
  │           ├── player.tsx        (getAppData, onAppDataChange)
  │           ├── use-answer-submit (setAppData)
  │           ├── use-question-timer(setAppData)
  │           ├── use-final-round   (setAppData)
  │           ├── use-dev-panel     (setAppData, onAppDataChange)
  │           └── RoundResults.tsx  (setAppData)
  │
  └── export { loadGameData }
        └── load-game-data.ts
              ИМПОРТ ← @/shared: GameData, data, getItem, setItem, STORAGE_KEYS
              │
              ИСПОЛЬЗУЕТСЯ В:
              ├── Home.tsx          (loadGameData — инициализация)
              ├── VictoryTable.tsx  (loadGameData — данные раунда)
              └── EditorPage.tsx    (loadGameData — загрузка для редактора)
```

### 4.2 character

```
character/index.ts [BARREL]
  ├── export { CHARACTER_BUILDERS, CHARACTER_COUNT }
  │     └── portraits/index.ts [BARREL]
  │           ├── hero.ts      ← @/shared (fill,bmp,darken,lighten) + ./constants
  │           ├── hipster.ts   ← @/shared (fill,bmp,darken,lighten) + ./constants
  │           ├── athlete.ts   ← @/shared (fill,bmp,darken,lighten) + ./constants
  │           ├── scientist.ts ← @/shared (fill,darken,lighten) + ./constants
  │           ├── punk.ts      ← @/shared (fill,bmp,darken) + ./constants
  │           ├── princess.ts  ← @/shared (fill,bmp,darken,lighten) + ./constants
  │           ├── geek.ts      ← @/shared (fill,bmp,darken) + ./constants
  │           └── mystic.ts    ← @/shared (fill,bmp,darken) + ./constants
  │
  │     CHARACTER_COUNT ИСПОЛЬЗУЕТСЯ В:
  │     └── character-carousel.tsx
  │
  ├── export { buildHat }
  │     └── hats/index.ts [BARREL]
  │           ├── none.ts       ← @/shared (Pixel)
  │           ├── cap.ts        ← @/shared (fill, darken, Pixel)
  │           ├── beanie.ts     ← @/shared (fill, bmp, darken, Pixel)
  │           ├── crown.ts      ← @/shared (fill, bmp, Pixel)
  │           ├── headphones.ts ← @/shared (fill, Pixel)
  │           ├── bandana.ts    ← @/shared (fill, bmp, darken, Pixel)
  │           └── tophat.ts     ← @/shared (fill, Pixel)
  │
  │     buildHat ИСПОЛЬЗУЕТСЯ В:
  │     └── builder-pixels.ts (единственный потребитель)
  │
  ├── export { buildAccessory }
  │     └── accessories/index.ts [BARREL]
  │           ├── none.ts       ← @/shared (Pixel)
  │           ├── glasses.ts    ← @/shared (fill, Pixel)
  │           ├── sunglasses.ts ← @/shared (fill, Pixel)
  │           ├── earrings.ts   ← @/shared (fill, Pixel)
  │           ├── scarf.ts      ← @/shared (fill, bmp, Pixel)
  │           ├── mask.ts       ← @/shared (fill, Pixel)
  │           └── chain.ts      ← @/shared (fill, bmp, Pixel)
  │
  │     buildAccessory ИСПОЛЬЗУЕТСЯ В:
  │     └── builder-pixels.ts (единственный потребитель)
  │
  └── export { buildCharacterPixels }
        └── builder-pixels.ts
              ИМПОРТ ← @/shared (CharacterConfig, Pixel)
              ИМПОРТ ← ./portraits (CHARACTER_BUILDERS)
              ИМПОРТ ← ./hats (buildHat)
              ИМПОРТ ← ./accessories (buildAccessory)

              buildCharacterPixels ИСПОЛЬЗУЕТСЯ В:
              ├── player.tsx             (аватар игрока на табло)
              ├── catinpoke-screen.tsx   (аватар при выборе)
              ├── auction-player-cards.tsx(аватар в аукционе)
              ├── customizer-panel.tsx   (превью персонажа)
              ├── player-card.tsx        (карусель карточки)
              ├── FinalEligibility.tsx   (аватары допущенных)
              ├── FinalBetting.tsx       (аватар при ставке)
              ├── FinalReadiness.tsx     (аватар при готовности)
              ├── FinalReveal.tsx        (аватар при раскрытии)
              ├── FinalWinner.tsx        (аватар победителя)
              └── RoundResults.tsx       (аватары в таблице)
```

### 4.3 question-modal

```
question-modal/index.ts [BARREL]
  ├── export { QuestionModal }
  │     └── ui/modal.tsx
  │           ИМПОРТ ← @/shared (Progress, getItem, STORAGE_KEYS, AppData)
  │           ИМПОРТ ← lib/question-storage (getQuestionData)
  │           ИМПОРТ ← lib/use-question-timer
  │           ИМПОРТ ← lib/use-keyboard-capture
  │           ИМПОРТ ← lib/use-answer-submit
  │           ИМПОРТ ← lib/use-modal-state
  │           ИМПОРТ ← ui/modal-backdrop
  │           ИМПОРТ ← ui/question-display
  │           ИМПОРТ ← ui/answer-form
  │           ИМПОРТ ← ui/catinpoke-screen
  │           ИМПОРТ ← ui/auction-screen
  │
  │           QuestionModal ИСПОЛЬЗУЕТСЯ В:
  │           └── Home.tsx (единственный потребитель)
  │
  ├── export { getActiveQuestion, setActiveQuestion, onQuestionChange,
  │            getQuestionData, getCatInPokeData, markQuestionAnswered,
  │            markCatUsed }
  │     └── lib/question-storage.ts
  │           ИМПОРТ ← @/shared (ActiveQuestion, Question, GameData,
  │           │                   AppData, CatInPoke, getItem, setItem,
  │           │                   STORAGE_KEYS)
  │           │
  │           ИСПОЛЬЗУЕТСЯ В:
  │           ├── modal.tsx            (getQuestionData)
  │           ├── use-modal-state.ts   (getActiveQuestion, setActiveQuestion,
  │           │                         onQuestionChange, getCatInPokeData)
  │           ├── use-keyboard-capture (getActiveQuestion, setActiveQuestion)
  │           ├── use-answer-submit    (getActiveQuestion, setActiveQuestion,
  │           │                         markQuestionAnswered, markCatUsed)
  │           ├── use-question-timer   (setActiveQuestion, markQuestionAnswered,
  │           │                         markCatUsed)
  │           ├── vicTable.tsx         (setActiveQuestion)
  │           ├── player.tsx           (getActiveQuestion, onQuestionChange)
  │           └── use-dev-panel.ts     (onQuestionChange)
  │
  └── export { useQuestionTimer }
        └── lib/use-question-timer.ts
              ИМПОРТ ← @/shared (ActiveQuestion, getItem, setItem,
              │                   STORAGE_KEYS, PlayerData)
              ИМПОРТ ← @/entities/game (setAppData)
              ИМПОРТ ← ./question-storage (setActiveQuestion,
              │                             markQuestionAnswered, markCatUsed)
              │
              ИСПОЛЬЗУЕТСЯ В:
              └── modal.tsx (единственный потребитель)

  Внутренние файлы (не экспортируются через barrel):
  │
  ├── lib/use-modal-state.ts
  │     ИМПОРТ ← @/shared (getItem, STORAGE_KEYS, PlayerData, AppData)
  │     ИМПОРТ ← ./question-storage
  │     ИСПОЛЬЗУЕТСЯ В: modal.tsx
  │
  ├── lib/use-keyboard-capture.ts
  │     ИМПОРТ ← @/shared (getItem, STORAGE_KEYS, PlayerData)
  │     ИМПОРТ ← ./question-storage
  │     ИСПОЛЬЗУЕТСЯ В: modal.tsx
  │
  ├── lib/use-answer-submit.ts
  │     ИМПОРТ ← @/shared (getItem, setItem, STORAGE_KEYS, checkAnswer,
  │     │                   PlayerData, Question)
  │     ИМПОРТ ← @/entities (setAppData)       ← кросс-entity!
  │     ИМПОРТ ← ./question-storage
  │     ИСПОЛЬЗУЕТСЯ В: modal.tsx
  │
  ├── lib/auction-types.ts
  │     ИМПОРТ ← @/shared (PlayerData)
  │     ИСПОЛЬЗУЕТСЯ В: auction-utils, use-auction, auction-bidding-panel,
  │                      auction-player-cards
  │
  ├── lib/auction-utils.ts
  │     ИМПОРТ ← @/shared (PlayerData)
  │     ИМПОРТ ← ./auction-types
  │     ИСПОЛЬЗУЕТСЯ В: use-auction
  │
  ├── lib/use-auction.ts
  │     ИМПОРТ ← @/shared (getItem, setItem, removeItem, STORAGE_KEYS)
  │     ИМПОРТ ← ./auction-types
  │     ИМПОРТ ← ./auction-utils
  │     ИСПОЛЬЗУЕТСЯ В: auction-screen.tsx
  │
  ├── ui/modal-backdrop.tsx
  │     ИМПОРТ ← react (ReactNode)
  │     ИСПОЛЬЗУЕТСЯ В: modal.tsx
  │
  ├── ui/question-display.tsx
  │     ИМПОРТ: нет
  │     ИСПОЛЬЗУЕТСЯ В: modal.tsx
  │
  ├── ui/answer-form.tsx
  │     ИМПОРТ ← @/shared (getItem, STORAGE_KEYS, PlayerData)
  │     ИСПОЛЬЗУЕТСЯ В: modal.tsx
  │
  ├── ui/catinpoke-screen.tsx
  │     ИМПОРТ ← @/shared (PixelSVG, PlayerData)
  │     ИМПОРТ ← @/entities/character (buildCharacterPixels) ← кросс-entity!
  │     ИСПОЛЬЗУЕТСЯ В: modal.tsx
  │
  ├── ui/auction-screen.tsx
  │     ИМПОРТ ← @/shared (PlayerData)
  │     ИМПОРТ ← ../lib/use-auction
  │     ИМПОРТ ← ./auction-player-cards
  │     ИМПОРТ ← ./auction-bidding-panel
  │     ИСПОЛЬЗУЕТСЯ В: modal.tsx
  │
  ├── ui/auction-bidding-panel.tsx
  │     ИМПОРТ ← @/shared (PlayerData)
  │     ИМПОРТ ← ../lib/auction-types (AuctionState)
  │     ИСПОЛЬЗУЕТСЯ В: auction-screen.tsx
  │
  └── ui/auction-player-cards.tsx
        ИМПОРТ ← @/shared (PixelSVG, PlayerData)
        ИМПОРТ ← @/entities/character (buildCharacterPixels) ← кросс-entity!
        ИМПОРТ ← ../lib/auction-types (AuctionState)
        ИСПОЛЬЗУЕТСЯ В: auction-screen.tsx
```

### 4.4 victorine

```
victorine/index.ts [BARREL]
  ├── export { Player }
  │     └── ui/player.tsx
  │           ИМПОРТ ← @/shared (PixelSVG, PlayerData)
  │           ИМПОРТ ← @/entities (buildCharacterPixels, getAppData,
  │           │                     onAppDataChange, getActiveQuestion,
  │           │                     onQuestionChange)
  │           ИМПОРТ ← ../lib/showKey
  │           ИСПОЛЬЗУЕТСЯ В: VictoryTable.tsx
  │
  ├── export { BaseTable }
  │     └── ui/vicTable.tsx
  │           ИМПОРТ ← @/shared (Round, SpecialCell, getItem,
  │           │                   Table, TableBody, TableCell,
  │           │                   TableHeader, TableRow)
  │           ИМПОРТ ← @/entities/question-modal (setActiveQuestion)
  │           │                                    ← кросс-entity!
  │           ИСПОЛЬЗУЕТСЯ В: VictoryTable.tsx
  │
  ├── export { showKey }
  │     └── lib/showKey.ts
  │           ИМПОРТ ← @/shared (PlayerData)
  │           ИСПОЛЬЗУЕТСЯ В: player.tsx, player-card-actions.tsx
  │
  └── export { createDefaultPlayers }
        └── lib/create-default-players.ts
              ИМПОРТ ← @/shared (DEFAULT_CHARACTER_CONFIG, SHIRT_COLORS,
              │                   DEFAULT_PLAYER_COUNT, getKeysForCount,
              │                   PlayerData)
              ИСПОЛЬЗУЕТСЯ В: player-setup.tsx
```

### 4.5 final-round

```
final-round/index.ts [BARREL]
  ├── export { getFinalData, setFinalData, onFinalChange, initFinalRound }
  │     └── lib/final-storage.ts
  │           ИМПОРТ ← @/shared (FinalRoundData, PlayerData,
  │           │                   getItem, setItem, STORAGE_KEYS)
  │           ИСПОЛЬЗУЕТСЯ В: use-final-round.ts
  │
  ├── export { useFinalRound }
  │     └── lib/use-final-round.ts
  │           ИМПОРТ ← @/shared (FinalRoundData, PlayerData, GameData,
  │           │                   getItem, setItem, removeItem, STORAGE_KEYS)
  │           ИМПОРТ ← @/entities/game (setAppData)  ← кросс-entity!
  │           ИМПОРТ ← ./final-storage
  │           ИСПОЛЬЗУЕТСЯ В: FinalRound.tsx (widget)
  │
  └── export { useFinalTimer }
        └── lib/use-final-timer.ts
              ИМПОРТ: react только (нет проектных импортов)
              ИСПОЛЬЗУЕТСЯ В: FinalAnswering.tsx
```

---

# 5. FEATURES — ДЕТАЛЬНЫЙ ГРАФ

```
features/index.ts [BARREL]
  ├── export * from './theme-toggle'
  │     └── index.ts → export { ModeToggle } from './ui/mode-toggle'
  │           └── mode-toggle.tsx
  │                 ИМПОРТ ← lucide-react (Moon, Sun)
  │                 ИМПОРТ ← next-themes (useTheme)
  │                 ИМПОРТ ← @/shared (Button, DropdownMenu,
  │                 │                   DropdownMenuContent,
  │                 │                   DropdownMenuItem,
  │                 │                   DropdownMenuTrigger)
  │                 ИСПОЛЬЗУЕТСЯ В: header.tsx (widget)
  │
  ├── export * from './character-customizer'
  │     └── index.ts
  │           ├── export { HAT_OPTIONS, ACCESSORY_OPTIONS }
  │           │     └── lib/options.ts
  │           │           ИМПОРТ ← @/shared (HatType, AccessoryType) [type-only]
  │           │           ИСПОЛЬЗУЕТСЯ В: customizer-panel.tsx
  │           │
  │           └── export { PlayerCard }
  │                 └── ui/player-card.tsx
  │                       ИМПОРТ ← @/shared (validateName, MIN_NAME_LENGTH,
  │                       │                   MAX_NAME_LENGTH, CharacterConfig,
  │                       │                   PlayerData)
  │                       ИМПОРТ ← @/entities (buildCharacterPixels)
  │                       ИМПОРТ ← ./character-carousel
  │                       ИМПОРТ ← ./customizer-panel
  │                       ИМПОРТ ← ./player-card-actions
  │                       ИМПОРТ ← ./locked-badge
  │                       ИСПОЛЬЗУЕТСЯ В: player-setup.tsx (widget)
  │
  │     Внутренние компоненты:
  │     │
  │     ├── ui/character-carousel.tsx
  │     │     ИМПОРТ ← @/shared (PixelSVG, Pixel)
  │     │     ИМПОРТ ← @/entities (CHARACTER_COUNT)
  │     │     ИСПОЛЬЗУЕТСЯ В: player-card.tsx
  │     │
  │     ├── ui/customizer-panel.tsx
  │     │     ИМПОРТ ← @/shared (PixelSVG, SKIN_COLORS, SHIRT_COLORS,
  │     │     │                   CharacterConfig)
  │     │     ИМПОРТ ← @/entities/character (buildCharacterPixels)
  │     │     ИМПОРТ ← ../lib/options (HAT_OPTIONS, ACCESSORY_OPTIONS)
  │     │     ИМПОРТ ← ./section
  │     │     ИМПОРТ ← ./color-swatch
  │     │     ИМПОРТ ← ./opt-btn
  │     │     ИСПОЛЬЗУЕТСЯ В: player-card.tsx
  │     │
  │     ├── ui/player-card-actions.tsx
  │     │     ИМПОРТ ← @/shared (PlayerData)
  │     │     ИМПОРТ ← @/entities (showKey)
  │     │     ИСПОЛЬЗУЕТСЯ В: player-card.tsx
  │     │
  │     ├── ui/locked-badge.tsx     (нет импортов)
  │     │     ИСПОЛЬЗУЕТСЯ В: player-card.tsx
  │     │
  │     ├── ui/color-swatch.tsx     (нет импортов)
  │     │     ИСПОЛЬЗУЕТСЯ В: customizer-panel.tsx
  │     │
  │     ├── ui/section.tsx          (нет импортов)
  │     │     ИСПОЛЬЗУЕТСЯ В: customizer-panel.tsx
  │     │
  │     └── ui/opt-btn.tsx          (нет импортов)
  │           ИСПОЛЬЗУЕТСЯ В: customizer-panel.tsx
  │
  └── export * from './dev-mode'
        └── index.ts
              ├── export { useDevMode }
              │     └── lib/use-dev-mode.ts
              │           ИМПОРТ ← @/shared (getItem, setItem)
              │           ИСПОЛЬЗУЕТСЯ В: Home.tsx
              │
              └── export { DevPanel }
                    └── ui/DevPanel.tsx
                          ИМПОРТ ← ../lib/use-dev-panel
                          ИСПОЛЬЗУЕТСЯ В: Home.tsx

              Внутренний:
              └── lib/use-dev-panel.ts
                    ИМПОРТ ← @/shared (AppData, PlayerData, GameData,
                    │                   ActiveQuestion, getItem, setItem,
                    │                   STORAGE_KEYS)
                    ИМПОРТ ← @/entities/game (setAppData, onAppDataChange)
                    ИМПОРТ ← @/entities/question-modal (onQuestionChange)
                    ИСПОЛЬЗУЕТСЯ В: DevPanel.tsx
```

---

# 6. WIDGETS — ДЕТАЛЬНЫЙ ГРАФ

```
widgets/index.ts [BARREL]
  ├── export * from './player-setup'    → PlayerSetup
  ├── export * from './header'          → Header
  ├── export * from './Victory-table'   → VictoryTable
  ├── export * from './round-results'   → RoundResults
  └── export * from './final-round'     → FinalRound
```

Детали каждого виджета описаны в секции 1 (общая архитектура) выше.

---

# 7. VIEWS — ДЕТАЛЬНЫЙ ГРАФ

```
views/home/index.ts [BARREL]
  └── export { default as Home } from './ui/Home'
        └── Home.tsx
              ИМПОРТ ← react (useState, useEffect)
              ИМПОРТ ← @/shared (RoundState)
              ИМПОРТ ← @/entities (loadGameData, initAppData, getAppData,
              │                     onAppDataChange, QuestionModal)
              ИМПОРТ ← @/widgets (PlayerSetup, VictoryTable, FinalRound)
              ИМПОРТ ← @/features (useDevMode, DevPanel)
              │
              ИСПОЛЬЗУЕТСЯ В: app/page.tsx

views/stats/index.ts [BARREL]
  └── export { default as StatsPage } from './ui/StatsPage'
        └── StatsPage.tsx
              ИМПОРТ ← react (useState, useEffect)
              ИМПОРТ ← next/link (Link)
              ИМПОРТ ← @/shared (AppData, Table, TableHeader, TableBody,
              │          TableHead, TableRow, TableCell, getItem, removeItem,
              │          STORAGE_KEYS, GameLayout, GameButton)
              │
              ИСПОЛЬЗУЕТСЯ В: app/static/page.tsx

views/editor/index.ts [BARREL]
  └── export { default as EditorPage } from './ui/EditorPage'
        └── EditorPage.tsx
              ИМПОРТ ← react (useState, useEffect, useCallback)
              ИМПОРТ ← next/navigation (useRouter)
              ИМПОРТ ← next/link (Link)
              ИМПОРТ ← @/shared (GameData, getItem, setItem, STORAGE_KEYS, RoundState)
              ИМПОРТ ← @/entities (loadGameData, getAppData)
              ИМПОРТ ← ../lib (exportGameData, importGameData)
              ИМПОРТ ← ./EditorToolbar, ./PackPreview, ./PackEditor, ./SavedPacks
              │
              ИСПОЛЬЗУЕТСЯ В: app/editor/page.tsx

        └── EditorToolbar.tsx
              ИМПОРТ ← react (useRef)
              ИСПОЛЬЗУЕТСЯ В: EditorPage.tsx

        └── PackEditor.tsx
              ИМПОРТ ← react (useState)
              ИМПОРТ ← @/shared (GameData)
              ИМПОРТ ← ../lib (updateRoundName)
              ИМПОРТ ← ./ThemeEditor, ./CatsEditor, ./FinalEditor
              ИСПОЛЬЗУЕТСЯ В: EditorPage.tsx

        └── ThemeEditor.tsx
              ИМПОРТ ← @/shared (GameData)
              ИМПОРТ ← ../lib (updateThemeName, updateQuestion)
              ИСПОЛЬЗУЕТСЯ В: PackEditor.tsx

        └── CatsEditor.tsx
              ИМПОРТ ← @/shared (GameData)
              ИМПОРТ ← ../lib (updateCat)
              ИСПОЛЬЗУЕТСЯ В: PackEditor.tsx

        └── FinalEditor.tsx
              ИМПОРТ ← @/shared (GameData)
              ИМПОРТ ← ../lib (updateFinal)
              ИСПОЛЬЗУЕТСЯ В: PackEditor.tsx

        └── PackPreview.tsx
              ИМПОРТ ← react (useState)
              ИМПОРТ ← @/shared (GameData)
              ИСПОЛЬЗУЕТСЯ В: EditorPage.tsx

        └── SavedPacks.tsx
              ИМПОРТ ← react (useState, useEffect)
              ИМПОРТ ← @/shared (GameData, getItem, setItem, STORAGE_KEYS)
              ИСПОЛЬЗУЕТСЯ В: EditorPage.tsx

views/editor/lib/index.ts [BARREL]
  └── export { validateGameData, isValidGameData } from './validate-game-data'
  └── export { exportGameData } from './export-game-data'
  └── export { importGameData } from './import-game-data'
  └── export { updateRoundName, updateThemeName, updateQuestion,
  │            updateCat, updateFinal } from './update-game-data'

        └── validate-game-data.ts
              ИМПОРТ ← @/shared (GameData)
              ИСПОЛЬЗУЕТСЯ В: import-game-data.ts

        └── export-game-data.ts
              ИМПОРТ ← @/shared (GameData, getItem, STORAGE_KEYS)
              ИСПОЛЬЗУЕТСЯ В: EditorPage.tsx

        └── import-game-data.ts
              ИМПОРТ ← @/shared (setItem, STORAGE_KEYS)
              ИМПОРТ ← ./validate-game-data (validateGameData)
              ИСПОЛЬЗУЕТСЯ В: EditorPage.tsx

        └── update-game-data.ts
              ИМПОРТ ← @/shared (GameData, CatInPoke)
              ИСПОЛЬЗУЕТСЯ В: PackEditor.tsx, ThemeEditor.tsx,
                               CatsEditor.tsx, FinalEditor.tsx
```

---

# 8. APP — ДЕТАЛЬНЫЙ ГРАФ

```
app/page.tsx
  ИМПОРТ ← @/views/home (Home)
  ИСПОЛЬЗУЕТСЯ В: Next.js App Router (корневая страница '/')

app/editor/page.tsx
  ИМПОРТ ← @/views/editor (EditorPage)
  ИСПОЛЬЗУЕТСЯ В: Next.js App Router (страница '/editor')

app/static/page.tsx
  ИМПОРТ ← @/views/stats (StatsPage)
  ИСПОЛЬЗУЕТСЯ В: Next.js App Router (страница '/static')

app/layout.tsx
  ИМПОРТ ← next (Metadata)
  ИМПОРТ ← next/font/google (Outfit)
  ИМПОРТ ← ./globals.css
  ИМПОРТ ← @/shared (ThemeProvider)
  ИМПОРТ ← @/widgets (Header)
  ИСПОЛЬЗУЕТСЯ В: Next.js App Router (корневой layout)

app/globals.css
  ИМПОРТ ← tailwindcss
  ИМПОРТ ← tw-animate-css
  ИМПОРТ ← shadcn стили (@import url)
  ИСПОЛЬЗУЕТСЯ В: layout.tsx
```

---

# 9. МАТРИЦА ЗАВИСИМОСТЕЙ

Каждая ячейка показывает: **файл-источник → файл-потребитель**

## 9.1 Кто от кого зависит (→ = «импортирует из»)

### Storage-utils.ts → (листовой файл, нет зависимостей)

```
Storage-utils.ts
  └── ПОТРЕБИТЕЛИ:
      ├── game-storage.ts
      ├── load-game-data.ts
      ├── question-storage.ts
      ├── final-storage.ts
      ├── use-auction.ts
      ├── use-keyboard-capture.ts
      ├── use-modal-state.ts
      ├── use-answer-submit.ts
      ├── use-question-timer.ts
      ├── use-final-round.ts
      ├── use-dev-mode.ts
      ├── use-dev-panel.ts
      ├── player-setup.tsx
      ├── VictoryTable.tsx
      ├── answer-form.tsx
      ├── modal.tsx
      ├── FinalRound.tsx
      ├── FinalReveal.tsx
      ├── StatsPage.tsx
      ├── EditorPage.tsx
      ├── SavedPacks.tsx
      ├── export-game-data.ts
      └── import-game-data.ts
      (23 файла)
```

### pixel-utils.ts → (листовой файл)

```
pixel-utils.ts
  └── ПОТРЕБИТЕЛИ (через @/shared barrel):
      ├── pixel-svg.tsx         (Pixel тип)
      ├── score-table.tsx       (Pixel тип)
      ├── builder-pixels.ts     (Pixel тип)
      ├── constants.ts          (Pixel тип)
      ├── character-carousel.tsx(Pixel тип)
      ├── hero.ts               (fill, bmp, darken, lighten)
      ├── hipster.ts            (fill, bmp, darken, lighten)
      ├── athlete.ts            (fill, bmp, darken, lighten)
      ├── scientist.ts          (fill, darken, lighten)
      ├── punk.ts               (fill, bmp, darken)
      ├── princess.ts           (fill, bmp, darken, lighten)
      ├── geek.ts               (fill, bmp, darken)
      ├── mystic.ts             (fill, bmp, darken)
      ├── cap.ts                (fill, darken)
      ├── beanie.ts             (fill, bmp, darken)
      ├── crown.ts              (fill, bmp)
      ├── headphones.ts         (fill)
      ├── bandana.ts            (fill, bmp, darken)
      ├── tophat.ts             (fill)
      ├── glasses.ts            (fill)
      ├── sunglasses.ts         (fill)
      ├── earrings.ts           (fill)
      ├── scarf.ts              (fill, bmp)
      ├── mask.ts               (fill)
      ├── chain.ts              (fill, bmp)
      ├── hats/none.ts          (Pixel тип)
      └── accessories/none.ts   (Pixel тип)
      (27 файлов)
```

### builder-pixels.ts — центральный хаб

```
builder-pixels.ts
  ЗАВИСИТ ОТ:
  ├── @/shared          → CharacterConfig, Pixel
  ├── ./portraits       → CHARACTER_BUILDERS (8 портретов)
  ├── ./hats            → buildHat (7 шляп)
  └── ./accessories     → buildAccessory (7 аксессуаров)

  ПОТРЕБИТЕЛИ (buildCharacterPixels):
  ├── player.tsx               (entities/victorine)
  ├── catinpoke-screen.tsx     (entities/question-modal)
  ├── auction-player-cards.tsx (entities/question-modal)
  ├── customizer-panel.tsx     (features/character-customizer)
  ├── player-card.tsx          (features/character-customizer)
  ├── FinalEligibility.tsx     (widgets/final-round)
  ├── FinalBetting.tsx         (widgets/final-round)
  ├── FinalReadiness.tsx       (widgets/final-round)
  ├── FinalReveal.tsx          (widgets/final-round)
  ├── FinalWinner.tsx          (widgets/final-round)
  └── RoundResults.tsx         (widgets/round-results)
  (11 файлов)
```

### modal.tsx — самый «жирный» по количеству импортов

```
modal.tsx
  ЗАВИСИТ ОТ (11 файлов):
  ├── @/shared           → Progress, getItem, STORAGE_KEYS, useTts, AppData
  ├── question-storage   → getQuestionData
  ├── use-question-timer → useQuestionTimer
  ├── use-keyboard-capture → useKeyboardCapture
  ├── use-answer-submit  → useAnswerSubmit
  ├── use-modal-state    → useModalState
  ├── modal-backdrop     → ModalBackdrop
  ├── question-display   → QuestionDisplay
  ├── answer-form        → AnswerForm
  ├── catinpoke-screen   → CatInPokeScreen
  └── auction-screen     → AuctionScreen
```

---

# 10. КРОСС-СЛОЙНЫЕ И НЕОБЫЧНЫЕ ЗАВИСИМОСТИ

## 10.1 Кросс-entity зависимости (entity → entity)

По правилам FSD, entity может импортировать из другой entity только через barrel.

| Источник | Цель | Что импортирует | Статус |
|---|---|---|---|
| `victorine/ui/vicTable.tsx` | `@/entities/question-modal` | `setActiveQuestion` | Прямой кросс-entity |
| `victorine/ui/player.tsx` | `@/entities` (barrel) | `buildCharacterPixels`, `getAppData`, `onAppDataChange`, `getActiveQuestion`, `onQuestionChange` | Через корневой barrel |
| `question-modal/ui/catinpoke-screen.tsx` | `@/entities/character` | `buildCharacterPixels` | Прямой кросс-entity |
| `question-modal/ui/auction-player-cards.tsx` | `@/entities/character` | `buildCharacterPixels` | Прямой кросс-entity |
| `question-modal/lib/use-answer-submit.ts` | `@/entities` (barrel) | `setAppData` | Через корневой barrel |
| `question-modal/lib/use-question-timer.ts` | `@/entities/game` | `setAppData` | Прямой кросс-entity |
| `final-round/lib/use-final-round.ts` | `@/entities/game` | `setAppData` | Прямой кросс-entity |

## 10.2 Самоссылка в widgets

| Источник | Цель | Что импортирует |
|---|---|---|
| `VictoryTable.tsx` | `@/widgets` (собственный barrel) | `RoundResults` |

## 10.3 Feature → Entity прямые импорты (без barrel)

| Источник | Цель | Что импортирует |
|---|---|---|
| `customizer-panel.tsx` | `@/entities/character` | `buildCharacterPixels` |
| `use-dev-panel.ts` | `@/entities/game` | `setAppData`, `onAppDataChange` |
| `use-dev-panel.ts` | `@/entities/question-modal` | `onQuestionChange` |

---

# 11. ЦЕПОЧКИ ЗАВИСИМОСТЕЙ

## 11.1 Полный путь: клик на ячейку табло → ответ на вопрос

```
vicTable.tsx
  │ onClick на ячейку
  ▼
setActiveQuestion() ← question-storage.ts
  │ пишет в localStorage['Active-question']
  │ отправляет CustomEvent('question-change')
  ▼
modal.tsx (слушает через useModalState → onQuestionChange)
  │ читает вопрос через getQuestionData()
  ▼
useQuestionTimer() запускает таймер
  │
  ├── Если questionType === 'catinpoke':
  │     └── CatInPokeScreen.tsx (выбор игрока, ставка)
  │           └── builder-pixels.ts → portraits/* → hats/* → accessories/*
  │
  ├── Если questionType === 'auction':
  │     └── AuctionScreen.tsx
  │           ├── useAuction() → auction-utils.ts → auction-types.ts
  │           ├── AuctionPlayerCards.tsx → builder-pixels.ts
  │           └── AuctionBiddingPanel.tsx
  │
  └── Обычный вопрос:
        ├── QuestionDisplay.tsx (показ текста)
        │
        ├── useKeyboardCapture() (ловит нажатие A/K/Space)
        │     └── question-storage.ts (setActiveQuestion → activePlayer)
        │
        └── AnswerForm.tsx (ведущий вводит ответ)
              └── useAnswerSubmit()
                    ├── question-storage.ts (markQuestionAnswered)
                    ├── game-storage.ts (setAppData → answeredQuestions)
                    └── localStorage['player-setup'] (обновление баланса)
                          │
                          ▼
                    CustomEvent('appdata-change')
                          │
                    VictoryTable.tsx перерисовывается
                    player.tsx обновляет баланс
```

## 11.2 Полный путь: финальный раунд

```
Home.tsx
  │ round === 'final'
  ▼
FinalRound.tsx (widget)
  │ useFinalRound() ← use-final-round.ts
  │                   ← final-storage.ts
  │                   ← @/entities/game (setAppData)
  ▼
Фазы (в порядке переключения):

1. FinalEligibility.tsx
   │ показывает допущенных (balance > 0)
   │ ИМПОРТ ← buildCharacterPixels, PixelSVG
   ▼
2. FinalTheme.tsx
   │ показывает тему финального вопроса
   │ ИМПОРТ ← GameLayout, GameButton
   ▼
3. FinalBetting.tsx (для каждого игрока по очереди)
   │ ввод секретной ставки, передача устройства
   │ ИМПОРТ ← buildCharacterPixels, PixelSVG
   ▼
4. FinalReadiness.tsx (для каждого игрока)
   │ подтверждение готовности
   │ ИМПОРТ ← buildCharacterPixels, PixelSVG
   ▼
5. FinalAnswering.tsx
   │ ввод ответа + 60-секундный таймер
   │ useFinalTimer() ← use-final-timer.ts
   │ ИМПОРТ ← Progress, GameLayout, GameButton
   ▼
6. FinalReveal.tsx (для каждого игрока)
   │ раскрытие ответов + правильный/неправильный
   │ ИМПОРТ ← buildCharacterPixels, PixelSVG, FinalRoundData
   ▼
7. FinalWinner.tsx
   │ финальная таблица с победителем
   │ ИМПОРТ ← buildCharacterPixels, ScoreTable
   │
   └──→ setAppData('round', 'results')
```

## 11.3 Полный путь: создание персонажа

```
player-setup.tsx (widget)
  │ createDefaultPlayers() ← create-default-players.ts
  │                          ← @/shared (DEFAULT_CHARACTER_CONFIG,
  │                                       SHIRT_COLORS, DEFAULT_PLAYER_COUNT,
  │                                       getKeysForCount)
  ▼
PlayerCard.tsx (feature)
  │ ИМПОРТ ← buildCharacterPixels, validateName
  │
  ├── CharacterCarousel.tsx
  │     ИМПОРТ ← PixelSVG, CHARACTER_COUNT
  │     └── PixelSVG
  │           └── pixel-svg.tsx
  │                 └── Pixel (тип из pixel-utils.ts)
  │
  ├── CustomizerPanel.tsx
  │     ИМПОРТ ← buildCharacterPixels, PixelSVG
  │     ИМПОРТ ← SKIN_COLORS, SHIRT_COLORS
  │     ИМПОРТ ← HAT_OPTIONS, ACCESSORY_OPTIONS (← options.ts)
  │     │
  │     ├── Section.tsx     (нет импортов)
  │     ├── ColorSwatch.tsx (нет импортов)
  │     └── OptBtn.tsx      (нет импортов)
  │
  ├── PlayerCardActions.tsx
  │     ИМПОРТ ← PlayerData, showKey
  │     └── showKey.ts ← @/shared (PlayerData)
  │
  └── LockedBadge.tsx (нет импортов)
  │
  └──→ onConfirm → setItem('player-setup', players)
                  → setAppData('round', 'round-1')
```

---

# 12. ОБРАТНЫЙ ИНДЕКС: «КТО ИСПОЛЬЗУЕТ ЭТУ ФУНКЦИЮ»

| Функция / компонент | Определён в | Используется в |
|---|---|---|
| `getItem()` | Storage-utils.ts | game-storage, load-game-data, question-storage, use-auction, use-keyboard-capture, use-modal-state, use-answer-submit, use-question-timer, use-final-round, final-storage, use-dev-mode, use-dev-panel, player-setup, VictoryTable, answer-form, modal, FinalRound, FinalReveal, StatsPage, EditorPage, SavedPacks, export-game-data |
| `setItem()` | Storage-utils.ts | game-storage, load-game-data, question-storage, use-auction, use-answer-submit, use-question-timer, use-final-round, final-storage, use-dev-mode, use-dev-panel, player-setup, EditorPage, SavedPacks, import-game-data |
| `removeItem()` | Storage-utils.ts | use-auction, use-final-round, game-storage, StatsPage |
| `setAppData()` | game-storage.ts | player-setup, use-answer-submit, use-question-timer, use-final-round, use-dev-panel, RoundResults |
| `getAppData()` | game-storage.ts | Home, header, player, EditorPage |
| `initAppData()` | game-storage.ts | Home |
| `onAppDataChange()` | game-storage.ts | Home, VictoryTable, player, use-dev-panel |
| `loadGameData()` | load-game-data.ts | Home, VictoryTable, EditorPage |
| `setActiveQuestion()` | question-storage.ts | vicTable, use-keyboard-capture, use-modal-state, use-answer-submit, use-question-timer |
| `getActiveQuestion()` | question-storage.ts | use-keyboard-capture, use-modal-state, player |
| `onQuestionChange()` | question-storage.ts | VictoryTable, player, use-dev-panel |
| `markQuestionAnswered()` | question-storage.ts | use-answer-submit, use-question-timer |
| `markCatUsed()` | question-storage.ts | use-answer-submit, use-question-timer |
| `getQuestionData()` | question-storage.ts | modal |
| `getCatInPokeData()` | question-storage.ts | use-modal-state |
| `buildCharacterPixels()` | builder-pixels.ts | player, catinpoke-screen, auction-player-cards, customizer-panel, player-card, FinalEligibility, FinalBetting, FinalReadiness, FinalReveal, FinalWinner, RoundResults |
| `CHARACTER_COUNT` | portraits/index.ts | character-carousel |
| `CHARACTER_BUILDERS` | portraits/index.ts | builder-pixels |
| `buildHat()` | hats/index.ts | builder-pixels |
| `buildAccessory()` | accessories/index.ts | builder-pixels |
| `showKey()` | showKey.ts | player, player-card-actions |
| `createDefaultPlayers()` | create-default-players.ts | player-setup |
| `initFinalRound()` | final-storage.ts | use-final-round |
| `getFinalData()` | final-storage.ts | use-final-round |
| `setFinalData()` | final-storage.ts | use-final-round |
| `onFinalChange()` | final-storage.ts | use-final-round |
| `useFinalRound()` | use-final-round.ts | FinalRound (widget) |
| `useFinalTimer()` | use-final-timer.ts | FinalAnswering |
| `useQuestionTimer()` | use-question-timer.ts | modal |
| `useKeyboardCapture()` | use-keyboard-capture.ts | modal |
| `useAnswerSubmit()` | use-answer-submit.ts | modal |
| `useModalState()` | use-modal-state.ts | modal |
| `useAuction()` | use-auction.ts | auction-screen |
| `useDevMode()` | use-dev-mode.ts | Home |
| `useDevPanel()` | use-dev-panel.ts | DevPanel |
| `validateName()` | validate-name.ts | player-card |
| `checkAnswer()` | check-answer.ts | use-answer-submit |
| `levenshtein()` | levenshtein.ts | check-answer |
| `useTts()` | use-tts.ts | modal |
| `getKeysForCount()` | get-keys-for-count.ts | create-default-players |
| `cn()` | utils.ts | button, dropdown-menu, dropdown-menu-advanced, table, progress |
| `fill()` | pixel-utils.ts | 8 portraits + 6 hats + 6 accessories = 20 файлов |
| `bmp()` | pixel-utils.ts | 7 portraits + 3 hats + 2 accessories = 12 файлов |
| `darken()` | pixel-utils.ts | 8 portraits + 3 hats = 11 файлов |
| `lighten()` | pixel-utils.ts | 5 portraits |
| `PixelSVG` | pixel-svg.tsx | score-table, player, catinpoke-screen, auction-player-cards, character-carousel, customizer-panel, FinalEligibility, FinalBetting, FinalReadiness, FinalReveal |
| `Progress` | progress.tsx | modal, FinalAnswering |
| `GameLayout` | game-layout.tsx | FinalTheme, FinalEligibility, FinalBetting, FinalReadiness, FinalAnswering, FinalReveal, FinalWinner, RoundResults |
| `GameButton` | game-button.tsx | FinalTheme, FinalEligibility, FinalBetting, FinalReadiness, FinalAnswering, FinalReveal, FinalWinner, RoundResults |
| `ScoreTable` | score-table.tsx | RoundResults, FinalWinner |
| `Button` | button.tsx | mode-toggle |
| `Table*` | table.tsx | vicTable |
| `ThemeProvider` | theme-provider.tsx | layout |
| `Header` | header.tsx | layout |
| `PlayerSetup` | player-setup.tsx | Home |
| `VictoryTable` | VictoryTable.tsx | Home |
| `FinalRound` (widget) | FinalRound.tsx | Home |
| `QuestionModal` | modal.tsx | Home |
| `PlayerCard` | player-card.tsx | player-setup |
| `StatsPage` | StatsPage.tsx | app/static/page.tsx |
| `EditorPage` | EditorPage.tsx | app/editor/page.tsx |
| `exportGameData()` | export-game-data.ts | EditorPage |
| `importGameData()` | import-game-data.ts | EditorPage |
| `validateGameData()` | validate-game-data.ts | import-game-data |
| `updateRoundName()` | update-game-data.ts | PackEditor |
| `updateThemeName()` | update-game-data.ts | ThemeEditor |
| `updateQuestion()` | update-game-data.ts | ThemeEditor |
| `updateCat()` | update-game-data.ts | CatsEditor |
| `updateFinal()` | update-game-data.ts | FinalEditor |
| `ModeToggle` | mode-toggle.tsx | header |
| `DevPanel` | DevPanel.tsx | Home |
| `RoundResults` | RoundResults.tsx | VictoryTable |
| `Home` | Home.tsx | page.tsx |

---

## Статистика

| Метрика | Значение |
|---|---|
| Всего файлов `.ts`/`.tsx` | ~95 |
| Barrel-файлы (index.ts) | 24 |
| Файлы без импортов (листья) | 12 |
| Файл с наибольшим числом импортов | modal.tsx (11 файлов) |
| Самая используемая функция | `getItem()` (18 файлов) |
| Самый используемый тип | `PlayerData` (30+ файлов) |
| Самый используемый компонент | `PixelSVG` (10 файлов) |
| Самая используемая утилита | `fill()` (20 файлов) |
| Кросс-entity зависимостей | 7 |
| CustomEvent каналов | 3 |
| localStorage ключей | 6 |

---

**Конец графа зависимостей.**
