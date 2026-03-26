// Этот файл был создан Claude Opus 4.6

import type { GameData } from '@/shared';

function isObject(v: unknown): v is Record<string, unknown> {
	return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isArray(v: unknown): v is unknown[] {
	return Array.isArray(v);
}

function isString(v: unknown): v is string {
	return typeof v === 'string' && v.length > 0;
}

function validateQuestion(q: unknown, path: string): string | null {
	if (!isObject(q)) return `${path}: не является объектом`;
	if (typeof q.value !== 'number' || q.value <= 0) return `${path}.value: должно быть число > 0`;
	if (!isString(q.question)) return `${path}.question: отсутствует или пустой`;
	if (!isString(q.answer)) return `${path}.answer: отсутствует или пустой`;
	return null;
}

function validateTheme(t: unknown, path: string): string | null {
	if (!isObject(t)) return `${path}: не является объектом`;
	if (!isString(t.name)) return `${path}.name: отсутствует или пустое`;
	if (!isArray(t.questions) || t.questions.length !== 5)
		return `${path}.questions: должно быть ровно 5 вопросов`;
	for (let i = 0; i < t.questions.length; i++) {
		const err = validateQuestion(t.questions[i], `${path}.questions[${i}]`);
		if (err) return err;
	}
	return null;
}

function validateRound(r: unknown, path: string): string | null {
	if (!isObject(r)) return `${path}: не является объектом`;
	if (!isString(r.name)) return `${path}.name: отсутствует или пустое`;
	if (!isArray(r.themes) || r.themes.length !== 6) return `${path}.themes: должно быть ровно 6 тем`;
	for (let i = 0; i < r.themes.length; i++) {
		const err = validateTheme(r.themes[i], `${path}.themes[${i}]`);
		if (err) return err;
	}
	return null;
}

function validateCatInPoke(c: unknown, path: string): string | null {
	if (!isObject(c)) return `${path}: не является объектом`;
	if (!isString(c.theme)) return `${path}.theme: отсутствует или пустое`;
	if (!isString(c.question)) return `${path}.question: отсутствует или пустой`;
	if (!isString(c.answer)) return `${path}.answer: отсутствует или пустой`;
	return null;
}

function validateFinalRound(f: unknown, path: string): string | null {
	if (!isObject(f)) return `${path}: не является объектом`;
	if (!isString(f.theme)) return `${path}.theme: отсутствует или пустое`;
	if (!isString(f.question)) return `${path}.question: отсутствует или пустой`;
	if (!isString(f.answer)) return `${path}.answer: отсутствует или пустой`;
	return null;
}

export function validateGameData(data: unknown): string | null {
	if (!isObject(data)) return 'Данные должны быть объектом';

	if (!isArray(data.rounds) || data.rounds.length !== 2)
		return 'rounds: должно быть ровно 2 раунда';
	for (let i = 0; i < data.rounds.length; i++) {
		const err = validateRound(data.rounds[i], `rounds[${i}]`);
		if (err) return err;
	}

	if (!isArray(data.catsInPoke) || data.catsInPoke.length === 0)
		return 'catsInPoke: должен быть непустой массив';
	for (let i = 0; i < data.catsInPoke.length; i++) {
		const err = validateCatInPoke(data.catsInPoke[i], `catsInPoke[${i}]`);
		if (err) return err;
	}

	const finalErr = validateFinalRound(data.finalRound, 'finalRound');
	if (finalErr) return finalErr;

	return null;
}

export function isValidGameData(data: unknown): data is GameData {
	return validateGameData(data) === null;
}
