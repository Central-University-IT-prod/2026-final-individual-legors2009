// [path]: src/views/editor/lib/update-game-data.ts

// Этот файл был создан Claude Opus 4.6
import type { GameData, CatInPoke } from '@/shared';

export function updateRoundName(data: GameData, roundIdx: number, name: string): GameData {
	const rounds = data.rounds.map((r, i) => (i === roundIdx ? { ...r, name } : r));
	return { ...data, rounds };
}

export function updateThemeName(
	data: GameData,
	roundIdx: number,
	themeIdx: number,
	name: string,
): GameData {
	const rounds = data.rounds.map((r, ri) =>
		ri === roundIdx
			? { ...r, themes: r.themes.map((t, ti) => (ti === themeIdx ? { ...t, name } : t)) }
			: r,
	);
	return { ...data, rounds };
}

export function updateQuestion(
	data: GameData,
	roundIdx: number,
	themeIdx: number,
	qIdx: number,
	field: 'value' | 'question' | 'answer',
	value: string | number,
): GameData {
	const rounds = data.rounds.map((r, ri) =>
		ri === roundIdx
			? {
					...r,
					themes: r.themes.map((t, ti) =>
						ti === themeIdx
							? {
									...t,
									questions: t.questions.map((q, qi) =>
										qi === qIdx ? { ...q, [field]: value } : q,
									),
								}
							: t,
					),
				}
			: r,
	);
	return { ...data, rounds };
}

export function updateCat(
	data: GameData,
	catIdx: number,
	field: keyof CatInPoke,
	value: string,
): GameData {
	const catsInPoke = data.catsInPoke.map((c, i) => (i === catIdx ? { ...c, [field]: value } : c));
	return { ...data, catsInPoke };
}

export function updateFinal(
	data: GameData,
	field: keyof GameData['finalRound'],
	value: string,
): GameData {
	return { ...data, finalRound: { ...data.finalRound, [field]: value } };
}
