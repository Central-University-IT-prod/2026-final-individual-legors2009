// Этот файл был создан Claude Opus 4.6
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { AppData, PlayerData, GameData, ActiveQuestion } from '@/shared';
import { getItem, setItem, STORAGE_KEYS } from '@/shared';
import { setAppData, onAppDataChange } from '@/entities/game';
import { onQuestionChange } from '@/entities/question-modal';

export function useDevPanel() {
	const [appData, setLocalAppData] = useState(() => getItem<AppData>(STORAGE_KEYS.appData));
	const [players, setPlayers] = useState(() => getItem<PlayerData[]>(STORAGE_KEYS.players));
	const [aq, setAq] = useState(() => getItem<ActiveQuestion>(STORAGE_KEYS.question));
	const [balances, setBalances] = useState<Record<number, string>>({});
	const [pos, setPos] = useState({ x: 16, y: 16 });
	const dragging = useRef(false);
	const dragOffset = useRef({ x: 0, y: 0 });
	const panelRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const refresh = () => {
			setLocalAppData(getItem<AppData>(STORAGE_KEYS.appData));
			setPlayers(getItem<PlayerData[]>(STORAGE_KEYS.players));
			setAq(getItem<ActiveQuestion>(STORAGE_KEYS.question));
		};
		const unsub1 = onAppDataChange(refresh);
		const unsub2 = onQuestionChange(refresh);
		return () => {
			unsub1();
			unsub2();
		};
	}, []);

	useEffect(() => {
		if (players) {
			const init: Record<number, string> = {};
			players.forEach((p) => {
				init[p.id] = String(p.balance);
			});
			setBalances(init);
		}
	}, [players]);

	const handleMouseDown = useCallback((e: { clientX: number; clientY: number }) => {
		dragging.current = true;
		const rect = panelRef.current?.getBoundingClientRect();
		if (rect) {
			dragOffset.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
		}
	}, []);

	useEffect(() => {
		const handleMouseMove = (e: MouseEvent) => {
			if (!dragging.current) return;
			const panel = panelRef.current;
			if (!panel) return;
			const newX = window.innerWidth - e.clientX - panel.offsetWidth + dragOffset.current.x;
			const newY = window.innerHeight - e.clientY - panel.offsetHeight + dragOffset.current.y;
			setPos({
				x: Math.max(0, Math.min(newX, window.innerWidth - panel.offsetWidth)),
				y: Math.max(0, Math.min(newY, window.innerHeight - panel.offsetHeight)),
			});
		};
		const handleMouseUp = () => {
			dragging.current = false;
		};
		window.addEventListener('mousemove', handleMouseMove);
		window.addEventListener('mouseup', handleMouseUp);
		return () => {
			window.removeEventListener('mousemove', handleMouseMove);
			window.removeEventListener('mouseup', handleMouseUp);
		};
	}, []);

	const gameData = getItem<GameData>(STORAGE_KEYS.gameData);

	const getCurrentAnswer = (): string | null => {
		if (!gameData) return null;
		if (appData?.round === 'final') return gameData.finalRound.answer;
		if (aq?.show) {
			const roundIndex = appData?.round === 'round-2' ? 1 : 0;
			if (aq.questionType === 'catinpoke' && aq.catInPokeIndex !== undefined) {
				return gameData.catsInPoke[aq.catInPokeIndex]?.answer ?? null;
			}
			const theme = gameData.rounds[roundIndex]?.themes[aq.themeIndex];
			return theme?.questions[aq.questionIndex]?.answer ?? null;
		}
		return null;
	};

	const handleSetBalance = (playerId: number) => {
		const value = Number(balances[playerId]);
		if (isNaN(value)) return;
		const currentPlayers = getItem<PlayerData[]>(STORAGE_KEYS.players);
		if (!currentPlayers) return;
		const player = currentPlayers.find((p) => p.id === playerId);
		if (player) {
			player.balance = value;
			setItem(STORAGE_KEYS.players, currentPlayers);
			window.dispatchEvent(new CustomEvent('question-change'));
			setPlayers([...currentPlayers]);
		}
	};

	const handleSetRound = (round: 'menu' | 'round-1' | 'round-2' | 'final') => {
		setAppData('round', round);
	};

	return {
		appData,
		players,
		balances,
		setBalances,
		pos,
		panelRef,
		handleMouseDown,
		getCurrentAnswer,
		handleSetBalance,
		handleSetRound,
	};
}
