// Этот файл был создан Claude Opus 4.6
'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import type { ActiveQuestion } from '@/shared';
import { getItem, setItem, STORAGE_KEYS, type PlayerData } from '@/shared';
import { setAppData } from '@/entities/game';
import { setActiveQuestion, markQuestionAnswered, markCatUsed } from './question-storage';

function handleTimeout(aq: ActiveQuestion): void {
	if (
		(aq.questionType === 'catinpoke' || aq.questionType === 'auction') &&
		aq.activePlayer !== null
	) {
		const players = getItem<PlayerData[]>(STORAGE_KEYS.players);
		const bet = aq.bet ?? 0;
		if (players && bet > 0) {
			players[aq.activePlayer].balance -= bet;
			setItem(STORAGE_KEYS.players, players);
		}
		if (aq.questionType === 'catinpoke' && aq.catInPokeIndex !== undefined) {
			markCatUsed(aq.catInPokeIndex);
		}
		setAppData('move', aq.activePlayer);
	}
	markQuestionAnswered(aq.themeIndex, aq.questionIndex);
	setActiveQuestion({ ...aq, show: false });
}

export function useQuestionTimer(activeQuestion: ActiveQuestion | null) {
	const [progress, setProgress] = useState(0);
	const [paused, setPaused] = useState(false);
	const remainingRef = useRef(0);
	const rafRef = useRef<number>(0);
	const startRef = useRef(0);

	const stopRaf = useCallback(() => {
		if (rafRef.current) cancelAnimationFrame(rafRef.current);
	}, []);

	const runTick = useCallback((totalMs: number, aq: ActiveQuestion) => {
		const tick = () => {
			const elapsed = performance.now() - startRef.current;
			const left = remainingRef.current - elapsed;

			if (left <= 0) {
				setProgress(100);
				handleTimeout(aq);
				return;
			}

			setProgress(((totalMs - left) / totalMs) * 100);
			rafRef.current = requestAnimationFrame(tick);
		};

		rafRef.current = requestAnimationFrame(tick);
	}, []);

	useEffect(() => {
		if (!activeQuestion?.show) {
			setProgress(0);
			setPaused(false);
			return;
		}

		const totalMs = activeQuestion.timeDuration * 1000;

		// Восстановление паузы после reload
		if (activeQuestion.pausedAt) {
			const elapsedBeforePause = activeQuestion.pausedAt - activeQuestion.timeStarted;
			const clamped = Math.min(Math.max(elapsedBeforePause, 0), totalMs);
			remainingRef.current = totalMs - clamped;
			setProgress((clamped / totalMs) * 100);
			setPaused(true);
			return;
		}

		const alreadyElapsed = Date.now() - activeQuestion.timeStarted;

		if (alreadyElapsed >= totalMs) {
			setProgress(100);
			handleTimeout(activeQuestion);
			return;
		}

		const remaining = totalMs - alreadyElapsed;
		remainingRef.current = remaining;
		startRef.current = performance.now();
		setProgress((alreadyElapsed / totalMs) * 100);
		setPaused(false);
		runTick(totalMs, activeQuestion);

		return stopRaf;
	}, [activeQuestion?.show, activeQuestion?.timeStarted]);

	const pause = useCallback(() => {
		if (paused || !activeQuestion?.show) return;
		const elapsed = performance.now() - startRef.current;
		remainingRef.current -= elapsed;
		stopRaf();
		setPaused(true);
		setActiveQuestion({ ...activeQuestion, pausedAt: Date.now() });
	}, [paused, activeQuestion, stopRaf]);

	const resume = useCallback(() => {
		if (!paused || !activeQuestion?.show) return;
		const totalMs = activeQuestion.timeDuration * 1000;
		remainingRef.current = totalMs;
		startRef.current = performance.now();
		setProgress(0);
		setPaused(false);
		const updated = { ...activeQuestion, pausedAt: null, timeStarted: Date.now() };
		setActiveQuestion(updated);
		runTick(totalMs, updated);
	}, [paused, activeQuestion, runTick]);

	return { progress, paused, pause, resume };
}
