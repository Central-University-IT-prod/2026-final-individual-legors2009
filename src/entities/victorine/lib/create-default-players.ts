// [path]: src/entities/victorine/lib/create-default-players.ts

import {
	DEFAULT_CHARACTER_CONFIG,
	SHIRT_COLORS,
	DEFAULT_PLAYER_COUNT,
	getKeysForCount,
	type PlayerData,
} from '@/shared';

const CHARACTER_IDS = [0, 2, 5, 3, 1];

export function createDefaultPlayers(count: number = DEFAULT_PLAYER_COUNT): PlayerData[] {
	return Array.from({ length: count }, (_, i) => ({
		id: i,
		name: '',
		balance: 0,
		config: {
			...DEFAULT_CHARACTER_CONFIG,
			characterId: CHARACTER_IDS[i % CHARACTER_IDS.length],
			shirtColor: SHIRT_COLORS[i % SHIRT_COLORS.length].hex,
		},
		locked: false,
		key: getKeysForCount(count)[i],
	}));
}
