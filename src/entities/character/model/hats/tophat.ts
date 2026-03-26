// Этот файл был создан Claude Opus 4.6
import { fill, type Pixel } from '@/shared';

export const tophat = (): Pixel[] => {
	const h = '#1A1A2E',
		hd = '#0E0E15',
		bd = '#C0392B';
	return [
		...fill(14, 0, 20, 8, h),
		...fill(14, 0, 3, 8, hd),
		...fill(14, 6, 20, 1, bd),
		...fill(21, 5, 6, 2, '#FFD700'),
		...fill(23, 5, 2, 2, h),
		...fill(8, 8, 32, 2, h),
		...fill(8, 8, 4, 2, hd),
	];
};
