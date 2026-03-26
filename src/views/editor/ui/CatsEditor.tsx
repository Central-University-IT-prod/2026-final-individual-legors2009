// [path]: src/views/editor/ui/CatsEditor.tsx

// Этот файл был создан Claude Opus 4.6
'use client';

import type { GameData } from '@/shared';
import { updateCat } from '../lib';

const inputClass =
	'w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring';

interface CatsEditorProps {
	gameData: GameData;
	onChange: (data: GameData) => void;
}

export default function CatsEditor({ gameData, onChange }: CatsEditorProps) {
	const { catsInPoke } = gameData;

	return (
		<div className="rounded-xl border border-border bg-card p-4 space-y-3">
			<div className="flex items-center justify-between">
				<h4 className="font-semibold text-foreground">Коты в мешке ({catsInPoke.length})</h4>
			</div>

			<div className="space-y-3">
				{catsInPoke.map((cat, ci) => (
					<div
						key={ci}
						className="relative rounded-lg border border-border bg-background p-3 space-y-2"
					>
						<input
							type="text"
							value={cat.theme}
							onChange={(e) => onChange(updateCat(gameData, ci, 'theme', e.target.value))}
							placeholder="Тема"
							className={inputClass}
						/>
						<textarea
							value={cat.question}
							onChange={(e) => onChange(updateCat(gameData, ci, 'question', e.target.value))}
							placeholder="Вопрос"
							rows={2}
							className={inputClass}
						/>
						<input
							type="text"
							value={cat.answer}
							onChange={(e) => onChange(updateCat(gameData, ci, 'answer', e.target.value))}
							placeholder="Ответ"
							className={inputClass}
						/>
					</div>
				))}
			</div>
		</div>
	);
}
