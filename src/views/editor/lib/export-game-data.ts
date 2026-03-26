// Этот файл был создан Claude Opus 4.6

import type { GameData } from '@/shared';
import { getItem, STORAGE_KEYS } from '@/shared';

export function exportGameData(): boolean {
	const gameData = getItem<GameData>(STORAGE_KEYS.gameData);
	if (!gameData) return false;

	const json = JSON.stringify(gameData, null, 2);
	const blob = new Blob([json], { type: 'application/json' });
	const url = URL.createObjectURL(blob);

	const a = document.createElement('a');
	a.href = url;
	a.download = 'game-data.json';
	a.click();

	URL.revokeObjectURL(url);
	return true;
}
