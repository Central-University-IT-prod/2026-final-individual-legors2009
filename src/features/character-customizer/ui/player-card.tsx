// [path]: src/features/character-customizer/ui/player-card.tsx
// Этот файл был создан Claude Opus 4.6

'use client';

import { useState } from 'react';
import {
	validateName,
	MIN_NAME_LENGTH,
	MAX_NAME_LENGTH,
	type CharacterConfig,
	type PlayerData,
} from '@/shared';
import { buildCharacterPixels } from '@/entities';
import { CharacterCarousel } from './character-carousel';
import { CustomizerPanel } from './customizer-panel';
import { PlayerCardActions } from './player-card-actions';
import { LockedBadge } from './locked-badge';

interface PlayerCardProps {
	index: number;
	player: PlayerData;
	onUpdate: (player: PlayerData) => void;
	onConfirm: () => void;
	onReset: () => void;
	playerCount: number;
}

export function PlayerCard({
	index,
	player,
	onUpdate,
	onConfirm,
	onReset,
	playerCount,
}: PlayerCardProps) {
	const [showCustom, setShowCustom] = useState(false);
	const [slideDir, setSlideDir] = useState<'right' | 'left'>('right');
	const [slideKey, setSlideKey] = useState(0);

	const cfg = player.config;
	const pixels = buildCharacterPixels(cfg);
	const locked = player.locked;
	const nameErr = player.name.length > 0 ? validateName(player.name) : null;
	const canConfirm = !nameErr && player.name.trim().length >= MIN_NAME_LENGTH;

	const upd = (partial: Partial<CharacterConfig>) =>
		onUpdate({ ...player, config: { ...cfg, ...partial } });

	const go = (dir: number) => {
		setSlideDir(dir > 0 ? 'right' : 'left');
		upd({ characterId: (cfg.characterId + dir + 8) % 8 });
		setSlideKey((k) => k + 1);
	};

	const goTo = (i: number) => {
		setSlideDir(i > cfg.characterId ? 'right' : 'left');
		upd({ characterId: i });
		setSlideKey((k) => k + 1);
	};

	return (
		<div
			className={`flex flex-col gap-3.5 rounded-[20px] bg-foreground/[0.02] border-2 p-5 relative overflow-hidden animate-fade-up ${
				locked ? 'border-[rgba(46,204,113,0.4)]' : 'border-foreground/[0.06]'
			}`}
			style={{ animationDelay: `${index * 100}ms` }}
		>
			<div className="text-[10px] uppercase tracking-[2px] text-muted-foreground text-center">
				Игрок {index + 1}
			</div>

			{locked && <LockedBadge />}

			{!showCustom ? (
				<>
					<CharacterCarousel
						pixels={pixels}
						characterId={cfg.characterId}
						slideKey={slideKey}
						slideDir={slideDir}
						locked={locked}
						onGo={go}
						onGoTo={goTo}
						onCustomize={() => setShowCustom(true)}
						playerCount={playerCount}
					/>

					<div>
						<label htmlFor={`player-name-${index}`} className="sr-only">
							Имя игрока {index + 1}
						</label>
						<input
							id={`player-name-${index}`}
							className="w-full px-3.5 py-2.5 rounded-[10px] border-2 border-foreground/[0.08] bg-foreground/[0.04] text-foreground font-mono text-sm outline-none transition-all duration-200 box-border focus:border-[#F39C12] focus:bg-[rgba(243,156,18,0.05)] disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-muted-foreground"
							value={player.name}
							onChange={(e) => onUpdate({ ...player, name: e.target.value })}
							placeholder="Введи имя..."
							maxLength={MAX_NAME_LENGTH}
							disabled={locked}
						/>
						{nameErr && player.name.length > 0 && (
							<div className="text-[10px] text-[#E74C3C] mt-1 pl-1">{nameErr}</div>
						)}
					</div>

					<PlayerCardActions
						locked={locked}
						canConfirm={canConfirm}
						onConfirm={onConfirm}
						onReset={onReset}
						player={player}
					/>
				</>
			) : (
				<CustomizerPanel cfg={cfg} pixels={pixels} onBack={() => setShowCustom(false)} upd={upd} />
			)}
		</div>
	);
}
