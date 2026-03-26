// Этот файл был создан Claude Opus 4.6
import { fill, bmp, type Pixel } from '@/shared';

export const scarf = (): Pixel[] => {
	const m = '#3498DB',
		s = '#2980B9';
	return [
		...fill(13, 28, 22, 4, m),
		...fill(12, 30, 24, 2, m),
		...fill(13, 29, 22, 1, s),
		...fill(10, 32, 6, 10, m),
		...fill(10, 35, 6, 1, s),
		...fill(10, 39, 6, 1, s),
		...bmp(['#.#.#.', '#.#.#.'], 10, 42, '#5DADE2'),
	];
};
