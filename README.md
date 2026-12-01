# ChessB

Шаховий застосунок на **React 19 + Vite + Redux Toolkit**. Стан гри (позиція фігур, черга ходу, таймери, історія) зберігається в Redux і синхронізується з `localStorage`.

## Стек

- **React 19**, **React Router 7**
- **Redux Toolkit** + **React Redux** — стан гри
- **Vite 6** — збірка та dev-сервер
- **Tailwind CSS 4** — стилі
- **Vitest** + **Testing Library** — юніт-тести
- ESLint + Prettier

## Запуск

```bash
npm install
npm run dev        # dev-сервер Vite
npm run build      # продакшн-збірка
npm run preview    # перегляд продакшн-збірки
```

## Тести

Юніт-тести працюють на **Vitest** (середовище `jsdom`, глобальні `describe/it/expect`).
Конфігурація — у блоці `test` файлу `vite.config.js`, глобальний setup — `src/test/setup.js`
(підключає matcher-и `@testing-library/jest-dom`, напр. `toBeInTheDocument()`).

Тестові файли: `src/**/*.{test,spec}.{js,jsx}` — лежать поруч із кодом, який тестують
(`attacks.js` → `attacks.test.js`).

### Запуск усіх тестів

```bash
npm test           # разовий прогін (vitest run)
npm run test:watch # watch-режим: перезапуск при збереженні файлів
npm run test:ui    # UI Vitest у браузері
npm run coverage   # звіт покриття (провайдер v8): у терміналі + HTML у coverage/
```

### Запуск окремих файлів і папок

Аргументи після `--` передаються у Vitest. Фільтр — це **підрядок шляху** до файлу,
тому підходить і повний шлях, і папка, і частина назви.

```bash
# один файл
npm test -- src/engine/attacks.test.js

# частина назви файлу (усі файли, у шляху яких є "attacks")
npm test -- attacks

# уся папка
npm test -- src/engine            # рушій
npm test -- src/redux             # Redux: slice, thunk-и, селектори, persist, store
npm test -- src/components        # React-компоненти

# кілька файлів / папок за раз
npm test -- src/redux src/hooks

# watch-режим лише для одного файлу чи папки
npm run test:watch -- src/engine/applyMove.test.js
```

