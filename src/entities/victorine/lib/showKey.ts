// [path]: src/entities/victorine/lib/showKey.ts

import type { PlayerData } from '@/shared';

export function showKey(player: PlayerData): string {
	const key = player.key;
	if (key == ' ') {
		return 'Пробел';
	}
	return key;
}
