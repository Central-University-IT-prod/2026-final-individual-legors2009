// [path]: src/widgets/Victory-table/ui/VictoryTable.tsx
'use client';

import { useState, useEffect } from 'react';
import { BaseTable, Player, loadGameData, onQuestionChange, onAppDataChange } from '@/entities';
import { getItem, STORAGE_KEYS, type PlayerData, type AppData, type SpecialCell } from '@/shared';
import { RoundResults } from '@/widgets';

function getRoundSpecials(all: SpecialCell[], round: AppData['round']): SpecialCell[] {
	if (round === 'round-1') return all.slice(0, 2);
	if (round === 'round-2') return all.slice(2, 4);
	return [];
}

export const VictoryTable = () => {
	const data = loadGameData();
	const [players, setPlayers] = useState(getItem<PlayerData[]>(STORAGE_KEYS.players));
	const [appData, setAppData] = useState(() => getItem<AppData>(STORAGE_KEYS.appData));

	useEffect(() => {
		const refresh = () => {
			setPlayers(getItem<PlayerData[]>(STORAGE_KEYS.players));
			setAppData(getItem<AppData>(STORAGE_KEYS.appData));
		};
		const unsubQuestion = onQuestionChange(refresh);
		const unsubApp = onAppDataChange(refresh);
		return () => {
			unsubQuestion();
			unsubApp();
		};
	}, []);

	if (!players || !appData) return <></>;

	const roundIndex = appData.round === 'round-2' ? 1 : 0;
	const roundNumber = roundIndex + 1;
	const catinpoke = getRoundSpecials(appData.catinpoke, appData.round);
	const auction = getRoundSpecials(appData.auction, appData.round);

	const totalQuestions =
		data.rounds[roundIndex].themes.length * data.rounds[roundIndex].themes[0].questions.length;
	const isRoundComplete = appData.answeredQuestions.length >= totalQuestions;

	if (isRoundComplete) {
		return <RoundResults players={players} roundNumber={roundNumber} />;
	}

	return (
		<div>
			<BaseTable
				round={data.rounds[roundIndex]}
				answeredQuestions={appData.answeredQuestions}
				catinpoke={catinpoke}
				auction={auction}
				catinpokeOffset={roundIndex * 2}
			/>
			<div
				className={`flex justify-center gap-16 px-8 relative z-101 ${players.length <= 3 ? 'max-w-4xl mx-auto' : ''}`}
			>
				{players.map((player) => (
					<Player player={player} key={player.key} />
				))}
			</div>
		</div>
	);
};
