// Этот файл был создан Claude Opus 4.6
import { fill, type Pixel } from '@/shared';

export const sunglasses = (): Pixel[] => {
	const f = '#111',
		l = '#1A1A2E';
	return [
		...fill(15, 14, 7, 5, l),
		...fill(26, 14, 7, 5, l),
		...fill(14, 13, 9, 1, f),
		...fill(25, 13, 9, 1, f),
		...fill(14, 19, 9, 1, f),
		...fill(25, 19, 9, 1, f),
		...fill(14, 13, 1, 7, f),
		...fill(22, 13, 1, 7, f),
		...fill(25, 13, 1, 7, f),
		...fill(33, 13, 1, 7, f),
		...fill(22, 15, 4, 1, f),
		...fill(10, 15, 4, 1, f),
		...fill(34, 15, 4, 1, f),
		...fill(16, 15, 1, 1, '#4A6FA5'),
		...fill(27, 15, 1, 1, '#4A6FA5'),
	];
};
