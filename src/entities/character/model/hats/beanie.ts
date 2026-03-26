// Этот файл был создан Claude Opus 4.6
import { fill, bmp, darken, type Pixel } from '@/shared';

const W = '#FFFFFF';

export const beanie = (): Pixel[] => {
	const m = '#2ECC71',
		s = '#27AE60',
		f = darken(m, 0.2);
	return [
		...fill(22, 0, 4, 2, W),
		...fill(21, 1, 6, 1, W),
		...fill(12, 2, 24, 3, m),
		...fill(14, 1, 20, 1, m),
		...fill(12, 4, 24, 1, s),
		...fill(10, 5, 28, 3, f),
		...bmp(['#.#.#.#.#.#.#.#.#.#.#.#.#.#'], 10, 6, darken(f, 0.1)),
	];
};
