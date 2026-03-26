// Этот файл был создан Claude Opus 4.6
import { fill, type Pixel } from '@/shared';

const W = '#FFFFFF';

export const mask = (): Pixel[] => {
	const m = '#1A1A2E',
		a = '#C0392B';
	return [
		...fill(12, 12, 24, 7, m),
		...fill(15, 14, 6, 4, '#000'),
		...fill(27, 14, 6, 4, '#000'),
		...fill(17, 15, 2, 2, W),
		...fill(29, 15, 2, 2, W),
		...fill(12, 12, 24, 1, a),
		...fill(9, 14, 3, 3, m),
		...fill(36, 14, 3, 3, m),
	];
};
