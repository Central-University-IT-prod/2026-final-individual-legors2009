// [path]: src/entities/game/lib/load-game-data.ts

import type { GameData } from '@/shared';
import { data } from '@/shared';
import { getItem, setItem, STORAGE_KEYS } from '@/shared';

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
