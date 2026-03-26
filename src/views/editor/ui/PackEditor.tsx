// [path]: src/views/editor/ui/PackEditor.tsx

// Этот файл был создан Claude Opus 4.6
'use client';

import { useState } from 'react';
import type { GameData } from '@/shared';
import { updateRoundName } from '../lib';
import ThemeEditor from './ThemeEditor';
import CatsEditor from './CatsEditor';
import FinalEditor from './FinalEditor';

const inputClass =
	'w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring';

interface PackEditorProps {
	gameData: GameData;
	onChange: (data: GameData) => void;
}

export default function PackEditor({ gameData, onChange }: PackEditorProps) {
	const [activeRound, setActiveRound] = useState(0);
	const round = gameData.rounds[activeRound];

	return (
		<div className="space-y-4">
			<h3 className="text-lg font-semibold text-foreground">Редактирование пакета</h3>

			{/* Табы раундов */}
			<div className="flex gap-2">
				{gameData.rounds.map((r, ri) => (
					<button
						key={ri}
						onClick={() => setActiveRound(ri)}
						className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
							ri === activeRound
								? 'bg-primary text-primary-foreground'
								: 'border border-border text-foreground hover:bg-accent'
						}`}
					>
						{r.name || `Раунд ${ri + 1}`}
					</button>
				))}
			</div>

			{/* Активный раунд */}
			<div className="rounded-xl border border-border bg-card p-4 space-y-3">
				<label className="block text-sm font-medium text-muted-foreground">Название раунда</label>
				<input
					type="text"
					value={round.name}
					onChange={(e) => onChange(updateRoundName(gameData, activeRound, e.target.value))}
					placeholder="Название раунда"
					className={inputClass}
				/>

				<div className="space-y-2">
					{round.themes.map((_, ti) => (
						<ThemeEditor
							key={`${activeRound}-${ti}`}
							gameData={gameData}
							roundIdx={activeRound}
							themeIdx={ti}
							onChange={onChange}
						/>
					))}
				</div>
			</div>

			{/* Коты в мешке */}
			<CatsEditor gameData={gameData} onChange={onChange} />

			{/* Финальный раунд */}
			<FinalEditor gameData={gameData} onChange={onChange} />
		</div>
	);
}
