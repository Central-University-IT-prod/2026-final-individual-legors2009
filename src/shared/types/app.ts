// [path]: src/shared/types/app.ts

export type RoundState = 'menu' | 'round-1' | 'round-2' | 'final';

export interface SpecialCell {
	themeIndex: number;
	questionIndex: number;
}
export interface AppData {
	round: RoundState;
	catinpoke: SpecialCell[];
	auction: SpecialCell[];
	move: number;
	answeredQuestions: { themeIndex: number; questionIndex: number }[];
	usedCatsInPoke: number[];
	static: {
		rounds: number;
		winners: {
			player: string;
			point: number;
		}[];
		maxPoints: number;
		minPoints: number;
	} | null;
}
export type AppDataKey = keyof AppData;
export type AppParams = AppData[AppDataKey];
