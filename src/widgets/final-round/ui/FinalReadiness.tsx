// Этот файл был создан Claude Opus 4.6
'use client';

import { PixelSVG, GameLayout, GameButton, type PlayerData } from '@/shared';
import { buildCharacterPixels } from '@/entities';

interface FinalReadinessProps {
	player: PlayerData;
	onReady: () => void;
}

export function FinalReadiness({ player, onReady }: FinalReadinessProps) {
	return (
		<GameLayout>
			<h1 className="text-5xl font-bold mb-8">Финальный раунд</h1>
			<p className="text-xl text-muted-foreground mb-6">Передайте устройство игроку:</p>

			<div className="flex items-center justify-center gap-4 mb-8">
				<PixelSVG
					pixels={buildCharacterPixels(player.config)}
					size={96}
					bg="var(--pixel-bg)"
					className="rounded-xl"
				/>
				<p className="text-3xl font-bold">{player.name}</p>
			</div>

			<GameButton onClick={onReady}>Я готов</GameButton>
		</GameLayout>
	);
}
