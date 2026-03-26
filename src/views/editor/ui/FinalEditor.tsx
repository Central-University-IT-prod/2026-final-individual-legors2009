// [path]: src/views/editor/ui/FinalEditor.tsx

// Этот файл был создан Claude Opus 4.6
'use client';

import type { GameData } from '@/shared';
import { updateFinal } from '../lib';

const inputClass =
	'w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring';

interface FinalEditorProps {
	gameData: GameData;
	onChange: (data: GameData) => void;
}

export default function FinalEditor({ gameData, onChange }: FinalEditorProps) {
	const { finalRound } = gameData;

	return (
		<div className="rounded-xl border border-border bg-card p-4 space-y-3">
			<h4 className="font-semibold text-foreground">Финальный раунд</h4>
			<div className="space-y-2">
				<input
					type="text"
					value={finalRound.theme}
					onChange={(e) => onChange(updateFinal(gameData, 'theme', e.target.value))}
					placeholder="Тема"
					className={inputClass}
				/>
				<input
					value={finalRound.question}
					onChange={(e) => onChange(updateFinal(gameData, 'question', e.target.value))}
					placeholder="Вопрос"
					className={inputClass}
				/>
				<input
					type="text"
					value={finalRound.answer}
					onChange={(e) => onChange(updateFinal(gameData, 'answer', e.target.value))}
					placeholder="Ответ"
					className={inputClass}
				/>
			</div>
		</div>
	);
}
