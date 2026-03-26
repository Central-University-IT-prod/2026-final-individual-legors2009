// Этот файл был создан Claude Opus 4.6
'use client';

import { useState, useEffect } from 'react';
import type { GameData } from '@/shared';
import { getItem, setItem, STORAGE_KEYS } from '@/shared';

interface SavedPack {
	name: string;
	data: GameData;
	savedAt: string;
}

interface SavedPacksProps {
	onLoad: () => void;
}

export default function SavedPacks({ onLoad }: SavedPacksProps) {
	const [packs, setPacks] = useState<SavedPack[]>([]);

	useEffect(() => {
		const saved = getItem<SavedPack[]>(STORAGE_KEYS.savedPacks);
		if (saved) setPacks(saved);
	}, []);

	const handleLoad = (pack: SavedPack) => {
		setItem(STORAGE_KEYS.gameData, pack.data);
		onLoad();
	};

	const handleDelete = (index: number) => {
		const updated = packs.filter((_, i) => i !== index);
		setPacks(updated);
		setItem(STORAGE_KEYS.savedPacks, updated);
	};

	if (packs.length === 0) {
		return (
			<div className="rounded-xl border border-border bg-card p-4 text-center text-sm text-muted-foreground">
				Нет сохранённых пакетов
			</div>
		);
	}

	return (
		<div className="space-y-2">
			<h3 className="text-lg font-semibold text-foreground">Сохранённые пакеты</h3>
			{packs.map((pack, i) => (
				<div
					key={i}
					className="flex items-center justify-between rounded-xl border border-border bg-card p-3"
				>
					<div>
						<p className="text-sm font-medium text-foreground">{pack.name}</p>
						<p className="text-xs text-muted-foreground">
							{new Date(pack.savedAt).toLocaleString('ru-RU')}
						</p>
					</div>
					<div className="flex gap-2">
						<button
							onClick={() => handleLoad(pack)}
							className="rounded-lg bg-primary px-3 py-1.5 text-sm text-primary-foreground transition-colors hover:bg-primary/90"
						>
							Загрузить
						</button>
						<button
							onClick={() => handleDelete(i)}
							className="rounded-lg border border-destructive px-3 py-1.5 text-sm text-destructive transition-colors hover:bg-destructive/10"
						>
							Удалить
						</button>
					</div>
				</div>
			))}
		</div>
	);
}
