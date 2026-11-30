import { COLORS } from '../../engine';

export { COLORS };

export const DEFAULT_TIME = 180000;

export const TIME_CONTROLS = [
  { label: '1 min', value: 60000 },
  { label: '3 min', value: 180000 },
  { label: '5 min', value: 300000 },
  { label: '10 min', value: 600000 },
];

// Чому партія закінчилась: значення `reason` в endGame і ключі REASON_TITLE
// у GameOverModal. Одне джерело, щоб одруківка в рядку не давала мовчки
// «Game over» замість назви правила.
export const GAME_END_REASONS = {
  // перемога
  CHECKMATE: 'checkmate',
  TIMEOUT: 'timeout',
  RESIGNATION: 'resignation',
  // нічия
  STALEMATE: 'stalemate',
  DRAW_AGREEMENT: 'draw-agreement',
  INSUFFICIENT_MATERIAL: 'insufficient-material',
  SEVENTY_FIVE_MOVE: 'seventy-five-move', // FIDE 9.6.2, автоматично
  FIFTY_MOVE: 'fifty-move', // FIDE 9.3, на вимогу
};

export const SIDE_OPTIONS = {
  WHITE: COLORS.WHITE,
  BLACK: COLORS.BLACK,
  RANDOM: 'random',
};

// Нижче цього залишку годинник показує десяті долі секунди й тікає частіше
// (docs/archive/clock-and-game-record.md) — так само, як на Lichess/Chess.com: в
// останні секунди партії десяті частки дають гравцю точніший орієнтир, ніж
// округлення до цілої секунди. Спільна константа для Clock.jsx (як
// форматувати) і useGameState.js (як часто форсувати перерендер) — обидва
// мають узгоджуватись на одному й тому самому порозі.
export const LOW_TIME_THRESHOLD_MS = 10000;
