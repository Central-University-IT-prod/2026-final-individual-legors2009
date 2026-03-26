// [path]: src/shared/config/index.ts
import data from './data.json';
export { data };

export const PLAYER_KEYS = ['a', 'f', ' ', 'j', "'"] as const;

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 5;
export const DEFAULT_PLAYER_COUNT = 3;
