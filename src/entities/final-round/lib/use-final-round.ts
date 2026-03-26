// [path]: src/entities/final-round/lib/use-final-round.ts

'use client';

import { useState, useEffect } from 'react';
import type { FinalRoundData } from '@/shared';
import { getFinalData, onFinalChange } from './final-storage';
import {
	initializeFinalRound,
	startFinal,
	startBetting,
	placeBet,
	confirmReady,
	submitAnswer,
	revealNext,
	finishGame,
} from './final-round-actions';

export function useFinalRound() {
	const [data, setData] = useState<FinalRoundData | null>(getFinalData);

	useEffect(() => {
		return onFinalChange(() => {
			setData(getFinalData());
		});
	}, []);

	return {
		data,
		initialize: initializeFinalRound,
		startFinal,
		startBetting,
		placeBet,
		confirmReady,
		submitAnswer,
		revealNext,
		finishGame,
	};
}
