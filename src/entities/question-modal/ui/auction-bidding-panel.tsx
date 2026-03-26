// Этот файл был создан Claude Opus 4.6
'use client';

import { useState } from 'react';
import type { PlayerData } from '@/shared';
import type { AuctionState } from '../lib/auction-types';

interface AuctionBiddingPanelProps {
	auction: AuctionState;
	currentPlayer: PlayerData | null;
	movePlayer: number;
	players: PlayerData[];
	nominal: number;
	placeBid: (amount: number) => void;
	placeVaBank: () => void;
	pass: () => void;
	acceptNoBid: () => void;
}

export function AuctionBiddingPanel({
	auction,
	currentPlayer,
	movePlayer,
	players,
	nominal,
	placeBid,
	placeVaBank,
	pass,
	acceptNoBid,
}: AuctionBiddingPanelProps) {
	const [bidInput, setBidInput] = useState('');

	const minBid = auction.currentBid + 1;
	const maxBid = currentPlayer?.balance ?? 0;

	const handleBidSubmit = () => {
		const amount = parseInt(bidInput, 10);
		if (!isNaN(amount)) {
			placeBid(amount);
			setBidInput('');
		}
	};

	if (auction.biddingActive && currentPlayer) {
		return (
			<div className="flex flex-col items-center gap-1.5 rounded-xl border-2 border-border bg-secondary/30 px-4 py-2 w-full">
				<div className="text-sm text-muted-foreground">
					Ход: <span className="text-foreground font-bold">{currentPlayer.name}</span>
				</div>
				<div className="flex items-center gap-2 flex-wrap justify-center">
					{!auction.isVaBank && maxBid >= minBid && (
						<>
							<input
								type="number"
								min={minBid}
								max={maxBid}
								value={bidInput}
								onChange={(e) => setBidInput(e.target.value)}
								placeholder={`${minBid}–${maxBid}`}
								aria-label="Сумма ставки"
								className="w-28 rounded-lg border-2 border-border bg-background px-2 py-1 text-center text-sm focus:border-yellow-500 focus:outline-none"
							/>
							<button
								onClick={handleBidSubmit}
								disabled={
									!bidInput || parseInt(bidInput, 10) < minBid || parseInt(bidInput, 10) > maxBid
								}
								className="rounded-lg bg-yellow-500 px-3 py-1 text-sm font-bold text-black hover:bg-yellow-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
							>
								Ставка
							</button>
						</>
					)}
					{currentPlayer.balance > auction.currentBid && (
						<button
							onClick={placeVaBank}
							className="rounded-lg bg-yellow-600 px-3 py-1 text-sm font-bold text-white hover:bg-yellow-500 transition-colors"
						>
							Ва-банк!
						</button>
					)}
					<button
						onClick={pass}
						className="rounded-lg bg-secondary px-3 py-1 text-sm font-bold text-muted-foreground hover:bg-secondary/80 border border-border transition-colors"
					>
						Пас
					</button>
				</div>
			</div>
		);
	}

	return (
		<div className="flex flex-col items-center gap-2 rounded-xl border-2 border-border bg-secondary/30 px-4 py-3 w-full">
			<div className="text-sm text-muted-foreground">
				Никто не может перебить ставку.{' '}
				<span className="text-foreground font-bold">{players[movePlayer]?.name}</span> отвечает за{' '}
				{nominal}.
			</div>
			<button
				onClick={acceptNoBid}
				className="rounded-lg bg-yellow-500 px-6 py-1.5 text-sm font-bold text-black hover:bg-yellow-400 transition-colors"
			>
				Начать вопрос
			</button>
		</div>
	);
}
