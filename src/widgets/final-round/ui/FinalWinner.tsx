// Этот файл был создан Claude Opus 4.6
'use client';

import { GameLayout, GameButton, ScoreTable, type PlayerData } from '@/shared';
import { buildCharacterPixels } from '@/entities';

interface FinalWinnerProps {
	players: PlayerData[];
	onFinish: () => void;
}

export function FinalWinner({ players, onFinish }: FinalWinnerProps) {
	return (
		<GameLayout>
			<h1 className="text-5xl font-bold mb-8">Игра окончена!</h1>
			<ScoreTable players={players} highlightWinner buildPixels={buildCharacterPixels} />
			<GameButton onClick={onFinish}>Новая игра</GameButton>
		</GameLayout>
	);
}
