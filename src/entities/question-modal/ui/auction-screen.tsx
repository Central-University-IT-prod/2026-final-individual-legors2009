// Этот файл был создан Claude Opus 4.6
'use client';

import type { PlayerData } from '@/shared';
import { useAuction } from '../lib/use-auction';
import { AuctionPlayerCards } from './auction-player-cards';
import { AuctionBiddingPanel } from './auction-bidding-panel';

interface AuctionScreenProps {
	players: PlayerData[];
	nominal: number;
	movePlayer: number;
	themeName: string;
	onComplete: (playerId: number, bid: number) => void;
}

export function AuctionScreen({
	players,
	nominal,
	movePlayer,
	themeName,
	onComplete,
}: AuctionScreenProps) {
	const { auction, currentBidderId, placeBid, placeVaBank, pass, acceptNoBid } = useAuction({
		players,
		nominal,
		movePlayer,
		onComplete,
	});

	const currentPlayer = currentBidderId !== null ? players[currentBidderId] : null;

	return (
		<div className="flex flex-col items-center gap-3 w-full max-w-2xl">
			<div className="flex items-center gap-4">
				<div className="rounded-lg px-6 py-1.5 border-2 border-yellow-500 bg-yellow-500/10">
					<span className="text-2xl font-bold">Аукцион!</span>
				</div>
				<div className="text-lg text-muted-foreground">
					Тема: <span className="text-foreground font-bold">{themeName}</span>
				</div>
			</div>

			<div className="rounded-lg border-2 border-yellow-500 bg-yellow-500/5 px-5 py-1.5 text-center">
				<span className="text-xl font-bold text-yellow-400">Ставка: {auction.currentBid}</span>
				{auction.isVaBank && <span className="ml-2 text-sm text-yellow-300">(Ва-банк!)</span>}
			</div>

			<AuctionPlayerCards players={players} auction={auction} currentBidderId={currentBidderId} />

			<AuctionBiddingPanel
				auction={auction}
				currentPlayer={currentPlayer}
				movePlayer={movePlayer}
				players={players}
				nominal={nominal}
				placeBid={placeBid}
				placeVaBank={placeVaBank}
				pass={pass}
				acceptNoBid={acceptNoBid}
			/>
		</div>
	);
}
