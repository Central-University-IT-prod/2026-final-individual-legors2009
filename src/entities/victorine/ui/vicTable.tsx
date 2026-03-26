// [path]: src/entities/victorine/ui/vicTable.tsx

'use client';

import { useState, useEffect } from 'react';
import {
	type Round,
	type SpecialCell,
	getItem,
	Table,
	TableBody,
	TableCell,
	TableHeader,
	TableRow,
} from '@/shared';
import { setActiveQuestion } from '@/entities/question-modal';

interface TableDemoProps {
	round: Round;
	answeredQuestions: { themeIndex: number; questionIndex: number }[];
	catinpoke: SpecialCell[];
	auction: SpecialCell[];
	catinpokeOffset: number;
}

export function BaseTable({
	round,
	answeredQuestions,
	catinpoke,
	auction,
	catinpokeOffset,
}: TableDemoProps) {
	const isAnswered = (ti: number, qi: number) =>
		answeredQuestions.some((a) => a.themeIndex === ti && a.questionIndex === qi);

	const [devMode, setDevMode] = useState(() => getItem<boolean>('dev-mode') ?? false);

	useEffect(() => {
		const handler = () => setDevMode(getItem<boolean>('dev-mode') ?? false);
		window.addEventListener('devmode-change', handler);
		return () => window.removeEventListener('devmode-change', handler);
	}, []);

	const getQuestionType = (ti: number, qi: number): 'question' | 'catinpoke' | 'auction' => {
		if (catinpoke.some((c) => c.themeIndex === ti && c.questionIndex === qi)) return 'catinpoke';
		if (auction.some((c) => c.themeIndex === ti && c.questionIndex === qi)) return 'auction';
		return 'question';
	};

	const getDevHighlight = (ti: number, qi: number): string => {
		if (!devMode || isAnswered(ti, qi)) return '';
		const type = getQuestionType(ti, qi);
		if (type === 'catinpoke') return 'ring-2 ring-inset ring-orange-500';
		if (type === 'auction') return 'ring-2 ring-inset ring-yellow-500';
		return '';
	};

	const handleClick = (themeIndex: number, questionIndex: number) => {
		if (isAnswered(themeIndex, questionIndex)) return;
		const questionType = getQuestionType(themeIndex, questionIndex);

		let catInPokeIndex: number | undefined;
		if (questionType === 'catinpoke') {
			const localIdx = catinpoke.findIndex(
				(c) => c.themeIndex === themeIndex && c.questionIndex === questionIndex,
			);
			if (localIdx !== -1) catInPokeIndex = catinpokeOffset + localIdx;
		}

		setActiveQuestion({
			themeIndex,
			questionIndex,
			status: 'waiting',
			activePlayer: null,
			failedPlayers: [],
			timeStarted: Date.now(),
			questionType,
			timeDuration: 30,
			show: true,
			pausedAt: null,
			catInPokeIndex,
		});
	};
	return (
		<div className="max-w-8xl mx-auto px-8 text-foreground h-99">
			<Table className="h-full">
				<TableHeader>
					<TableRow>
						<TableCell
							className="text-center border-b font-bold text-4xl py-2 hover:bg-transparent"
							colSpan={6}
						>
							{round.name}
						</TableCell>
					</TableRow>
				</TableHeader>
				<TableBody>
					{round.themes.map((theme, ti) => (
						<TableRow key={theme.name}>
							<TableCell className="text-left border font-bold py-0 text-2xl hover:bg-transparent">
								{theme.name}
							</TableCell>
							{theme.questions.map((question, qi) => (
								<TableCell
									className={`font-bold border py-2 text-center text-3xl ${isAnswered(ti, qi) ? 'text-muted-foreground/30' : 'text-primary cursor-pointer'} ${getDevHighlight(ti, qi)}`}
									key={question.question}
									onClick={() => handleClick(ti, qi)}
								>
									{isAnswered(ti, qi) ? '\u00A0' : question.value}
								</TableCell>
							))}
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}
