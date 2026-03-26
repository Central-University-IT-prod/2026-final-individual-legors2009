// [path]: src/features/dev-mode/ui/DevPanel.tsx

// Этот файл был создан Claude Opus 4.6
'use client';

import { useDevPanel } from '../lib/use-dev-panel';

interface DevPanelProps {
	onClose: () => void;
}

const ROUND_LABELS = { 'round-1': 'R1', 'round-2': 'R2', final: 'Fin', menu: 'Menu' } as const;

export function DevPanel({ onClose }: DevPanelProps) {
	const {
		appData,
		players,
		balances,
		setBalances,
		pos,
		panelRef,
		handleMouseDown,
		getCurrentAnswer,
		handleSetBalance,
		handleSetRound,
	} = useDevPanel();

	const answer = getCurrentAnswer();

	return (
		<aside
			ref={panelRef}
			role="complementary"
			aria-label="Панель разработчика"
			style={{ right: pos.x, bottom: pos.y }}
			className="fixed z-[9999] w-80 bg-card border-2 border-red-500 rounded-xl p-4 text-foreground text-sm shadow-xl"
		>
			<div
				onMouseDown={handleMouseDown}
				className="flex items-center justify-between mb-3 cursor-grab active:cursor-grabbing select-none"
			>
				<span className="text-red-500 font-bold">DEV MODE</span>
				<button
					onClick={onClose}
					aria-label="Закрыть панель разработчика"
					className="text-muted-foreground hover:text-foreground text-lg leading-none cursor-pointer"
				>
					✕
				</button>
			</div>

			{appData && (
				<div className="mb-3">
					<p className="font-bold mb-1">Спец. вопросы</p>
					<p className="text-muted-foreground">
						Кот: {appData.catinpoke.map((c) => `[${c.themeIndex},${c.questionIndex}]`).join(' ')}
					</p>
					<p className="text-muted-foreground">
						Аукцион: {appData.auction.map((c) => `[${c.themeIndex},${c.questionIndex}]`).join(' ')}
					</p>
				</div>
			)}

			<div className="mb-3">
				<p className="font-bold mb-1">Правильный ответ</p>
				{answer ? (
					answer.includes('|') ? (
						<ul className="list-disc list-inside text-primary">
							{answer.split('|').map((v, i) => (
								<li key={i} className={i === 0 ? 'font-bold' : 'text-muted-foreground'}>
									{v}
								</li>
							))}
						</ul>
					) : (
						<p className="text-primary">{answer}</p>
					)
				) : (
					<p className="text-muted-foreground">—</p>
				)}
				<p className="text-muted-foreground text-xs mt-1">
					Формат: варианты через "●" + допуск опечаток
				</p>
			</div>

			{players && (
				<div className="mb-3">
					<p className="font-bold mb-1">Баланс</p>
					{players.map((player) => (
						<div key={player.id} className="flex items-center gap-2 mb-1">
							<span className="flex-1 truncate">{player.name}</span>
							<input
								type="number"
								aria-label={`Баланс ${player.name}`}
								value={balances[player.id] ?? ''}
								onChange={(e) => setBalances((prev) => ({ ...prev, [player.id]: e.target.value }))}
								className="w-20 px-2 py-1 rounded bg-background border border-border text-center text-sm"
							/>
							<button
								onClick={() => handleSetBalance(player.id)}
								aria-label={`Применить баланс ${player.name}`}
								className="px-2 py-1 rounded bg-red-500 text-white text-xs cursor-pointer hover:opacity-80"
							>
								Set
							</button>
						</div>
					))}
				</div>
			)}

			<div>
				<p className="font-bold mb-1">Раунд</p>
				<div className="flex gap-1 flex-wrap">
					{(['round-1', 'round-2', 'final', 'menu'] as const).map((r) => (
						<button
							key={r}
							onClick={() => handleSetRound(r)}
							aria-label={`Переключить на ${r}`}
							className={`px-2 py-1 rounded text-xs cursor-pointer ${
								appData?.round === r
									? 'bg-primary text-primary-foreground'
									: 'bg-background border border-border hover:opacity-80'
							}`}
						>
							{ROUND_LABELS[r]}
						</button>
					))}
				</div>
			</div>
		</aside>
	);
}
