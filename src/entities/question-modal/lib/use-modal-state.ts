// Этот файл был создан Claude Opus 4.6
import { useState, useEffect } from 'react';
import { getItem, STORAGE_KEYS, type PlayerData, type AppData } from '@/shared';
import {
	getActiveQuestion,
	setActiveQuestion as saveActiveQuestion,
	onQuestionChange,
	getCatInPokeData,
} from './question-storage';

export type ModalPhase = 'catinpoke-select' | 'catinpoke-bet' | 'auction-intro' | 'question';

export function useModalState() {
	const [activeQuestion, setActiveQuestion] = useState(getActiveQuestion());
	const [phase, setPhase] = useState<ModalPhase>('question');
	const [players, setPlayers] = useState<PlayerData[]>(
		getItem<PlayerData[]>(STORAGE_KEYS.players) ?? [],
	);

	useEffect(() => {
		return onQuestionChange(() => {
			const aq = getActiveQuestion();
			setActiveQuestion(aq);
			setPlayers(getItem<PlayerData[]>(STORAGE_KEYS.players) ?? []);
			if (!aq?.show) {
				setPhase('question');
				return;
			}
			if (aq.questionType === 'catinpoke') {
				if (aq.activePlayer !== null && aq.bet !== undefined) {
					setPhase('question');
				} else if (aq.activePlayer !== null) {
					setPhase('catinpoke-bet');
				} else {
					setPhase('catinpoke-select');
				}
			} else if (aq.questionType === 'auction') {
				if (aq.activePlayer !== null && aq.bet !== undefined) {
					setPhase('question');
				} else {
					setPhase('auction-intro');
				}
			} else {
				setPhase('question');
			}
		});
	}, []);

	const handleCatPlayerSelect = (playerId: number) => {
		const updated = {
			...activeQuestion!,
			activePlayer: playerId,
			pausedAt: Date.now(),
		};
		saveActiveQuestion(updated);
		setPhase('catinpoke-bet');
	};

	const handleCatBetSelect = (bet: number) => {
		const updated = {
			...activeQuestion!,
			bet,
			timeStarted: Date.now(),
			pausedAt: null,
		};
		saveActiveQuestion(updated);
		setPhase('question');
	};

	const handleAuctionComplete = (playerId: number, bid: number) => {
		const updated = {
			...activeQuestion!,
			activePlayer: playerId,
			bet: bid,
			timeStarted: Date.now(),
			pausedAt: null,
		};
		saveActiveQuestion(updated);
		setPhase('question');
	};

	const getCatBetData = () => {
		const catData =
			activeQuestion?.catInPokeIndex !== undefined
				? getCatInPokeData(activeQuestion.catInPokeIndex)
				: null;
		const appData = getItem<AppData>(STORAGE_KEYS.appData);
		const isRound2 = appData?.round === 'round-2';
		const minBet = isRound2 ? 200 : 100;
		const maxBet = isRound2 ? 1000 : 500;
		return { catData, minBet, maxBet };
	};

	const getOtherPlayers = () => {
		const appData = getItem<AppData>(STORAGE_KEYS.appData);
		const move = appData?.move as number;
		return players.filter((p) => p.id !== move);
	};

	return {
		activeQuestion,
		phase,
		players,
		handleCatPlayerSelect,
		handleCatBetSelect,
		handleAuctionComplete,
		getCatBetData,
		getOtherPlayers,
	};
}
