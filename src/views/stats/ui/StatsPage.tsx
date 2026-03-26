// [path]: src/views/stats/ui/StatsPage.tsx

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { AppData } from '@/shared';
import {
	Table,
	TableHeader,
	TableBody,
	TableHead,
	TableRow,
	TableCell,
	getItem,
	removeItem,
	STORAGE_KEYS,
	GameLayout,
	GameButton,
} from '@/shared';

const StatsPage = () => {
	const [stats, setStats] = useState<AppData['static']>(null);

	useEffect(() => {
		setStats(getItem<AppData['static']>(STORAGE_KEYS.gameStats));
	}, []);

	const handleClear = () => {
		removeItem(STORAGE_KEYS.gameStats);
		setStats(null);
	};

	return (
		<main>
			<GameLayout>
				<h2 className="text-4xl font-bold mb-8">Статистика</h2>

				{!stats || stats.rounds === 0 ? (
					<p className="text-xl text-muted-foreground">Ещё не сыграно ни одной игры</p>
				) : (
					<div className="space-y-8">
						<div className="grid grid-cols-3 gap-4">
							<div className="rounded-xl border border-border bg-secondary p-4">
								<p className="text-sm text-muted-foreground">Всего игр</p>
								<p className="text-3xl font-bold">{stats.rounds}</p>
							</div>
							<div className="rounded-xl border border-border bg-secondary p-4">
								<p className="text-sm text-muted-foreground">Рекорд</p>
								<p className="text-3xl font-bold text-green-500">{stats.maxPoints}</p>
							</div>
							<div className="rounded-xl border border-border bg-secondary p-4">
								<p className="text-sm text-muted-foreground">Антирекорд</p>
								<p className="text-3xl font-bold text-red-500">{stats.minPoints}</p>
							</div>
						</div>

						<div>
							<h3 className="text-2xl font-semibold mb-4">Победители</h3>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead className="text-center">Игра</TableHead>
										<TableHead className="text-center">Игрок</TableHead>
										<TableHead className="text-center">Очки</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{stats.winners.map((w, i) => (
										<TableRow key={i}>
											<TableCell className="text-center">{i + 1}</TableCell>
											<TableCell className="text-center">{w.player}</TableCell>
											<TableCell className="text-center">{w.point}</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>

						<GameButton onClick={handleClear}>Очистить историю</GameButton>
					</div>
				)}

				<div className="mt-8">
					<Link href="/" className="text-primary underline-offset-4 hover:underline text-lg">
						Вернуться в меню
					</Link>
				</div>
			</GameLayout>
		</main>
	);
};

export default StatsPage;
