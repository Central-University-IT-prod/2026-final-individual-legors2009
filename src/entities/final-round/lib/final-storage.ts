// [path]: src/entities/final-round/lib/final-storage.ts

import type { FinalRoundData, PlayerData } from '@/shared';
import { getItem, setItem, STORAGE_KEYS } from '@/shared';

const FINAL_EVENT = 'final-change';

export function getFinalData(): FinalRoundData | null {
	return getItem<FinalRoundData>(STORAGE_KEYS.finalRound);
}

export function setFinalData(value: FinalRoundData): void {
	setItem(STORAGE_KEYS.finalRound, value);
	window.dispatchEvent(new CustomEvent(FINAL_EVENT));
}

export function onFinalChange(callback: () => void): () => void {
	window.addEventListener(FINAL_EVENT, callback);
	return () => window.removeEventListener(FINAL_EVENT, callback);
}

export function initFinalRound(): FinalRoundData {
	const players = getItem<PlayerData[]>(STORAGE_KEYS.players) ?? [];
	const eligible = players.filter((p) => p.balance > 0).map((p) => p.id);

	const data: FinalRoundData = {
		phase: 'eligibility',
		eligiblePlayers: eligible,
		bets: {},
		answers: {},
		currentPlayerIdx: 0,
		revealIdx: 0,
		timeStarted: 0,
	};

	setFinalData(data);
	return data;
}
