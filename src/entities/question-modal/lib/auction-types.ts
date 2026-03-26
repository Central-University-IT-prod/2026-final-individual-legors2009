// Этот файл был создан Claude Opus 4.6
import type { PlayerData } from '@/shared';

export interface AuctionState {
	currentBid: number;
	currentWinner: number;
	biddingOrder: number[];
	currentBidderIdx: number;
	passedPlayers: number[];
	isVaBank: boolean;
	biddingActive: boolean;
}

export interface UseAuctionOptions {
	players: PlayerData[];
	nominal: number;
	movePlayer: number;
	onComplete: (playerId: number, bid: number) => void;
}
