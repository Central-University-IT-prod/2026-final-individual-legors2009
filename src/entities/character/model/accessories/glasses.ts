// Этот файл был создан Claude Opus 4.6
import { fill, type Pixel } from '@/shared';

export const glasses = (): Pixel[] => {
	const f = '#444';
	return [
		...fill(15, 14, 7, 1, f),
		...fill(15, 19, 7, 1, f),
		...fill(15, 14, 1, 6, f),
		...fill(21, 14, 1, 6, f),
		...fill(26, 14, 7, 1, f),
		...fill(26, 19, 7, 1, f),
		...fill(26, 14, 1, 6, f),
		...fill(32, 14, 1, 6, f),
		...fill(22, 16, 4, 1, f),
		...fill(11, 16, 4, 1, f),
		...fill(33, 16, 4, 1, f),
	];
};
