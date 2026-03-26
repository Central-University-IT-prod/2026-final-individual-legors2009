// Этот файл был создан Claude Opus 4.6
import type { PlayerData } from '@/shared';
import type { AuctionState } from './auction-types';

export function createInitialAuctionState(
	players: PlayerData[],
	nominal: number,
	movePlayer: number,
): AuctionState {
	const ids = players.map((p) => p.id);
	const moveIdx = ids.indexOf(movePlayer);
	const order: number[] = [];
	for (let i = 0; i < ids.length; i++) {
		order.push(ids[(moveIdx + i) % ids.length]);
	}

	// Мин. ставка = номинал, макс. = баланс. Если баланс <= 0 — не может ставить.
	const autoPassed = order.filter((id) => id !== movePlayer && players[id].balance <= 0);

	// Есть ли хоть один игрок, который может перебить номинал?
	const canBidPlayers = order.filter(
		(id) => id !== movePlayer && !autoPassed.includes(id) && players[id].balance > nominal,
	);
	const biddingActive = canBidPlayers.length > 0;

	// Первый ставящий — следующий после movePlayer, который не спасовал
	let firstIdx = -1;
	if (biddingActive) {
		for (let i = 1; i < order.length; i++) {
			if (!autoPassed.includes(order[i]) && players[order[i]].balance > nominal) {
				firstIdx = i;
				break;
			}
		}
	}

	return {
		currentBid: nominal,
		currentWinner: movePlayer,
		biddingOrder: order,
		currentBidderIdx: firstIdx,
		passedPlayers: autoPassed,
		isVaBank: false,
		biddingActive,
	};
}

export function findNextBidder(state: AuctionState, afterIdx: number): number | null {
	const { biddingOrder, passedPlayers, currentWinner } = state;
	for (let i = 1; i < biddingOrder.length; i++) {
		const idx = (afterIdx + i) % biddingOrder.length;
		const id = biddingOrder[idx];
		if (!passedPlayers.includes(id) && id !== currentWinner) {
			return idx;
		}
	}
	return null;
}
