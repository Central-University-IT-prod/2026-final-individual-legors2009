// Этот файл был создан Claude Opus 4.6

export type FinalPhase =
	| 'eligibility'
	| 'theme'
	| 'betting'
	| 'readiness'
	| 'answering'
	| 'reveal'
	| 'winner';

export interface FinalRoundData {
	phase: FinalPhase;
	eligiblePlayers: number[];
	bets: Record<number, number>;
	answers: Record<number, string>;
	currentPlayerIdx: number;
	revealIdx: number;
	timeStarted: number;
}
