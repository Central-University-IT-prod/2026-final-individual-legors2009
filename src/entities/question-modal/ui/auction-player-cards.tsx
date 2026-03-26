// Этот файл был создан Claude Opus 4.6
'use client';

import { PixelSVG, type PlayerData } from '@/shared';
import { buildCharacterPixels } from '@/entities/character';
import type { AuctionState } from '../lib/auction-types';

interface AuctionPlayerCardsProps {
	players: PlayerData[];
	auction: AuctionState;
	currentBidderId: number | null;
}

export function AuctionPlayerCards({ players, auction, currentBidderId }: AuctionPlayerCardsProps) {
	return (
		<div className="flex items-start gap-4 w-full justify-center">
			{players.map((player) => {
				const isPassed = auction.passedPlayers.includes(player.id);
				const isActive = player.id === currentBidderId;
				const isWinner = player.id === auction.currentWinner;

				return (
					<div
						key={player.key}
						className={`flex flex-col items-center gap-0.5 rounded-xl p-2 border-2 transition-all ${
							isActive
								? 'border-yellow-500 bg-yellow-500/10'
								: isPassed
									? 'border-transparent bg-secondary/50 opacity-40'
									: isWinner
										? 'border-primary/50 bg-secondary'
										: 'border-transparent bg-secondary'
						}`}
					>
						<PixelSVG
							pixels={buildCharacterPixels(player.config)}
							size={56}
							bg="var(--pixel-bg)"
							className="rounded-lg"
						/>
						<span className="text-sm font-bold">{player.name}</span>
						<span className="text-xs text-primary">{player.balance}</span>
						{isPassed && <span className="text-xs text-muted-foreground">Пас</span>}
						{isWinner && !isPassed && <span className="text-xs text-yellow-400">Лидер</span>}
					</div>
				);
			})}
		</div>
	);
}
