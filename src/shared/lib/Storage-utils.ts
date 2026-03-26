// [path]: src/shared/lib/Storage-utils.ts

export const STORAGE_KEYS = {
	players: 'player-setup',
	appData: 'app-data',
	gameData: 'game-data',
	question: 'Active-question',
	finalRound: 'final-round-data',
	auction: 'auction-data',
	ttsEnabled: 'tts-enabled',
	gameStats: 'game-stats',
	savedPacks: 'saved-packs',
} as const;

export function getItem<T>(key: string): T | null {
	if (typeof window === 'undefined') return null;
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : null;
	} catch {
		return null;
	}
}

export function setItem<T>(key: string, value: T): boolean {
	if (typeof window === 'undefined') return false;
	localStorage.setItem(key, JSON.stringify(value));
	return true;
}

export function removeItem(key: string): boolean {
	if (typeof window === 'undefined') return false;
	localStorage.removeItem(key);
	return true;
}
