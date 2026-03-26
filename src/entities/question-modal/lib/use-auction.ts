// Этот файл был создан Claude Opus 4.6
import { useState, useEffect } from 'react';
import { getItem, setItem, removeItem, STORAGE_KEYS } from '@/shared';
import type { AuctionState, UseAuctionOptions } from './auction-types';
import { createInitialAuctionState, findNextBidder } from './auction-utils';

export function useAuction({ players, nominal, movePlayer, onComplete }: UseAuctionOptions) {
	const [auction, setAuction] = useState<AuctionState>(() => {
		const saved = getItem<AuctionState>(STORAGE_KEYS.auction);
		return saved ?? createInitialAuctionState(players, nominal, movePlayer);
	});

	useEffect(() => {
		setItem(STORAGE_KEYS.auction, auction);
	}, [auction]);

	const finishAuction = (state: AuctionState) => {
		removeItem(STORAGE_KEYS.auction);
		onComplete(state.currentWinner, state.currentBid);
	};

	const placeBid = (amount: number) => {
		if (!auction.biddingActive || auction.currentBidderIdx < 0) return;

		const bidderId = auction.biddingOrder[auction.currentBidderIdx];
		const player = players[bidderId];

		if (amount <= auction.currentBid || amount > player.balance) return;
		if (auction.isVaBank) return;

		const newState: AuctionState = {
			...auction,
			currentBid: amount,
			currentWinner: bidderId,
			isVaBank: false,
		};

		const nextIdx = findNextBidder(newState, auction.currentBidderIdx);
		if (nextIdx === null) {
			finishAuction(newState);
			return;
		}

		setAuction({ ...newState, currentBidderIdx: nextIdx });
	};

	const placeVaBank = () => {
		if (!auction.biddingActive || auction.currentBidderIdx < 0) return;

		const bidderId = auction.biddingOrder[auction.currentBidderIdx];
		const player = players[bidderId];

		if (player.balance <= auction.currentBid) return;

		const newState: AuctionState = {
			...auction,
			currentBid: player.balance,
			currentWinner: bidderId,
			isVaBank: true,
		};

		const nextIdx = findNextBidder(newState, auction.currentBidderIdx);
		if (nextIdx === null) {
			finishAuction(newState);
			return;
		}

		setAuction({ ...newState, currentBidderIdx: nextIdx });
	};

	const pass = () => {
		if (!auction.biddingActive || auction.currentBidderIdx < 0) return;

		const bidderId = auction.biddingOrder[auction.currentBidderIdx];
		const newPassed = [...auction.passedPlayers, bidderId];

		const newState: AuctionState = {
			...auction,
			passedPlayers: newPassed,
		};

		const remaining = newState.biddingOrder.filter((id) => !newPassed.includes(id));
		if (remaining.length <= 1) {
			finishAuction(newState);
			return;
		}

		const nextIdx = findNextBidder(newState, auction.currentBidderIdx);
		if (nextIdx === null) {
			finishAuction(newState);
			return;
		}

		setAuction({ ...newState, currentBidderIdx: nextIdx });
	};

	const acceptNoBid = () => {
		finishAuction(auction);
	};

	const currentBidderId =
		auction.biddingActive && auction.currentBidderIdx >= 0
			? auction.biddingOrder[auction.currentBidderIdx]
			: null;

	return {
		auction,
		currentBidderId,
		placeBid,
		placeVaBank,
		pass,
		acceptNoBid,
	};
}
