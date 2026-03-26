// Этот файл был создан Claude Opus 4.6
'use client';

import { useEffect } from 'react';
import { getItem, STORAGE_KEYS, type PlayerData, type GameData } from '@/shared';
import { useFinalRound } from '@/entities';
import { FinalEligibility } from './FinalEligibility';
import { FinalTheme } from './FinalTheme';
import { FinalBetting } from './FinalBetting';
import { FinalReadiness } from './FinalReadiness';
import { FinalAnswering } from './FinalAnswering';
import { FinalReveal } from './FinalReveal';
import { FinalWinner } from './FinalWinner';

export function FinalRound() {
	const {
		data,
		initialize,
		startFinal,
		startBetting,
		placeBet,
		confirmReady,
		submitAnswer,
		revealNext,
		finishGame,
	} = useFinalRound();

	const players = getItem<PlayerData[]>(STORAGE_KEYS.players) ?? [];
	const gameData = getItem<GameData>(STORAGE_KEYS.gameData);

	useEffect(() => {
		if (!data) initialize();
	}, [data, initialize]);

	if (!data || !gameData) return null;

	const eligiblePlayers = players.filter((p) => data.eligiblePlayers.includes(p.id));
	const currentPlayerId = data.eligiblePlayers[data.currentPlayerIdx];
	const currentPlayer = players.find((p) => p.id === currentPlayerId);
	const nextPlayerId = data.eligiblePlayers[data.currentPlayerIdx + 1];
	const nextPlayer =
		nextPlayerId !== undefined ? (players.find((p) => p.id === nextPlayerId) ?? null) : null;

	switch (data.phase) {
		case 'eligibility':
			return (
				<FinalEligibility
					eligiblePlayers={eligiblePlayers}
					allPlayers={players}
					onStart={startFinal}
					onFinish={finishGame}
				/>
			);

		case 'theme':
			return <FinalTheme theme={gameData.finalRound.theme} onNext={startBetting} />;

		case 'betting':
			if (!currentPlayer) return null;
			return <FinalBetting player={currentPlayer} nextPlayer={nextPlayer} onPlaceBet={placeBet} />;

		case 'readiness':
			if (!currentPlayer) return null;
			return <FinalReadiness player={currentPlayer} onReady={confirmReady} />;

		case 'answering':
			if (!currentPlayer) return null;
			return (
				<FinalAnswering
					player={currentPlayer}
					question={gameData.finalRound.question}
					timeStarted={data.timeStarted}
					onSubmit={submitAnswer}
				/>
			);

		case 'reveal':
			return <FinalReveal data={data} players={players} onNext={revealNext} />;

		case 'winner':
			return <FinalWinner players={players} onFinish={finishGame} />;

		default:
			return null;
	}
}
