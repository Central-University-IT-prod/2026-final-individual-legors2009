// Этот файл был создан Claude Opus 4.6
'use client';

import { useState } from 'react';
import type { GameData } from '@/shared';

interface PackPreviewProps {
	gameData: GameData | null;
}

export default function PackPreview({ gameData }: PackPreviewProps) {
	const [revealed, setRevealed] = useState(false);

	if (!gameData) {
		return (
			<div className="rounded-xl border border-border bg-card p-6 text-center text-muted-foreground">
				Пакет не загружен
			</div>
		);
	}

	const totalQuestions = gameData.rounds.reduce(
		(sum, r) => sum + r.themes.reduce((s, t) => s + t.questions.length, 0),
		0,
	);
	const totalCats = gameData.catsInPoke.length;

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<h3 className="text-lg font-semibold text-foreground">Превью пакета</h3>
				<button
					onClick={() => setRevealed((v) => !v)}
					className="rounded-lg border border-border px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-accent"
				>
					{revealed ? 'Скрыть вопросы' : 'Показать вопросы'}
				</button>
			</div>

			<div className="grid grid-cols-3 gap-3">
				<div className="rounded-xl border border-border bg-card p-4 text-center">
					<p className="text-2xl font-bold text-primary">{gameData.rounds.length}</p>
					<p className="text-sm text-muted-foreground">Раундов</p>
				</div>
				<div className="rounded-xl border border-border bg-card p-4 text-center">
					<p className="text-2xl font-bold text-primary">{totalQuestions}</p>
					<p className="text-sm text-muted-foreground">Вопросов</p>
				</div>
				<div className="rounded-xl border border-border bg-card p-4 text-center">
					<p className="text-2xl font-bold text-primary">{totalCats}</p>
					<p className="text-sm text-muted-foreground">Котов в мешке</p>
				</div>
			</div>

			{gameData.rounds.map((round, ri) => (
				<div key={ri} className="rounded-xl border border-border bg-card p-4 space-y-3">
					<div className="flex items-center justify-between">
						<h4 className="font-semibold text-foreground">{round.name}</h4>
						<span className="text-sm text-muted-foreground">
							{round.themes.length} тем, {round.themes.reduce((s, t) => s + t.questions.length, 0)}{' '}
							вопросов
						</span>
					</div>

					<div className={revealed ? '' : 'blur-md select-none pointer-events-none'}>
						{round.themes.map((theme, ti) => (
							<div key={ti} className="mt-2 space-y-1">
								<p className="text-sm font-medium text-foreground">{theme.name}</p>
								<div className="ml-4 space-y-0.5">
									{theme.questions.map((q, qi) => (
										<div key={qi} className="text-xs text-muted-foreground flex gap-2">
											<span className="font-mono text-primary min-w-8">{q.value}</span>
											<span className="truncate">{q.question}</span>
											<span className="ml-auto text-green-500 truncate max-w-48">{q.answer}</span>
										</div>
									))}
								</div>
							</div>
						))}
					</div>
				</div>
			))}

			<div className="rounded-xl border border-border bg-card p-4 space-y-2">
				<h4 className="font-semibold text-foreground">Коты в мешке</h4>
				<div className={revealed ? '' : 'blur-md select-none pointer-events-none'}>
					{gameData.catsInPoke.map((cat, ci) => (
						<div key={ci} className="text-xs text-muted-foreground flex gap-2 mt-1">
							<span className="font-medium text-foreground min-w-24 truncate">{cat.theme}</span>
							<span className="truncate">{cat.question}</span>
							<span className="ml-auto text-green-500 truncate max-w-48">{cat.answer}</span>
						</div>
					))}
				</div>
			</div>

			<div className="rounded-xl border border-border bg-card p-4 space-y-2">
				<h4 className="font-semibold text-foreground">Финальный раунд</h4>
				<p className="text-sm text-foreground">{gameData.finalRound.theme}</p>
				<div className={revealed ? '' : 'blur-md select-none pointer-events-none'}>
					<p className="text-xs text-muted-foreground">{gameData.finalRound.question}</p>
					<p className="text-xs text-green-500 mt-1">{gameData.finalRound.answer}</p>
				</div>
			</div>
		</div>
	);
}
