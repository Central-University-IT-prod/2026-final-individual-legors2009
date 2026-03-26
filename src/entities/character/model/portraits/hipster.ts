// Этот файл был создан Claude Opus 4.6
import { fill, bmp, darken, lighten } from '@/shared';
import { W, MO, type Builder } from './constants';

export const hipster: Builder = (sk, sh) => {
	const sd = darken(sk, 0.1),
		sl = lighten(sk, 0.06),
		hd = darken(sh, 0.15),
		hr = '#6B3A2A',
		p = [];
	p.push(
		...bmp(
			[
				'....#..##..#....',
				'...##########...',
				'..############..',
				'..############..',
				'.##############.',
				'################',
			],
			8,
			0,
			hr,
		),
	);
	p.push(...fill(8, 6, 3, 8, hr), ...fill(37, 6, 3, 8, hr));
	p.push(...fill(13, 6, 22, 23, sk), ...fill(13, 6, 3, 23, sd), ...fill(30, 16, 3, 4, sl));
	p.push(...fill(11, 14, 2, 5, sk), ...fill(35, 14, 2, 5, sk));
	p.push(
		...fill(16, 15, 5, 4, W),
		...fill(27, 15, 5, 4, W),
		...fill(18, 16, 3, 3, '#4A2800'),
		...fill(29, 16, 3, 3, '#4A2800'),
		...fill(19, 16, 1, 1, W),
		...fill(30, 16, 1, 1, W),
	);
	p.push(...fill(16, 13, 6, 2, hr), ...fill(27, 13, 5, 2, hr));
	p.push(...fill(22, 19, 3, 4, sd), ...fill(23, 22, 3, 1, darken(sk, 0.15)));
	p.push(
		...bmp(
			[
				'.#.#.#.#.#.#.#.',
				'#.#.#.#.#.#.#.#',
				'.#.#.#.#.#.#.#.',
				'#.#.#.#.#.#.#.#',
				'..#.#.#.#.#.#..',
				'...#.#.#.#.#...',
				'....#.#.#.#....',
			],
			15,
			24,
			darken(hr, 0.08),
		),
	);
	p.push(...fill(21, 25, 6, 1, MO), ...fill(20, 31, 8, 3, sk), ...fill(20, 31, 2, 3, sd));
	p.push(...fill(5, 34, 38, 14, sh), ...fill(5, 34, 6, 14, hd));
	p.push(...bmp(['....####....', '.....##.....', '......#.....'], 18, 34, sk));
	p.push(...fill(14, 39, 1, 7, hd), ...fill(33, 39, 1, 7, hd));
	return p;
};
