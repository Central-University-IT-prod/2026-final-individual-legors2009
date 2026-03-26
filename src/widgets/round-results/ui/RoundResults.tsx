// Этот файл был создан Claude Opus 4.6
'use client';

import { GameLayout, GameButton, ScoreTable, type PlayerData } from '@/shared';
import { buildCharacterPixels, setAppData } from '@/entities';

interface RoundResultsProps {
	players: PlayerData[];
	roundNumber: number;
}

export function RoundResults({ players, roundNumber }: RoundResultsProps) {
	const handleNextRound = () => {
		if (roundNumber === 1) {
			setAppData('round', 'round-2');
		} else {
			setAppData('round', 'final');
		}
	};

	return (
		<GameLayout>
			<h1 className="text-5xl font-bold mb-8">Итоги раунда {roundNumber}</h1>
			<ScoreTable players={players} buildPixels={buildCharacterPixels} />

			<p className="text-xl text-muted-foreground mb-8">
				{roundNumber === 1
					? 'Впереди второй раунд — стоимость вопросов удваивается!'
					: 'Впереди финальный раунд! Проходят только те, у кого положительный баланс.'}
			</p>

			<GameButton onClick={handleNextRound}>
				{roundNumber === 1 ? 'Второй раунд' : 'Финальный раунд'}
			</GameButton>
		</GameLayout>
	);
}
