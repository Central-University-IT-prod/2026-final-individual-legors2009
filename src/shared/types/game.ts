// [path]: src/shared/types/game.ts

export interface Question {
	value: number;
	question: string;
	answer: string;
}

export interface Theme {
	name: string;
	questions: Question[];
}

export interface Round {
	name: string;
	themes: Theme[];
}

export interface CatInPoke {
	theme: string;
	question: string;
	answer: string;
}

export interface FinalRound {
	theme: string;
	question: string;
	answer: string;
}

export interface GameData {
	rounds: Round[];
	catsInPoke: CatInPoke[];
	finalRound: FinalRound;
}
