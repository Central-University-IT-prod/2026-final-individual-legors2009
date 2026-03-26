// [path]: src/entities/game/lib/game-storage.ts

import type {
	AppData,
	AppDataKey,
	AppParams,
	ActiveQuestion,
	SpecialCell,
	PlayerData,
} from '@/shared';
import { getItem, setItem, removeItem, STORAGE_KEYS } from '@/shared';

const APPDATA_EVENT = 'appdata-change';

export function onAppDataChange(callback: () => void): () => void {
	window.addEventListener(APPDATA_EVENT, callback);
	return () => window.removeEventListener(APPDATA_EVENT, callback);
}

function generateRandomCells(
	themesCount: number,
	questionsCount: number,
	count: number,
	exclude: SpecialCell[] = [],
): SpecialCell[] {
	const cells: SpecialCell[] = [];
	while (cells.length < count) {
		const themeIndex = Math.floor(Math.random() * themesCount);
		const questionIndex = Math.floor(Math.random() * questionsCount);
		const isDuplicate = [...cells, ...exclude].some(
			(c) => c.themeIndex === themeIndex && c.questionIndex === questionIndex,
		);
		if (!isDuplicate) cells.push({ themeIndex, questionIndex });
	}
	return cells;
}

export function initAppData(): AppData | undefined {
	const cached = getItem<AppData>(STORAGE_KEYS.appData);
	if (cached) {
		return cached;
	}

	if (typeof window === 'undefined') return undefined;

	const themesCount = 6;
	const questionsCount = 5;
	const catinpokeR1 = generateRandomCells(themesCount, questionsCount, 2);
	const auctionR1 = generateRandomCells(themesCount, questionsCount, 2, catinpokeR1);
	const catinpokeR2 = generateRandomCells(themesCount, questionsCount, 2);
	const auctionR2 = generateRandomCells(themesCount, questionsCount, 2, catinpokeR2);

	const freshAppData: AppData = {
		round: 'menu',
		catinpoke: [...catinpokeR1, ...catinpokeR2],
		auction: [...auctionR1, ...auctionR2],
		move: 0,
		answeredQuestions: [],
		usedCatsInPoke: [],
		static: null,
	};
	const freshQuestion: ActiveQuestion = {
		themeIndex: 0,
		questionIndex: 0,
		status: 'waiting',
		activePlayer: 0,
		failedPlayers: [],
		timeStarted: 0,
		questionType: 'question',
		timeDuration: 0,
		show: false,
		pausedAt: null,
	};
	setItem(STORAGE_KEYS.question, freshQuestion);
	setItem(STORAGE_KEYS.appData, freshAppData);
	window.dispatchEvent(new CustomEvent(APPDATA_EVENT));
	return freshAppData;
}

export function getAppData(key: AppDataKey): AppParams {
	const appData = getItem<AppData>(STORAGE_KEYS.appData);
	if (appData) return appData[key];
	return null;
}

export function setAppData(key: AppDataKey, value: AppParams): void {
	const appData = getItem<AppData>(STORAGE_KEYS.appData);
	if (appData) {
		(appData as unknown as Record<string, AppParams>)[key] = value;
		if (key === 'round' && value === 'round-1') {
			appData.answeredQuestions = [];
			appData.move = 0;
		}
		if (key === 'round' && value === 'round-2') {
			appData.answeredQuestions = [];
			const players = getItem<PlayerData[]>(STORAGE_KEYS.players);
			if (players?.length) {
				const minPlayer = [...players].sort((a, b) => a.balance - b.balance)[0];
				appData.move = minPlayer.id;
			}
		}
		if (key === 'round' && value === 'final') {
			removeItem(STORAGE_KEYS.finalRound);
		}
		setItem(STORAGE_KEYS.appData, appData);
		window.dispatchEvent(new CustomEvent(APPDATA_EVENT));
	}
}
