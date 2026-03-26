// [path]: src/shared/types/question.ts

export interface ActiveQuestion {
	themeIndex: number;
	questionIndex: number;
	status: 'waiting' | 'active';
	activePlayer: number | null;
	failedPlayers: number[];
	timeStarted: number;
	questionType: 'question' | 'catinpoke' | 'auction';
	timeDuration: number;
	show: boolean;
	pausedAt: number | null;
	catInPokeIndex?: number;
	bet?: number;
}
