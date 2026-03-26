// Этот файл был создан Claude Opus 4.6
'use client';

import { PixelSVG, GameLayout, GameButton, type PlayerData, type GameData } from '@/shared';
import { getItem, STORAGE_KEYS, checkAnswer } from '@/shared';
import { buildCharacterPixels } from '@/entities';
import type { FinalRoundData } from '@/shared';

interface FinalRevealProps {
	data: FinalRoundData;
	players: PlayerData[];
	onNext: () => void;
}

export function FinalReveal({ data, players, onNext }: FinalRevealProps) {
	const gameData = getItem<GameData>(STORAGE_KEYS.gameData);
	const correctAnswer = gameData?.finalRound.answer ?? '';
	const revealedPlayers = data.eligiblePlayers.slice(0, data.revealIdx);

	return (
		<GameLayout>
			<h1 className="text-5xl font-bold mb-8">Результаты</h1>

			<div className="space-y-4 mb-8">
				{revealedPlayers.map((playerId) => {
					const player = players.find((p) => p.id === playerId);
					if (!player) return null;

					const answer = data.answers[playerId] ?? '';
					const bet = data.bets[playerId] ?? 0;
					const isCorrect = checkAnswer(answer, correctAnswer);

					return (
						<div
							key={playerId}
							className={`flex items-center gap-4 p-4 rounded-xl border-2 ${
								isCorrect ? 'border-green-500 bg-green-500/10' : 'border-red-500 bg-red-500/10'
							}`}
						>
							<PixelSVG
								pixels={buildCharacterPixels(player.config)}
								size={64}
								bg="var(--pixel-bg)"
								className="rounded-lg"
							/>
							<div className="flex-1 text-left">
								<p className="text-xl font-bold">{player.name}</p>
								<p className="text-muted-foreground">Ответ: {answer || '(нет ответа)'}</p>
							</div>
							<p className={`text-2xl font-bold ${isCorrect ? 'text-green-500' : 'text-red-500'}`}>
								{isCorrect ? '+' : '-'}
								{bet}
							</p>
						</div>
					);
				})}
			</div>

			<p className="text-lg text-muted-foreground mb-4">
				Правильный ответ: <span className="text-primary font-bold">{correctAnswer}</span>
			</p>

			<GameButton onClick={onNext}>
				{data.revealIdx < data.eligiblePlayers.length ? 'Раскрыть следующего' : 'Итоги'}
			</GameButton>
		</GameLayout>
	);
}
