// Этот файл был создан Claude Opus 4.6
import { fill, bmp, darken } from '@/shared';
import { W, PU, MO, OL, type Builder } from './constants';

export const punk: Builder = (sk, sh) => {
	const sd = darken(sk, 0.1),
		hd = darken(sh, 0.15),
		p = [];
	p.push(
		...fill(21, 0, 6, 2, '#E74C3C'),
		...fill(20, 2, 8, 3, '#E74C3C'),
		...fill(19, 5, 10, 3, '#C0392B'),
	);
	p.push(...fill(11, 6, 8, 3, darken(sk, 0.2)), ...fill(29, 6, 8, 3, darken(sk, 0.2)));
	p.push(...fill(13, 8, 22, 21, sk), ...fill(13, 8, 3, 21, sd));
	p.push(...fill(11, 15, 2, 5, sk), ...fill(35, 15, 2, 5, sk));
	p.push(
		...fill(11, 16, 1, 1, '#C0C0C0'),
		...fill(11, 18, 1, 1, '#C0C0C0'),
		...fill(36, 16, 1, 1, '#C0C0C0'),
	);
	p.push(
		...fill(16, 15, 5, 4, W),
		...fill(27, 15, 5, 4, W),
		...fill(18, 15, 3, 4, PU),
		...fill(29, 15, 3, 4, PU),
	);
	p.push(...fill(19, 16, 1, 1, '#E74C3C'), ...fill(30, 16, 1, 1, '#E74C3C'));
	p.push(
		...bmp(['..####', '.####.', '####..'], 14, 11, OL),
		...bmp(['####..', '.####.', '..####'], 28, 11, OL),
	);
	p.push(...fill(23, 19, 2, 4, sd), ...fill(24, 22, 1, 1, '#C0C0C0'));
	p.push(
		...fill(20, 25, 3, 1, MO),
		...fill(23, 24, 4, 1, MO),
		...fill(20, 29, 8, 4, sk),
		...fill(20, 29, 2, 4, sd),
	);
	p.push(...fill(5, 33, 38, 15, sh), ...fill(5, 33, 6, 15, hd), ...fill(24, 33, 1, 15, '#C0C0C0'));
	p.push(
		...fill(14, 31, 5, 3, sh),
		...fill(29, 31, 5, 3, sh),
		...fill(15, 31, 3, 2, darken(sh, 0.2)),
		...fill(30, 31, 3, 2, darken(sh, 0.2)),
	);
	p.push(
		...fill(8, 35, 1, 1, '#C0C0C0'),
		...fill(10, 35, 1, 1, '#C0C0C0'),
		...fill(12, 35, 1, 1, '#C0C0C0'),
	);
	p.push(
		...fill(35, 35, 1, 1, '#C0C0C0'),
		...fill(37, 35, 1, 1, '#C0C0C0'),
		...fill(39, 35, 1, 1, '#C0C0C0'),
	);
	return p;
};
