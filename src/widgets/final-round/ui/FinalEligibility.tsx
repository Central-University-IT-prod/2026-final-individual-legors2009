// Этот файл был создан Claude Opus 4.6
'use client';

import { PixelSVG, GameLayout, GameButton, type PlayerData } from '@/shared';
import { buildCharacterPixels } from '@/entities';

interface FinalEligibilityProps {
	eligiblePlayers: PlayerData[];
	allPlayers: PlayerData[];
	onStart: () => void;
	onFinish: () => void;
}

function PlayerGrid({
	allPlayers,
	eligiblePlayers,
}: Pick<FinalEligibilityProps, 'allPlayers' | 'eligiblePlayers'>) {
	return (
		<div className="flex justify-center gap-8 mb-8">
			{allPlayers.map((player) => {
				const isEligible = eligiblePlayers.some((ep) => ep.id === player.id);
				return (
					<div
						key={player.key}
						className={`flex flex-col items-center gap-2 ${!isEligible ? 'opacity-30' : ''}`}
					>
						<PixelSVG
							pixels={buildCharacterPixels(player.config)}
							size={96}
							bg="var(--pixel-bg)"
							className="rounded-xl"
						/>
						<p className="text-xl font-bold">{player.name}</p>
						<p className={`text-lg ${isEligible ? 'text-primary' : 'text-destructive'}`}>
							{player.balance} очков
						</p>
						{!isEligible && <p className="text-sm text-destructive">Не прошёл</p>}
					</div>
				);
			})}
		</div>
	);
}

export function FinalEligibility({
	eligiblePlayers,
	allPlayers,
	onStart,
	onFinish,
}: FinalEligibilityProps) {
	if (eligiblePlayers.length === 0) {
		return (
			<GameLayout>
				<h1 className="text-5xl font-bold mb-8">Финальный раунд</h1>
				<p className="text-2xl text-muted-foreground mb-8">Нет игроков с положительным балансом</p>
				<GameButton onClick={onFinish}>Завершить игру</GameButton>
			</GameLayout>
		);
	}

	if (eligiblePlayers.length === 1) {
		return (
			<GameLayout>
				<h1 className="text-5xl font-bold mb-8">Финальный раунд</h1>
				<p className="text-2xl text-muted-foreground mb-4">
					Только один игрок с положительным балансом
				</p>
				<PlayerGrid allPlayers={allPlayers} eligiblePlayers={eligiblePlayers} />
				<GameButton onClick={onFinish}>Новая игра</GameButton>
			</GameLayout>
		);
	}

	return (
		<GameLayout>
			<h1 className="text-5xl font-bold mb-8">Финальный раунд</h1>
			<p className="text-xl text-muted-foreground mb-6">Участники финала:</p>
			<PlayerGrid allPlayers={allPlayers} eligiblePlayers={eligiblePlayers} />
			<GameButton onClick={onStart}>Начать финал</GameButton>
		</GameLayout>
	);
}
