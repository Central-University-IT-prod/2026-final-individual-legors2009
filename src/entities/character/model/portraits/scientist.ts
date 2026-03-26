// Этот файл был создан Claude Opus 4.6
import { fill, darken, lighten } from '@/shared';
import { W, MO, type Builder } from './constants';

export const scientist: Builder = (sk, sh) => {
	const sd = darken(sk, 0.1),
		sl = lighten(sk, 0.06),
		p = [];
	p.push(
		...fill(13, 2, 22, 5, '#2C1B0E'),
		...fill(11, 4, 3, 7, '#2C1B0E'),
		...fill(35, 5, 2, 4, '#2C1B0E'),
		...fill(18, 2, 1, 4, darken('#2C1B0E', 0.15)),
	);
	p.push(...fill(13, 6, 22, 23, sk), ...fill(13, 6, 3, 23, sd), ...fill(30, 16, 3, 3, sl));
	p.push(...fill(11, 14, 2, 5, sk), ...fill(35, 14, 2, 5, sk));
	p.push(
		...fill(16, 15, 5, 4, W),
		...fill(27, 15, 5, 4, W),
		...fill(17, 16, 3, 3, '#3E2723'),
		...fill(28, 16, 3, 3, '#3E2723'),
		...fill(18, 16, 1, 1, W),
		...fill(29, 16, 1, 1, W),
	);
	p.push(
		...fill(15, 14, 7, 1, '#555'),
		...fill(26, 14, 7, 1, '#555'),
		...fill(15, 19, 7, 1, '#555'),
		...fill(26, 19, 7, 1, '#555'),
	);
	p.push(
		...fill(15, 14, 1, 6, '#555'),
		...fill(21, 14, 1, 6, '#555'),
		...fill(26, 14, 1, 6, '#555'),
		...fill(32, 14, 1, 6, '#555'),
	);
	p.push(
		...fill(22, 16, 4, 1, '#555'),
		...fill(11, 16, 4, 1, '#555'),
		...fill(33, 16, 4, 1, '#555'),
	);
	p.push(...fill(16, 13, 5, 1, '#2C1B0E'), ...fill(27, 13, 5, 1, '#2C1B0E'));
	p.push(
		...fill(24, 19, 1, 4, sd),
		...fill(24, 22, 2, 1, darken(sk, 0.12)),
		...fill(21, 25, 6, 1, MO),
	);
	p.push(...fill(20, 29, 8, 4, sk), ...fill(20, 29, 2, 4, sd));
	p.push(...fill(5, 33, 38, 15, '#F0F0F0'), ...fill(19, 33, 10, 4, sh));
	p.push(...fill(16, 33, 3, 10, '#E8E8E8'), ...fill(29, 33, 3, 10, '#E8E8E8'));
	p.push(
		...fill(24, 36, 1, 1, '#666'),
		...fill(24, 39, 1, 1, '#666'),
		...fill(24, 42, 1, 1, '#666'),
	);
	p.push(...fill(28, 40, 5, 4, '#E0E0E0'), ...fill(30, 39, 1, 5, '#2980B9'));
	return p;
};
