// Этот файл был создан Claude Opus 4.6
import { fill, bmp, darken, lighten } from '@/shared';
import { W, OL, type Builder } from './constants';

export const princess: Builder = (sk, sh) => {
	const sd = darken(sk, 0.08),
		sl = lighten(sk, 0.06),
		hd = darken(sh, 0.15),
		hr = '#DAA520',
		p = [];
	p.push(
		...fill(11, 1, 26, 5, hr),
		...fill(10, 5, 28, 4, hr),
		...fill(8, 9, 5, 30, hr),
		...fill(35, 9, 5, 30, hr),
	);
	p.push(
		...fill(14, 6, 20, 3, hr),
		...fill(16, 2, 3, 1, lighten(hr, 0.15)),
		...fill(28, 3, 2, 1, lighten(hr, 0.15)),
	);
	p.push(...fill(13, 8, 22, 21, sk), ...fill(13, 8, 3, 21, sd), ...fill(30, 16, 3, 4, sl));
	p.push(...fill(11, 15, 2, 5, sk), ...fill(35, 15, 2, 5, sk));
	p.push(
		...fill(15, 14, 6, 5, W),
		...fill(27, 14, 6, 5, W),
		...fill(17, 15, 4, 4, '#3498DB'),
		...fill(29, 15, 4, 4, '#3498DB'),
	);
	p.push(
		...fill(18, 16, 2, 2, darken('#3498DB', 0.2)),
		...fill(30, 16, 2, 2, darken('#3498DB', 0.2)),
	);
	p.push(
		...fill(18, 15, 1, 1, W),
		...fill(30, 15, 1, 1, W),
		...fill(19, 15, 1, 1, '#E0F0FF'),
		...fill(31, 15, 1, 1, '#E0F0FF'),
	);
	p.push(
		...fill(14, 14, 1, 1, OL),
		...fill(21, 14, 1, 1, OL),
		...fill(26, 14, 1, 1, OL),
		...fill(33, 14, 1, 1, OL),
	);
	p.push(...fill(15, 13, 5, 1, OL), ...fill(28, 13, 5, 1, OL));
	p.push(...fill(16, 12, 4, 1, darken(hr, 0.25)), ...fill(28, 12, 4, 1, darken(hr, 0.25)));
	p.push(
		...fill(24, 19, 1, 2, sd),
		...fill(15, 21, 3, 2, '#FFB6C1'),
		...fill(30, 21, 3, 2, '#FFB6C1'),
	);
	p.push(
		...fill(21, 24, 6, 1, '#E74C7C'),
		...fill(22, 25, 4, 1, darken('#E74C7C', 0.1)),
		...fill(23, 24, 2, 1, lighten('#E74C7C', 0.1)),
	);
	p.push(...fill(20, 29, 8, 4, sk), ...fill(20, 29, 2, 4, sd));
	p.push(
		...bmp(
			['...#.#.#.#.#...', '....#.....#....', '......###......', '.......#.......'],
			17,
			29,
			'#FFD700',
		),
	);
	p.push(...fill(5, 33, 38, 15, sh), ...fill(5, 33, 6, 15, hd));
	p.push(...bmp(['......######......', '........##........', '.........#........'], 15, 33, sk));
	p.push(...bmp(['#..#..#..#..#..#..#'], 6, 40, lighten(sh, 0.08)));
	return p;
};
