// [path]: src/shared/lib/check-answer.ts

import { levenshtein } from './levenshtein';

const EN_TO_RU: Record<string, string> = {
	q: 'й',
	w: 'ц',
	e: 'у',
	r: 'к',
	t: 'е',
	y: 'н',
	u: 'г',
	i: 'ш',
	o: 'щ',
	p: 'з',
	'[': 'х',
	']': 'ъ',
	a: 'ф',
	s: 'ы',
	d: 'в',
	f: 'а',
	g: 'п',
	h: 'р',
	j: 'о',
	k: 'л',
	l: 'д',
	';': 'ж',
	"'": 'э',
	z: 'я',
	x: 'ч',
	c: 'с',
	v: 'м',
	b: 'и',
	n: 'т',
	m: 'ь',
	',': 'б',
	'.': 'ю',
	'`': 'ё',
};

const RU_TO_EN: Record<string, string> = Object.fromEntries(
	Object.entries(EN_TO_RU).map(([en, ru]) => [ru, en]),
);

function enToRu(str: string): string {
	return str
		.split('')
		.map((ch) => EN_TO_RU[ch] ?? ch)
		.join('');
}

function ruToEn(str: string): string {
	return str
		.split('')
		.map((ch) => RU_TO_EN[ch] ?? ch)
		.join('');
}

function normalize(str: string): string {
	return str
		.toLowerCase()
		.replace(/ё/g, 'е')
		.replace(/[.,;:!?'"«»""''()\-–—]/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

function getMaxDistance(length: number): number {
	if (length <= 3) return 0;
	if (length <= 5) return 1;
	return 2;
}

export function checkAnswer(userAnswer: string, correctAnswer: string): boolean {
	const variants = correctAnswer.split('|').map((v) => normalize(v));
	const normalizedUser = normalize(userAnswer);

	if (!normalizedUser) return false;

	const candidates = [
		normalizedUser,
		normalize(enToRu(userAnswer.toLowerCase())),
		normalize(ruToEn(userAnswer.toLowerCase())),
	];

	for (const variant of variants) {
		for (const candidate of candidates) {
			if (candidate === variant) return true;

			const maxDist = getMaxDistance(variant.length);
			if (maxDist > 0 && levenshtein(candidate, variant) <= maxDist) return true;
		}
	}

	return false;
}
