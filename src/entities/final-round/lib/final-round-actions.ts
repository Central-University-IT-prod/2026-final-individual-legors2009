// Этот файл был создан Claude Opus 4.6

import type { GameData, PlayerData, AppData } from '@/shared';
import { getItem, setItem, removeItem, STORAGE_KEYS, checkAnswer } from '@/shared';
import { initAppData } from '@/entities/game';
import { getFinalData, setFinalData, initFinalRound } from './final-storage';

export function initializeFinalRound() {
	return initFinalRound();
}

export function startFinal() {
	const d = getFinalData();
	if (!d) return;
	setFinalData({ ...d, phase: 'theme' });
}

export function startBetting() {
	const d = getFinalData();
	if (!d) return;
	setFinalData({ ...d, phase: 'betting', currentPlayerIdx: 0 });
}

export function placeBet(playerId: number, bet: number) {
	const d = getFinalData();
	if (!d) return;
	const newBets = { ...d.bets, [playerId]: bet };
	const nextIdx = d.currentPlayerIdx + 1;

	if (nextIdx >= d.eligiblePlayers.length) {
		setFinalData({
			...d,
			bets: newBets,
			phase: 'readiness',
			currentPlayerIdx: 0,
		});
	} else {
		setFinalData({
			...d,
			bets: newBets,
			currentPlayerIdx: nextIdx,
		});
	}
}

export function confirmReady() {
	const d = getFinalData();
	if (!d) return;
	setFinalData({
		...d,
		phase: 'answering',
		timeStarted: Date.now(),
	});
}

export function submitAnswer(playerId: number, answer: string) {
	const d = getFinalData();
	if (!d) return;
	const newAnswers = { ...d.answers, [playerId]: answer };
	const nextIdx = d.currentPlayerIdx + 1;

	if (nextIdx >= d.eligiblePlayers.length) {
		setFinalData({
			...d,
			answers: newAnswers,
			phase: 'reveal',
			currentPlayerIdx: 0,
			revealIdx: 0,
		});
	} else {
		setFinalData({
			...d,
			answers: newAnswers,
			currentPlayerIdx: nextIdx,
			phase: 'readiness',
			timeStarted: 0,
		});
	}
}

export function revealNext() {
	const d = getFinalData();
	if (!d) return;

	if (d.revealIdx >= d.eligiblePlayers.length) {
		setFinalData({ ...d, phase: 'winner' });
		return;
	}

	const gameData = getItem<GameData>(STORAGE_KEYS.gameData);
	const players = getItem<PlayerData[]>(STORAGE_KEYS.players);
	if (!gameData || !players) return;

	const playerId = d.eligiblePlayers[d.revealIdx];
	const answer = d.answers[playerId] ?? '';
	const bet = d.bets[playerId] ?? 0;
	const correctAnswer = gameData.finalRound.answer;
	const isCorrect = checkAnswer(answer, correctAnswer);

	const player = players.find((p) => p.id === playerId);
	if (player) {
		player.balance += isCorrect ? bet : -bet;
		setItem(STORAGE_KEYS.players, players);
	}

	setFinalData({ ...d, revealIdx: d.revealIdx + 1 });
}

export function finishGame() {
	const players = getItem<PlayerData[]>(STORAGE_KEYS.players);
	if (players) {
		const sorted = [...players].sort((a, b) => b.balance - a.balance);
		const winner = sorted[0];
		const loser = sorted[sorted.length - 1];
		const prev = getItem<AppData['static']>(STORAGE_KEYS.gameStats);

		const stats: AppData['static'] = {
			rounds: (prev?.rounds ?? 0) + 1,
			winners: [...(prev?.winners ?? []), { player: winner.name, point: winner.balance }],
			maxPoints: Math.max(prev?.maxPoints ?? -Infinity, winner.balance),
			minPoints: Math.min(prev?.minPoints ?? Infinity, loser.balance),
		};
		setItem(STORAGE_KEYS.gameStats, stats);

		setItem(
			STORAGE_KEYS.players,
			players.map((p) => ({ ...p, balance: 0 })),
		);
	}
	removeItem(STORAGE_KEYS.finalRound);
	removeItem(STORAGE_KEYS.question);
	removeItem(STORAGE_KEYS.appData);
	initAppData();
}
