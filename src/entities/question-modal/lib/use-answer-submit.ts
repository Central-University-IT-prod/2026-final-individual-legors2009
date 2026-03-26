// Этот файл был создан Claude Opus 4.6
'use client';

import { useCallback } from 'react';
import {
	getItem,
	setItem,
	STORAGE_KEYS,
	checkAnswer,
	type PlayerData,
	type Question,
} from '@/shared';
import { setAppData } from '@/entities';
import {
	getActiveQuestion,
	setActiveQuestion,
	markQuestionAnswered,
	markCatUsed,
} from './question-storage';

interface UseAnswerSubmitOptions {
	question: Question | null;
}

export function useAnswerSubmit({ question }: UseAnswerSubmitOptions) {
	const handleSubmit = useCallback(
		(e: { preventDefault: () => void; currentTarget: HTMLFormElement }) => {
			e.preventDefault();
			const input = e.currentTarget.elements.namedItem('answer') as HTMLInputElement;
			const current = getActiveQuestion();
			if (!current || current.activePlayer === null || !question) return;

			const players = getItem<PlayerData[]>(STORAGE_KEYS.players);
			if (!players) return;

			const playerId = current.activePlayer;
			const isCat = current.questionType === 'catinpoke';
			const isAuction = current.questionType === 'auction';
			const value = isCat || isAuction ? (current.bet ?? question.value) : question.value;
			const isCorrect = checkAnswer(input.value, question.answer);

			if (isCorrect) {
				players[playerId].balance += value;
				setItem(STORAGE_KEYS.players, players);
				markQuestionAnswered(current.themeIndex, current.questionIndex);
				setAppData('move', playerId);
				if (isCat && current.catInPokeIndex !== undefined) {
					markCatUsed(current.catInPokeIndex);
				}
				setActiveQuestion({ ...current, show: false });
			} else {
				players[playerId].balance -= value;
				setItem(STORAGE_KEYS.players, players);

				if (isCat || isAuction) {
					// Кот / Аукцион: неправильный ответ — сразу закрыть, ход остаётся у отвечавшего
					markQuestionAnswered(current.themeIndex, current.questionIndex);
					setAppData('move', playerId);
					if (isCat && current.catInPokeIndex !== undefined) {
						markCatUsed(current.catInPokeIndex);
					}
					setActiveQuestion({ ...current, show: false });
				} else {
					// Обычный вопрос: неправильный ответ
					const newFailed = [...current.failedPlayers, playerId];
					if (newFailed.length >= players.length) {
						markQuestionAnswered(current.themeIndex, current.questionIndex);
						setActiveQuestion({ ...current, show: false });
					} else {
						setActiveQuestion({
							...current,
							activePlayer: null,
							failedPlayers: newFailed,
							pausedAt: null,
							timeStarted: Date.now(),
						});
					}
				}
			}
		},
		[question],
	);

	return { handleSubmit };
}
