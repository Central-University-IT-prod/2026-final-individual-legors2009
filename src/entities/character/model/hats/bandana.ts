// Этот файл был создан Claude Opus 4.6
import { fill, bmp, darken, type Pixel } from '@/shared';

export const bandana = (): Pixel[] => {
	const m = '#E67E22',
		md = darken(m, 0.15),
		pa = '#F39C12';
	return [
		...fill(10, 5, 28, 3, m),
		...fill(37, 6, 3, 2, m),
		...fill(39, 7, 3, 4, md),
		...fill(41, 10, 2, 3, md),
		...fill(40, 12, 2, 2, m),
		...bmp(['#.#.#.#.#.#.#.#.#.#.#.#.#.#'], 10, 5, pa),
		...bmp(['#.#.#.#.#.#.#.#.#.#.#.#.#.#'], 10, 7, pa),
	];
};
