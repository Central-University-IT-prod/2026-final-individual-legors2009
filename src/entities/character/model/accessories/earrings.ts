// Этот файл был создан Claude Opus 4.6
import { fill, type Pixel } from '@/shared';

export const earrings = (): Pixel[] => {
	return [
		...fill(10, 16, 1, 1, '#FFD700'),
		...fill(10, 17, 1, 1, '#DAA520'),
		...fill(9, 18, 3, 1, '#FFD700'),
		...fill(10, 19, 1, 2, '#E74C3C'),
		...fill(37, 16, 1, 1, '#FFD700'),
		...fill(37, 17, 1, 1, '#DAA520'),
		...fill(36, 18, 3, 1, '#FFD700'),
		...fill(37, 19, 1, 2, '#E74C3C'),
	];
};