> Windows: шляхи можна писати і з `/`, і з `\` — Vitest нормалізує їх.

### Запуск окремих тестів за назвою

`-t` (`--testNamePattern`) відбирає тести, повна назва яких (усі вкладені `describe` + `it`)
містить заданий рядок. Решта позначаються як `skipped`.

```bash
npm test -- src/engine/attacks.test.js -t "кінь"   # лише блок describe('кінь')
npm test -- -t "рокіровка"                         # у всіх файлах
```

Тимчасово, прямо в коді (не комітити!):

```js
it.only('...', () => {});   // запускати лише цей тест у файлі (працює й describe.only)
it.skip('...', () => {});   // пропустити тест
it.todo('...');             // нагадування: тест ще треба написати
```

### Покриття окремої папки

```bash
npx vitest run src/engine --coverage --coverage.include="src/engine/**"
```

Без `--coverage.include` у звіт потраплять усі файли `src/`, і для не запущених тестів
покриття буде 0%.

### Тестові дані

Маленькі позиції — об'єкти дошки `{ e1: 'K', e8: 'k' }` прямо в `it`. Спільне — у
`src/test/fixtures/`: `ALL_CASTLING` / `NO_CASTLING`, `makeGameState`, `makeMovePayload`
(через `index.js`) і `createTestStore` (напряму з `fixtures/store`). Правила —
`docs/architecture.md`, розділ 7.1.

### Покриті модулі

| Модуль | Файл тестів | Що перевіряється |
|---|---|---|
| `engine/boardUtils.js` | `boardUtils.test.js` | `algebraicToCoords` / `coordsToAlgebraic`: кути та центр дошки, незалежність від регістру, валідація помилок, round-trip для всіх 64 клітинок, `filterBoard` (умова на фігуру й на клітинку) |
| `engine/pieceGeometry.js` | `pieceGeometry.test.js` | Зміщення коня й короля, напрямки тури, слона, ферзя |
| `engine/pseudoMoves.js` | `pseudoMoves.test.js` | Псевдолегальні ходи всіх фігур: блокування, взяття, подвійний хід пішака, en passant |
| `engine/attacks.js` | `attacks.test.js` | `isSquareAttacked`: атаки кожної фігури, зупинка променя на першій фігурі, фільтр за кольором |
| `engine/legalMoves.js` | `legalMoves.test.js` | `filterByKingSafety` (зв'язки, вихід із шаху), `getCastlingMoves` (права, блокування, атаковані клітинки) |
| `engine/gameStatus.js` | `gameStatus.test.js` | `isCheck`, `getAllLegalMoves`, `isCheckmate`, `isStalemate`, `isInsufficientMaterial`, `getSquareColor`, `canCheckmate` (зокрема `K+N` проти `K+N`, одно- й різнопольні слони), `getStatus().isSeventyFiveMoveRule` (межа 149/150) |
| `engine/promotion.js` | `promotion.test.js` | `requiresPromotion`, `isValidPromotionPiece`, `resolvePromotionPiece` |
| `engine/notation.js` | `notation.test.js` | `buildSan`: взяття, дизамбігуація, рокіровки, промоція, суфікси `+`/`#` |
| `engine/applyMove.js` | `applyMove.test.js` | `applyMove` (зокрема `turn` і `halfmoveClock`: +1 за хід фігури й рокіровку, 0 за хід пішака, взяття, en passant, промоцію), `nextCastlingRights`, `nextEnPassantTarget`, `getCastlingRookMove` |
| `engine/index.js` | `index.test.js` | Контракт фасаду: `getLegalMoves`, `isMoveLegal`, `getStatus`, `toSan` |
| `redux/game/gameEvents.js` | `gameEvents.test.js` | Типи подій, `timestamp` через `prepare` в `endGame` |
| `redux/game/gameSlice.js` | `gameSlice.test.js` | Запис партії з payload `moveExecuted` (history, годинник, `analysis`), `newGameStarted`, `endGame` |
| `redux/position/positionSlice.js` | `positionSlice.test.js` | Початкова позиція, `moveExecuted` кладе `payload.position`, `newGameStarted` |
| `redux/ui/uiSlice.js` | `uiSlice.test.js` | `setSelection`, скидання вибору на `moveExecuted`, `playerSide` з `newGameStarted` |
| `redux/game/gameOperations.js` | `gameOperations.test.js` | `attemptMove` через справжній store (легальність, зв'язка, промоція, SAN, мат, пат, недостатній матеріал, 75 ходів і мат на 150-му напівході, аналіз, хід після падіння прапорця відхиляється), `claimFiftyMoveDraw` (99/100, не перезаписує завершену партію), `timeExpired` (перемога або нічия залежно від `canCheckmate`), здача, нічия |
| `redux/game/gameSelectors.js` | `gameSelectors.test.js` | `selectMovePairs` (зокрема мемоізація), `selectClockRemaining`, `selectCanClaimFiftyMoveRule` (99/100, кінець партії) |
| `redux/persistGame.js` | `persistGame.test.js` | Збереження/читання `localStorage`: round-trip, версія схеми, битий JSON, помилки квоти |
| `redux/store.js` | `store.test.jsx` | Відновлення стану при старті, таймаут «flag on reconnect», що саме записується в `localStorage` |
| `hooks/useGameState.js` | `useGameState.test.jsx` | Сирі поля годинника, `handleTimeUp`, `canClaimDraw` і `handleClaimDraw` |
| `components/Clock` | `Clock.test.jsx` | Формат часу, тік, одноразовий `onTimeUp`, очищення таймера, `visibilitychange` |
| `components/GameOverModal` | `GameOverModal.test.jsx` | Тексти для мату, пату, недостатнього матеріалу, правил 50 і 75 ходів, таймауту, кнопки «New game» та «View board» |
| `components/GameInfoPanel` | `GameInfoPanel.test.jsx` | Кнопка «Claim draw (50 moves)»: прихована без `canClaimDraw`, видима поруч з «Offer draw», клік викликає `onClaimDraw` без `window.confirm` |

## Документація

`docs/README.md` — індекс. Головне: `docs/architecture.md` (як влаштовано),
`docs/roadmap.md` (що далі).

## Структура

Три шари, залежності йдуть лише вниз: **UI → Redux → рушій**
(докладно — `docs/architecture.md`). Винятки, які ще треба прибрати, —
`docs/roadmap.md`, R4.

```
src/
├── components/, pages/, layouts/  # UI: селектори й thunk-и
├── hooks/
│   └── useGameState.js        # обробка кліків → dispatch(thunk)
├── redux/                     # стан застосунку
│   ├── store.js               # store + middleware збереження в localStorage
│   ├── persistGame.js         # читання/запис стану в localStorage (з версією схеми)
│   ├── position/              # слайс позиції: board, turn, castlingRights, enPassantTarget, halfmoveClock
│   ├── game/                  # запис партії: слайс, події, thunk-и, селектори, константи
│   └── ui/                    # стан екрана: selectedSquare, playerSide
├── engine/                    # шахові правила: чисті функції, не знає про Redux/React
│   ├── index.js               # фасад — єдині двері в рушій
│   ├── applyMove.js           # (position, move) → { position, details }
│   ├── pieceGeometry.js       # зміщення та напрямки руху фігур
│   ├── pseudoMoves.js, legalMoves.js, attacks.js, gameStatus.js
│   ├── notation.js, promotion.js
│   ├── boardUtils.js          # нотація ↔ координати масиву
│   ├── chessHelpers.js        # колір фігури за FEN-символом
│   └── constants.js           # COLORS
├── data/
│   ├── fenConstants.js        # стандартні FEN-рядки
│   └── positions.js           # початкова позиція фігур з FEN
├── styles/                    # CSS-токени: примітиви → семантика → компоненти
├── utils/
│   ├── fenConverter.js        # FEN → об'єкт дошки { a1: 'R', ... }
│   └── getPieceSymbol.js      # FEN-символ → юнікод-гліф фігури
└── test/
    ├── setup.js               # налаштування тестового середовища
    └── fixtures/              # спільні тестові дані: права рокіровки, позиції, store
```

Тести (`*.test.js`, `*.test.jsx`) лежать поруч із файлами, які перевіряють.

## Лінт та формат

```bash
npm run lint
npm run lint:fix
npm run format
```
