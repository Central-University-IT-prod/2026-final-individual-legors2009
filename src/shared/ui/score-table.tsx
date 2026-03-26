// Этот файл был создан Claude Opus 4.6
'use client';

import type { PlayerData } from '@/shared/types';
import type { Pixel } from '@/shared/lib';
import { PixelSVG } from './pixel-svg';

interface ScoreTableProps {
	players: PlayerData[];
	highlightWinner?: boolean;
	buildPixels: (config: PlayerData['config']) => Pixel[];
}

export function ScoreTable({ players, highlightWinner = false, buildPixels }: ScoreTableProps) {
	const sorted = [...players].sort((a, b) => b.balance - a.balance);
	const maxBalance = sorted[0]?.balance ?? 0;

	return (
		<div className="bg-card rounded-2xl p-6 mb-8">
			<table className="w-full">
				<thead>
					<tr className="border-b border-border">
						<th className="py-3 text-left text-xl">Место</th>
						<th className="py-3 text-left text-xl">Игрок</th>
						<th className="py-3 text-right text-xl">Очки</th>
					</tr>
				</thead>
				<tbody>
					{sorted.map((player, index) => {
						const isWinner = highlightWinner && index === 0 && player.balance === maxBalance;
						return (
							<tr
								key={player.key}
								className={`border-b border-border/50 ${isWinner ? 'bg-primary/10' : ''}`}
							>
								<td className="py-4 text-2xl font-bold text-primary">{index + 1}</td>
								<td className="py-4">
									<div className="flex items-center gap-4">
										<PixelSVG
											pixels={buildPixels(player.config)}
											size={64}
											bg="var(--pixel-bg)"
											className="rounded-lg"
										/>
										<span className="text-2xl">
											{player.name}
											{isWinner && ' 🏆'}
										</span>
									</div>
								</td>
								<td className="py-4 text-right text-2xl font-bold text-primary">
									{player.balance}
								</td>
							</tr>
						);
					})}
				</tbody>
			</table>
		</div>
	);
}
