// Этот файл был создан Claude Opus 4.6
import { fill, bmp, darken, lighten } from '@/shared';
import { W, PU, OL, MO, type Builder } from './constants';

export const athlete: Builder = (sk, sh) => {
	const sd = darken(sk, 0.1),
		sl = lighten(sk, 0.06),
		hd = darken(sh, 0.15),
		p = [];
	p.push(...fill(12, 3, 24, 5, darken(sk, 0.22)));
	p.push(...fill(11, 7, 26, 23, sk), ...fill(11, 7, 3, 23, sd), ...fill(32, 16, 3, 4, sl));
	p.push(...fill(9, 14, 2, 5, sk), ...fill(37, 14, 2, 5, sk));
	p.push(
		...fill(15, 15, 6, 4, W),
		...fill(27, 15, 6, 4, W),
		...fill(17, 15, 4, 4, PU),
		...fill(29, 15, 4, 4, PU),
	);
	p.push(
		...fill(18, 16, 2, 2, '#1A0A00'),
		...fill(30, 16, 2, 2, '#1A0A00'),
		...fill(18, 15, 1, 1, W),
		...fill(30, 15, 1, 1, W),
	);
	p.push(
		...bmp(['...###', '..###.', '.###..'], 14, 11, OL),
		...bmp(['###...', '..###.', '...###'], 28, 11, OL),
	);
	p.push(...fill(22, 19, 3, 5, sd), ...fill(23, 23, 3, 1, darken(sk, 0.15)));
	p.push(
		...fill(19, 26, 10, 1, MO),
		...fill(20, 25, 8, 1, W),
		...fill(19, 27, 10, 1, darken(MO, 0.12)),
	);
	p.push(...fill(18, 30, 12, 4, sk), ...fill(18, 30, 3, 4, sd));
	p.push(
		...fill(2, 34, 44, 14, sh),
		...fill(2, 34, 6, 14, hd),
		...fill(17, 34, 14, 2, darken(sh, 0.08)),
	);
	p.push(...bmp(['#####', '...#.', '..#..', '.#...', '.#...'], 21, 38, darken(sh, 0.25)));
	p.push(...fill(12, 36, 1, 10, hd), ...fill(35, 36, 1, 10, hd));
	return p;
};
