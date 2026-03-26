// [path]: src/widgets/player-setup/ui/player-setup.tsx

'use client';

import { useState, useLayoutEffect, useEffect } from 'react';
import { UserPlus, UserMinus } from 'lucide-react';
import {
	getItem,
	setItem,
	STORAGE_KEYS,
	MIN_PLAYERS,
	MAX_PLAYERS,
	DEFAULT_PLAYER_COUNT,
	type PlayerData,
} from '@/shared';
import { setAppData, createDefaultPlayers } from '@/entities';
import { PlayerCard } from '@/features';
import {
	addPlayer,
	removePlayer,
	updatePlayer,
	confirmPlayer,
	resetPlayer,
} from '../lib/CRUDPlayers';
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function isValidSavedPlayers(saved: unknown): saved is PlayerData[] {
	return (
		Array.isArray(saved) &&
		saved.length >= MIN_PLAYERS &&
		saved.length <= MAX_PLAYERS &&
		saved.every((p) => typeof p === 'object' && p !== null && 'id' in p && 'name' in p)
	);
}

const GRID_CLASSES: Record<number, string> = {
	2: 'grid-cols-2 max-w-[680px]',
	3: 'grid-cols-3 max-w-[1000px]',
	4: 'grid-cols-2 lg:grid-cols-4 max-w-[1350px]',
	5: 'grid-cols-3 lg:grid-cols-5 max-w-[1650px]',
};

export function PlayerSetup() {
	const [players, setPlayers] = useState<PlayerData[] | null>(null);

	useIsomorphicLayoutEffect(() => {
		const saved = getItem<PlayerData[]>(STORAGE_KEYS.players);
		setPlayers(isValidSavedPlayers(saved) ? saved : createDefaultPlayers(DEFAULT_PLAYER_COUNT));
	}, []);

	useEffect(() => {
		if (players) setItem(STORAGE_KEYS.players, players);
	}, [players]);

	if (!players) return null;

	const allLocked = players.every((p) => p.locked);
	const anyLocked = players.some((p) => p.locked);
	const count = players.length;

	return (
		<div className="font-mono text-foreground mt-30 ">
			<div className={`${GRID_CLASSES[count]} mx-auto`}>
				<div className="flex items-center justify-center gap-4 mb-6">
					<button
						onClick={() => setPlayers(removePlayer(players))}
						disabled={count <= MIN_PLAYERS || anyLocked}
						aria-label="Убрать игрока"
						className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
					>
						<UserMinus size={20} />
					</button>
					<span className="text-lg font-bold">Игроков: {count}</span>
					<button
						onClick={() => setPlayers(addPlayer(players))}
						disabled={count >= MAX_PLAYERS || anyLocked}
						aria-label="Добавить игрока"
						className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
					>
						<UserPlus size={20} />
					</button>
				</div>

				<div className={`grid ${GRID_CLASSES[count] ?? 'grid-cols-3'} gap-5`}>
					{players.map((p, i) => (
						<PlayerCard
							key={i}
							index={i}
							player={p}
							onUpdate={(pl) => setPlayers(updatePlayer(i, pl, players))}
							onConfirm={() => setPlayers(confirmPlayer(i, players))}
							onReset={() => setPlayers(resetPlayer(i, players))}
							playerCount={count}
						/>
					))}
				</div>

				{allLocked && (
					<div className="text-center mt-8 animate-scale-in">
						<button
							className="inline-block px-8 py-3.5 rounded-[14px] border-2 cursor-pointer border-[rgba(46,204,113,0.4)] bg-[rgba(46,204,113,0.08)] text-sm font-bold text-[#2ECC71] tracking-[1px]"
							onClick={() => {
								setAppData('round', 'round-1');
							}}
						>
							&#10003; ВСЕ ИГРОКИ ГОТОВЫ
						</button>
					</div>
				)}
			</div>
		</div>
	);
}
