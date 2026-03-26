// Этот файл был создан Claude Opus 4.6
'use client';

import { useCallback, useEffect } from 'react';
import { getItem, STORAGE_KEYS, type PlayerData } from '@/shared';
import { getActiveQuestion, setActiveQuestion } from './question-storage';

interface UseKeyboardCaptureOptions {
	isShown: boolean;
	pause: () => void;
}

export function useKeyboardCapture({ isShown, pause }: UseKeyboardCaptureOptions) {
	const handleKeyDown = useCallback(
		(e: KeyboardEvent) => {
			const players = getItem<PlayerData[]>(STORAGE_KEYS.players);
			if (!players) return;

			const physicalKey =
				e.code === 'Space' ? ' ' : e.code.startsWith('Key') ? e.code.slice(3).toLowerCase() : e.key;

			const player = players.find((p) => p.key === physicalKey);
			if (!player) return;

			const current = getActiveQuestion();
			if (current?.activePlayer !== null) return;
			if (current?.failedPlayers.includes(player.id)) return;

			e.preventDefault();
			pause();
			if (current) {
				setActiveQuestion({ ...current, activePlayer: player.id, pausedAt: Date.now() });
			}
		},
		[pause],
	);

	useEffect(() => {
		if (!isShown) return;
		window.addEventListener('keydown', handleKeyDown);
		return () => window.removeEventListener('keydown', handleKeyDown);
	}, [isShown, handleKeyDown]);
}
