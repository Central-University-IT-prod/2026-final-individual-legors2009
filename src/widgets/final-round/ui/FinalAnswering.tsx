// Этот файл был создан Claude Opus 4.6
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Volume2, VolumeOff, Play } from 'lucide-react';
import { Progress, GameLayout, GameButton, useTts, type PlayerData } from '@/shared';
import { useFinalTimer } from '@/entities';

interface FinalAnsweringProps {
	player: PlayerData;
	question: string;
	timeStarted: number;
	onSubmit: (playerId: number, answer: string) => void;
}

export function FinalAnswering({ player, question, timeStarted, onSubmit }: FinalAnsweringProps) {
	const [answer, setAnswer] = useState('');
	const [submitted, setSubmitted] = useState(false);
	const { enabled: ttsEnabled, toggle: ttsToggle, speak } = useTts();

	useEffect(() => {
		speak(question);
	}, [question, speak]);

	const handleTimeout = useCallback(() => {
		if (!submitted) {
			setSubmitted(true);
			onSubmit(player.id, '');
		}
	}, [submitted, onSubmit, player.id]);

	const { progress, secondsLeft } = useFinalTimer(timeStarted, !submitted, handleTimeout);

	const handleSubmit = (e: { preventDefault: () => void }) => {
		e.preventDefault();
		if (submitted) return;
		setSubmitted(true);
		onSubmit(player.id, answer);
	};

	return (
		<GameLayout>
			<div className="flex items-center justify-between mb-4">
				<p className="text-xl font-bold">{player.name}</p>
				<p className="text-xl text-muted-foreground" aria-live="polite">
					{secondsLeft} сек
				</p>
			</div>

			<Progress value={progress} className="mb-8 h-3" />

			<p className="text-2xl mb-4">{question}</p>
			<div className="flex items-center justify-center gap-2 mb-8">
				<button
					onClick={() => speak(question)}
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

			<form onSubmit={handleSubmit} className="max-w-lg mx-auto">
				<label htmlFor="final-answer" className="sr-only">
					Ваш ответ
				</label>
				<input
					id="final-answer"
					type="text"
					name="answer"
					value={answer}
					onChange={(e) => setAnswer(e.target.value)}
					placeholder="Ваш ответ..."
					disabled={submitted}
					autoFocus
					className="w-full px-4 py-3 rounded-xl bg-card border border-border text-foreground text-2xl text-center mb-4"
				/>
				<GameButton type="submit" disabled={submitted}>
					Ответить
				</GameButton>
			</form>
		</GameLayout>
	);
}
