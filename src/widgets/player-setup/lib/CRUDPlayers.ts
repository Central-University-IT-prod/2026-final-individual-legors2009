// [path]: src/widgets/player-setup/lib/CRUDPlayers.ts

import { createDefaultPlayers } from '@/entities';
import { MAX_PLAYERS, MIN_PLAYERS, getKeysForCount, PlayerData } from '@/shared';

const reassignKeys = (players: PlayerData[]): PlayerData[] => {
	const keys = getKeysForCount(players.length);
	return players.map((p, i) => ({ ...p, key: keys[i] }));
};

const addPlayer = (prev: PlayerData[]): PlayerData[] => {
	if (prev.length >= MAX_PLAYERS) return prev;
	const newPlayer = createDefaultPlayers(prev.length + 1);
	return reassignKeys([...prev, newPlayer[newPlayer.length - 1]]);
};

const removePlayer = (prev: PlayerData[]): PlayerData[] => {
	if (prev.length <= MIN_PLAYERS) return prev;
	return reassignKeys(prev.slice(0, -1));
};

const updatePlayer = (i: number, p: PlayerData, prev: PlayerData[]): PlayerData[] => {
	const n = [...prev];
	n[i] = p;
	return n;
};
const confirmPlayer = (i: number, prev: PlayerData[]): PlayerData[] => {
	const n = [...prev];
	n[i] = { ...n[i], locked: true };
	return n;
};
const resetPlayer = (i: number, prev: PlayerData[]): PlayerData[] => {
	const n = [...prev];
	n[i] = { ...n[i], locked: false };
	return n;
};
export { addPlayer, removePlayer, updatePlayer, confirmPlayer, resetPlayer };
