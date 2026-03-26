// [path]: src/entities/question-modal/lib/question-storage.ts

// Этот файл был создан Claude Opus 4.6
import type { ActiveQuestion, Question, GameData, AppData, CatInPoke } from '@/shared';
import { getItem, setItem, STORAGE_KEYS } from '@/shared';

const QUESTION_EVENT = 'question-change';

export function getActiveQuestion(): ActiveQuestion | null {
	return getItem<ActiveQuestion>(STORAGE_KEYS.question);
}

export function setActiveQuestion(value: ActiveQuestion): void {
	setItem(STORAGE_KEYS.question, value);
	window.dispatchEvent(new CustomEvent(QUESTION_EVENT));
}

export function onQuestionChange(callback: () => void): () => void {
	window.addEventListener(QUESTION_EVENT, callback);
	return () => window.removeEventListener(QUESTION_EVENT, callback);
}

export function markQuestionAnswered(themeIndex: number, questionIndex: number): void {
	const appData = getItem<AppData>(STORAGE_KEYS.appData);
	if (!appData) return;
	appData.answeredQuestions = [...(appData.answeredQuestions ?? []), { themeIndex, questionIndex }];
	setItem(STORAGE_KEYS.appData, appData);
}

export function getCatInPokeData(catIndex: number): CatInPoke | null {
	const data = getItem<GameData>(STORAGE_KEYS.gameData);
	if (!data) return null;
	return data.catsInPoke[catIndex] ?? null;
}

export function markCatUsed(catIndex: number): void {
	const appData = getItem<AppData>(STORAGE_KEYS.appData);
	if (!appData) return;
	appData.usedCatsInPoke = [...(appData.usedCatsInPoke ?? []), catIndex];
	setItem(STORAGE_KEYS.appData, appData);
}

export function getQuestionData(
	aq: ActiveQuestion,
): { question: Question; themeName: string } | null {
	const data = getItem<GameData>(STORAGE_KEYS.gameData);
	const appData = getItem<AppData>(STORAGE_KEYS.appData);
	if (!data || !appData) return null;

	if (aq.questionType === 'catinpoke' && aq.catInPokeIndex !== undefined) {
		const cat = data.catsInPoke[aq.catInPokeIndex];
		if (!cat) return null;
		return {
			question: { value: aq.bet ?? 0, question: cat.question, answer: cat.answer },
			themeName: cat.theme,
		};
	}

	const roundIndex = appData.round === 'round-1' ? 0 : appData.round === 'round-2' ? 1 : null;
	if (roundIndex === null) return null;

	const theme = data.rounds[roundIndex].themes[aq.themeIndex];
	return { question: theme.questions[aq.questionIndex], themeName: theme.name };
}
