// Этот файл был создан Claude Opus 4.6
'use client';

import { useState } from 'react';
import { PixelSVG, GameLayout, GameButton, type PlayerData } from '@/shared';
import { buildCharacterPixels } from '@/entities';

interface FinalBettingProps {
	player: PlayerData;
	nextPlayer: PlayerData | null;
	onPlaceBet: (playerId: number, bet: number) => void;
}

export function FinalBetting({ player, nextPlayer, onPlaceBet }: FinalBettingProps) {
	const [betStr, setBetStr] = useState('');
	const [pendingBet, setPendingBet] = useState<number | null>(null);

	const handleSubmit = (e: { preventDefault: () => void }) => {
		e.preventDefault();
		const parsed = Number(betStr);
		const clampedBet = Math.max(1, Math.min(isNaN(parsed) ? 1 : parsed, player.balance));
		setPendingBet(clampedBet);
	};

	const handleConfirmHandover = () => {
		if (pendingBet !== null) {
			onPlaceBet(player.id, pendingBet);
			setPendingBet(null);
			setBetStr('');
		}
	};

	if (pendingBet !== null) {
		return (
			<GameLayout>
				<h1 className="text-5xl font-bold mb-8">Ставка принята!</h1>
				<p className="text-2xl text-muted-foreground mb-8">
					{nextPlayer
						? `Передайте устройство игроку ${nextPlayer.name}`
						: 'Все ставки сделаны. Передайте устройство ведущему.'}
				</p>
				{nextPlayer && (
					<PixelSVG
						pixels={buildCharacterPixels(nextPlayer.config)}
						size={96}
						bg="var(--pixel-bg)"
						className="rounded-xl mx-auto mb-8"
					/>
				)}
				<GameButton onClick={handleConfirmHandover}>Готово</GameButton>
			</GameLayout>
		);
	}

	const isValid =
		betStr !== '' &&
		!isNaN(Number(betStr)) &&
		Number(betStr) >= 1 &&
		Number(betStr) <= player.balance;

	return (
		<GameLayout>
			<h1 className="text-5xl font-bold mb-8">Секретная ставка</h1>
			<p className="text-xl text-muted-foreground mb-2">{player.name}, сделайте свою ставку</p>
			<p className="text-lg text-muted-foreground/70 mb-6">
				Остальные игроки, пожалуйста, отвернитесь!
			</p>

			<div className="flex items-center justify-center gap-4 mb-8">
				<PixelSVG
					pixels={buildCharacterPixels(player.config)}
					size={96}
					bg="var(--pixel-bg)"
					className="rounded-xl"
				/>
				<div className="text-left">
					<p className="text-3xl font-bold">{player.name}</p>
					<p className="text-xl text-primary">Баланс: {player.balance}</p>
				</div>
			</div>

			<form onSubmit={handleSubmit} className="max-w-sm mx-auto">
				<label htmlFor="bet-input" className="block text-lg mb-2">
					Ставка (1 — {player.balance})
				</label>
				<input
					id="bet-input"
					type="number"
					min={1}
					max={player.balance}
					value={betStr}
					onChange={(e) => setBetStr(e.target.value)}
					placeholder="Введите ставку"
					autoFocus
					className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground text-2xl text-center mb-4"
				/>
				<GameButton type="submit" disabled={!isValid}>
					Подтвердить ставку
				</GameButton>
			</form>
		</GameLayout>
	);
}
