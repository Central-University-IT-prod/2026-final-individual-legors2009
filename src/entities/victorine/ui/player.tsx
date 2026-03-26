// [path]: src/entities/victorine/ui/player.tsx

// Этот файл был создан Claude Opus 4.6
'use client';

import { useState, useEffect } from 'react';
import { PixelSVG, type PlayerData } from '@/shared';
import { showKey } from '../lib/showKey';
import {
	buildCharacterPixels,
	getAppData,
	onAppDataChange,
	getActiveQuestion,
	onQuestionChange,
} from '@/entities';

export const Player = ({ player }: { player: PlayerData }) => {
	const pixels = buildCharacterPixels(player.config);
	const [move, setMove] = useState(() => getAppData('move') as number);
	const [activeQuestion, setActiveQuestion] = useState(getActiveQuestion());

	useEffect(() => {
		const unsubQuestion = onQuestionChange(() => setActiveQuestion(getActiveQuestion()));
		const unsubAppData = onAppDataChange(() => setMove(getAppData('move') as number));
		return () => {
			unsubQuestion();
			unsubAppData();
		};
	}, []);

	const hasBorder = activeQuestion?.show
		? activeQuestion.activePlayer === player.id
		: move === player.id;

	return (
		<div
			className={`mt-3 bg-secondary text-foreground rounded-2xl overflow-hidden ${hasBorder ? 'border-2 border-primary' : ''}`}
		>
			<PixelSVG
				pixels={pixels}
				size={160}
				bg="var(--pixel-bg)"
				className={'cursor-default justify-self-center'}
			/>
			<div className="text-center">Имя: {player.name} </div>
			<div className="text-center">
				клавиша: <span className="text-primary">{showKey(player)}</span>
			</div>
			<div className="text-center">
				<span className="mr-1">Cчёт: </span>
				<span className="text-primary">{player.balance}</span>
			</div>
		</div>
	);
};
