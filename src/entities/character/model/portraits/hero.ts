// Этот файл был создан Claude Opus 4.6
import { fill, bmp, darken, lighten } from '@/shared';
import { W, PU, MO, OL, type Builder } from './constants';

export const hero: Builder = (sk, sh) => {
	const sd = darken(sk, 0.1),
		sl = lighten(sk, 0.06),
		hd = darken(sh, 0.15),
		p = [];
	p.push(
		...fill(12, 2, 24, 4, '#2C1B0E'),
		...fill(11, 5, 26, 3, '#2C1B0E'),
		...fill(10, 7, 3, 5, '#2C1B0E'),
		...fill(35, 7, 3, 5, '#2C1B0E'),
	);
	p.push(...fill(13, 7, 22, 22, sk), ...fill(13, 7, 3, 22, sd), ...fill(30, 16, 3, 4, sl));
	p.push(
		...fill(11, 14, 2, 5, sk),
		...fill(35, 14, 2, 5, sk),
		...fill(11, 15, 1, 3, sd),
		...fill(36, 15, 1, 3, sl),
	);
	p.push(
		...fill(17, 15, 5, 4, W),
		...fill(27, 15, 5, 4, W),
		...fill(19, 16, 3, 3, PU),
		...fill(29, 16, 3, 3, PU),
	);
	p.push(
		...fill(20, 16, 2, 2, '#3E2723'),
		...fill(30, 16, 2, 2, '#3E2723'),
		...fill(20, 16, 1, 1, W),
		...fill(30, 16, 1, 1, W),
	);
	p.push(...fill(17, 13, 5, 2, OL), ...fill(27, 13, 5, 2, OL));
	p.push(...fill(23, 19, 2, 4, sd), ...fill(24, 22, 2, 1, darken(sk, 0.15)));
	p.push(
		...fill(20, 25, 8, 1, MO),
		...fill(21, 26, 6, 1, darken(MO, 0.1)),
		...fill(22, 25, 4, 1, lighten(MO, 0.1)),
	);
	p.push(...fill(20, 29, 8, 4, sk), ...fill(20, 29, 2, 4, sd));
	p.push(
		...fill(5, 33, 38, 15, sh),
		...fill(5, 33, 6, 15, hd),
		...fill(19, 33, 10, 3, darken(sh, 0.06)),
	);
	p.push(...bmp(['....##....', '...#..#...', '..#....#..'], 19, 33, sk));
	p.push(...fill(15, 38, 1, 8, hd), ...fill(32, 38, 1, 8, hd));
	return p;
};
