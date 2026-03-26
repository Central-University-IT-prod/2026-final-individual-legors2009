// [path]: src/shared/lib/get-keys-for-count.ts

import { PLAYER_KEYS } from '../config';

export function getKeysForCount(count: number): string[] {
	const all = [...PLAYER_KEYS];
	const len = all.length;

	if (count >= len) return all;
	if (count <= 0) return [];

	const indices: number[] = [];
	let left = 0;
	let right = len - 1;
	let remaining = count;

	while (remaining > 0) {
		indices.push(left);
		remaining--;
		if (remaining <= 0) break;
		indices.push(right);
		remaining--;
		left++;
		right--;
	}

	indices.sort((a, b) => a - b);
	return indices.map((i) => all[i]);
}
