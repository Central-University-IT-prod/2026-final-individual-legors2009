// Этот файл был создан Claude Opus 4.6
import { fill, darken, type Pixel } from '@/shared';

const W = '#FFFFFF';

export const cap = (): Pixel[] => {
	const c = '#E74C3C',
		d = darken(c, 0.15),
		v = darken(c, 0.25);
	return [
		...fill(11, 2, 26, 4, c),
		...fill(12, 1, 24, 1, c),
		...fill(14, 0, 20, 1, c),
		...fill(11, 4, 6, 2, d),
		...fill(9, 6, 32, 2, v),
		...fill(35, 5, 6, 1, v),
		...fill(23, 0, 2, 1, W),
	];
};
