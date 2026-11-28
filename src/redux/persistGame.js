// docs/archive/clock-and-game-record.md, крок 7. Окремо від store.js навмисно —
// щоб тестувати без Redux і без підключення до реального localStorage
// браузера (jsdom у тестах дає справжній localStorage, тож навіть тут
// нічого мокати не треба).
export const STORAGE_KEY = 'chessb:v1:game';
// 2 — payload містить clockAfter/timestamp в history (крок 6).
// 3 — castlingRights перейменовано: wK/wQ/bK/bQ → whiteShort/whiteLong/blackShort/blackLong.
// 4 — turn став полем стану (раніше обчислювався з plyCount); старі збереження без turn ігноруються.
// 5 — збереження стало { game, ui: { playerSide } } (docs/layer-separation-step4.md, 4.3).
// 6 — позиція в окремому ключі: { position, game, ui: { playerSide } } (docs/layer-separation-step4.md, 4.4).
// 7 — halfmoveClock у позиції (правило 75 ходів).
export const SCHEMA_VERSION = 7;

export function savePersistedGame(gameState) {
  try {
    const payload = {
      version: SCHEMA_VERSION,
      savedAt: Date.now(),
      state: gameState,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (err) {
    console.error('Не вдалося зберегти стан:', err);
  }
}

export function loadPersistedGame() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const payload = JSON.parse(raw);
    if (payload.version !== SCHEMA_VERSION) return undefined;
    return payload.state;
  } catch {
    return undefined;
  }
}
