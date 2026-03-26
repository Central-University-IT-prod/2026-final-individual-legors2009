// Этот файл был создан Claude Opus 4.6
import { fill, bmp, darken } from '@/shared';
import { type Builder } from './constants';

export const geek: Builder = (sk, sh) => {
	const sd = darken(sk, 0.1),
		hd = darken(sh, 0.15),
		p = [];
	p.push(
		...fill(13, 4, 22, 2, '#4A4A6A'),
		...fill(12, 6, 24, 2, '#4A4A6A'),
		...fill(24, 0, 1, 4, '#4A4A6A'),
		...fill(22, 0, 5, 1, '#7B68EE'),
	);
	p.push(...fill(12, 8, 24, 21, sk), ...fill(12, 8, 3, 21, sd));
	p.push(...fill(10, 15, 2, 5, sk), ...fill(36, 15, 2, 5, sk));
	p.push(
		...fill(16, 15, 5, 5, '#0A0A1A'),
		...fill(27, 15, 5, 5, '#0A0A1A'),
		...fill(18, 17, 2, 2, '#00FF00'),
		...fill(29, 17, 2, 2, '#00FF00'),
	);
	p.push(
		...fill(16, 17, 5, 1, '#0F0F2A'),
		...fill(27, 17, 5, 1, '#0F0F2A'),
		...fill(17, 20, 3, 1, '#00AA00'),
		...fill(28, 20, 3, 1, '#00AA00'),
	);
	p.push(...fill(23, 20, 2, 3, sd));
	p.push(...bmp(['#.......#', '.#.....#.', '..#####..'], 19, 24, '#555'));
	p.push(...fill(20, 29, 8, 4, sk), ...fill(20, 29, 2, 4, sd));
	p.push(
		...fill(5, 33, 38, 15, sh),
		...fill(5, 33, 6, 15, hd),
		...fill(21, 33, 1, 6, '#AAA'),
		...fill(26, 33, 1, 6, '#AAA'),
	);
	p.push(
		...bmp(
			['..#.#.#..', '.##.#.##.', '#..###..#', '.##...##.', '..#.#.#..'],
			20,
			38,
			darken(sh, 0.2),
		),
	);
	return p;
};
