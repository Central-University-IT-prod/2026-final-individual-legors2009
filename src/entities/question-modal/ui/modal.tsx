// [path]: src/entities/question-modal/ui/modal.tsx

'use client';

import { useEffect, useRef } from 'react';
import { Volume2, VolumeOff, Play } from 'lucide-react';
import { Progress, getItem, STORAGE_KEYS, useTts, type AppData } from '@/shared';
import { getQuestionData } from '../lib/question-storage';
import { useQuestionTimer } from '../lib/use-question-timer';
import { useKeyboardCapture } from '../lib/use-keyboard-capture';
import { useAnswerSubmit } from '../lib/use-answer-submit';
import { useModalState } from '../lib/use-modal-state';
import { ModalBackdrop } from './modal-backdrop';
import { QuestionDisplay } from './question-display';
import { AnswerForm } from './answer-form';
import { CatInPokeScreen } from './catinpoke-screen';
import { AuctionScreen } from './auction-screen';

export const QuestionModal = () => {
	const {
		activeQuestion,
		phase,
		players,
		handleCatPlayerSelect,
		handleCatBetSelect,
		handleAuctionComplete,
		getCatBetData,
		getOtherPlayers,
	} = useModalState();

	const isCat = activeQuestion?.questionType === 'catinpoke';
	const isAuction = activeQuestion?.questionType === 'auction';
	const isSpecial = isCat || isAuction;
	const timerQuestion = phase === 'question' && !isSpecial ? activeQuestion : null;
	const { progress, pause } = useQuestionTimer(timerQuestion);

	const captureKeys =
		activeQuestion?.questionType === 'question' && phase === 'question' && !!activeQuestion?.show;
	useKeyboardCapture({ isShown: captureKeys, pause });

	const questionData = activeQuestion?.show ? getQuestionData(activeQuestion) : null;
	const { handleSubmit } = useAnswerSubmit({ question: questionData?.question ?? null });

	const { enabled: ttsEnabled, toggle: ttsToggle, speak, stop: ttsStop } = useTts();
	const lastSpoken = useRef<string | null>(null);

	useEffect(() => {
		const text = questionData?.question.question;
		if (phase === 'question' && text && text !== lastSpoken.current) {
			lastSpoken.current = text;
			speak(text);
		}
		if (!activeQuestion?.show) {
			lastSpoken.current = null;
			ttsStop();
		}
	}, [phase, questionData?.question.question, activeQuestion?.show, speak, ttsStop]);

	if (!activeQuestion?.show) return null;

	if (phase === 'catinpoke-select') {
		return (
			<ModalBackdrop>
				<CatInPokeScreen
					phase="select"
					players={getOtherPlayers()}
					onPlayerSelect={handleCatPlayerSelect}
				/>
			</ModalBackdrop>
		);
	}

	if (phase === 'catinpoke-bet') {
		const { catData, minBet, maxBet } = getCatBetData();
		return (
			<ModalBackdrop>
				<CatInPokeScreen
					phase="bet"
					themeName={catData?.theme ?? '???'}
					minBet={minBet}
					maxBet={maxBet}
					onBetSelect={handleCatBetSelect}
				/>
			</ModalBackdrop>
		);
	}

	if (phase === 'auction-intro') {
		const appData = getItem<AppData>(STORAGE_KEYS.appData);
		return (
			<ModalBackdrop>
				<AuctionScreen
					players={players}
					nominal={questionData?.question.value ?? 0}
					movePlayer={appData?.move ?? 0}
					themeName={questionData?.themeName ?? ''}
					onComplete={handleAuctionComplete}
				/>
			</ModalBackdrop>
		);
	}

	if (!questionData) return null;

	const answering =
		activeQuestion.activePlayer !== null && activeQuestion.activePlayer !== undefined;
	const displayType =
		activeQuestion.questionType === 'catinpoke' ? 'question' : activeQuestion.questionType;

	return (
		<ModalBackdrop centered={false}>
			{!isSpecial && <Progress value={progress} className="mt-4 h-4" />}
			<div className="flex-1 flex flex-col mt-4 gap-4 items-center min-h-0 overflow-y-auto">
				<QuestionDisplay
					themeName={questionData.themeName}
					questionText={questionData.question.question}
					questionType={displayType}
				/>
				<div className="flex items-center gap-2">
					<button
						onClick={() => speak(questionData.question.question)}
						aria-label="Озвучить вопрос"
						className="px-3 py-1.5 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer flex items-center gap-1.5"
					>
						<Play size={16} />
						Озвучить
					</button>
					<button
						onClick={ttsToggle}
						aria-label={ttsEnabled ? 'Выключить озвучку' : 'Включить озвучку'}
						className="p-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
					>
						{ttsEnabled ? <Volume2 size={16} /> : <VolumeOff size={16} />}
					</button>
				</div>
				{answering && (
					<AnswerForm activePlayerId={activeQuestion.activePlayer!} onSubmit={handleSubmit} />
				)}
			</div>
		</ModalBackdrop>
	);
};
