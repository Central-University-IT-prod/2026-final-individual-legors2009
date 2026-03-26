// Этот файл был создан Claude Opus 4.6
import { fill, type Pixel } from '@/shared';

export const headphones = (): Pixel[] => {
	const b = '#2C3E50',
		pd = '#34495E',
		a = '#E74C3C';
	return [
		...fill(11, 2, 26, 2, b),
		...fill(14, 1, 20, 1, b),
		...fill(18, 0, 12, 1, '#555'),
		...fill(6, 12, 6, 9, pd),
		...fill(7, 13, 4, 7, a),
		...fill(9, 4, 3, 8, b),
		...fill(36, 12, 6, 9, pd),
		...fill(37, 13, 4, 7, a),
		...fill(36, 4, 3, 8, b),
	];
};
