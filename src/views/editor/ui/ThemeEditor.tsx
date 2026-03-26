// [path]: src/views/editor/ui/ThemeEditor.tsx

'use client';

import type { GameData } from '@/shared';
import { updateThemeName, updateQuestion } from '../lib';

interface ThemeEditorProps {
	gameData: GameData;
	roundIdx: number;
	themeIdx: number;
	onChange: (data: GameData) => void;
}

export default function ThemeEditor({ gameData, roundIdx, themeIdx, onChange }: ThemeEditorProps) {
	const theme = gameData.rounds[roundIdx].themes[themeIdx];

	return (
		<details className="rounded-lg border border-border bg-background">
			<summary className="cursor-pointer px-3 py-2 text-sm font-medium text-foreground hover:bg-accent/50 hover:rounded-lg select-none">
				{theme.name || `Тема ${themeIdx + 1}`}
			</summary>

			<div className="space-y-2 px-3 pb-3">
				<input
					type="text"
					value={theme.name}
					onChange={(e) => onChange(updateThemeName(gameData, roundIdx, themeIdx, e.target.value))}
					placeholder="Название темы"
					className="w-full rounded-lg border border-border bg-background mb-5 px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
				/>

				<div className="space-y-1.5">
					{theme.questions.map((q, qi) => (
						<div
							key={qi}
							className="flex flex-col gap-4 border-2 border-primary rounded-2xl mb-5 p-2"
						>
							<input
								type="number"
								value={q.value}
								onChange={(e) =>
									onChange(
										updateQuestion(
											gameData,
											roundIdx,
											themeIdx,
											qi,
											'value',
											Number(e.target.value) || 0,
										),
									)
								}
								className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
							/>
							<input
								value={q.question}
								onChange={(e) =>
									onChange(
										updateQuestion(gameData, roundIdx, themeIdx, qi, 'question', e.target.value),
									)
								}
								placeholder="Вопрос"
								className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
							/>
							<input
								type="text"
								value={q.answer}
								onChange={(e) =>
									onChange(
										updateQuestion(gameData, roundIdx, themeIdx, qi, 'answer', e.target.value),
									)
								}
								placeholder="Ответ"
								className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
							/>
						</div>
					))}
				</div>
			</div>
		</details>
	);
}
