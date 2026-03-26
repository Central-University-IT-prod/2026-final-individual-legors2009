// Этот файл был создан Claude Opus 4.6
import { fill, bmp, type Pixel } from '@/shared';

export const crown = (): Pixel[] => {
	const g = '#FFD700',
		gd = '#DAA520';
	return [
		...bmp(
			[
				'.#.....#.....#.....#.',
				'##...#.##.##.#...##.',
				'.##.##..###..##.##..',
				'..####...#...####...',
			],
			10,
			0,
			g,
		),
		...fill(12, 4, 24, 3, gd),
		...fill(16, 5, 2, 1, '#E74C3C'),
		...fill(23, 5, 2, 1, '#3498DB'),
		...fill(30, 5, 2, 1, '#2ECC71'),
	];
};
