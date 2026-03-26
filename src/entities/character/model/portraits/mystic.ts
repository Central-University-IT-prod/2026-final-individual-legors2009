// Этот файл был создан Claude Opus 4.6
import { fill, bmp, darken } from '@/shared';
import { MO, type Builder } from './constants';

export const mystic: Builder = (sk, sh) => {
	const sd = darken(sk, 0.1),
		hd = darken(sh, 0.15),
		p = [];
	p.push(
		...fill(10, 1, 28, 6, '#1A0533'),
		...fill(9, 6, 30, 3, '#1A0533'),
		...fill(7, 9, 5, 30, '#1A0533'),
		...fill(36, 9, 5, 30, '#1A0533'),
	);
	p.push(
		...fill(14, 2, 1, 1, '#FFD700'),
		...fill(30, 3, 1, 1, '#C0C0FF'),
		...fill(22, 1, 1, 1, '#FFD700'),
		...fill(35, 5, 1, 1, '#9B59B6'),
	);
	p.push(...fill(12, 8, 24, 21, sk), ...fill(12, 8, 3, 21, sd));
	p.push(...fill(10, 15, 2, 5, sk), ...fill(36, 15, 2, 5, sk));
	p.push(
		...fill(15, 14, 6, 5, '#1A0533'),
		...fill(27, 14, 6, 5, '#1A0533'),
		...fill(17, 15, 3, 3, '#9B59B6'),
		...fill(29, 15, 3, 3, '#9B59B6'),
	);
	p.push(
		...fill(18, 16, 1, 1, '#C39BD3'),
		...fill(30, 16, 1, 1, '#C39BD3'),
		...fill(17, 14, 1, 1, '#C39BD3'),
		...fill(29, 14, 1, 1, '#C39BD3'),
	);
	p.push(...fill(23, 10, 2, 2, '#9B59B6'), ...fill(23, 10, 1, 1, '#C39BD3'));
	p.push(...fill(15, 13, 6, 1, '#1A0533'), ...fill(27, 13, 6, 1, '#1A0533'));
	p.push(...fill(23, 19, 2, 3, sd), ...fill(21, 24, 6, 1, darken(MO, 0.2)));
	p.push(...fill(20, 29, 8, 4, sk), ...fill(20, 29, 2, 4, sd));
	p.push(...fill(5, 33, 38, 15, sh), ...fill(5, 33, 6, 15, hd));
	p.push(...bmp(['....######....', '......##......', '.......#......'], 17, 33, sk));
	p.push(...fill(5, 33, 38, 1, '#FFD700'));
	p.push(
		...bmp(['..#..', '..#..', '.###.', '#.#.#', '.###.', '..#..', '..#..'], 21, 36, '#FFD700'),
	);
	return p;
};
