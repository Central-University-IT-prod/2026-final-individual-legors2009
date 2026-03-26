// [path]: src/views/editor/ui/EditorPage.tsx

// Этот файл был создан Claude Opus 4.6
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { GameData } from '@/shared';
import { getItem, setItem, STORAGE_KEYS } from '@/shared';
import { loadGameData, getAppData } from '@/entities';
import type { RoundState } from '@/shared';
import { exportGameData, importGameData } from '../lib';
import EditorToolbar from './EditorToolbar';
import PackPreview from './PackPreview';
import PackEditor from './PackEditor';
import SavedPacks from './SavedPacks';

interface Message {
	text: string;
	type: 'success' | 'error';
}

interface SavedPack {
	name: string;
	data: GameData;
	savedAt: string;
}

export default function EditorPage() {
	const router = useRouter();
	const [gameData, setGameData] = useState<GameData | null>(null);
	const [editMode, setEditMode] = useState(false);
	const [message, setMessage] = useState<Message | null>(null);
	const [savedPacksKey, setSavedPacksKey] = useState(0);

	const refreshGameData = useCallback(() => {
		setGameData(getItem<GameData>(STORAGE_KEYS.gameData));
	}, []);

	useEffect(() => {
		const round = (getAppData('round') as RoundState) ?? 'menu';
		if (round !== 'menu') {
			router.replace('/');
			return;
		}
		refreshGameData();
	}, [refreshGameData, router]);

	const showMessage = (text: string, type: Message['type']) => {
		setMessage({ text, type });
		setTimeout(() => setMessage(null), 4000);
	};

	const handleExport = () => {
		const ok = exportGameData();
		showMessage(ok ? 'Пакет экспортирован' : 'Нет данных для экспорта', ok ? 'success' : 'error');
	};

	const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		const error = await importGameData(file);
		if (error) {
			showMessage(error, 'error');
		} else {
			showMessage('Пакет импортирован', 'success');
			refreshGameData();
		}
		e.target.value = '';
	};

	const handleReset = () => {
		loadGameData(true);
		refreshGameData();
		showMessage('Пакет сброшен до стандартного', 'success');
	};

	const handleSave = () => {
		if (!gameData) return showMessage('Нет данных для сохранения', 'error');
		const name = prompt('Название пакета:');
		if (!name) return;
		const saved = getItem<SavedPack[]>(STORAGE_KEYS.savedPacks) ?? [];
		saved.push({ name, data: gameData, savedAt: new Date().toISOString() });
		setItem(STORAGE_KEYS.savedPacks, saved);
		setSavedPacksKey((k) => k + 1);
		showMessage(`Пакет «${name}» сохранён`, 'success');
	};

	return (
		<div className="mx-auto max-w-3xl space-y-6 p-6">
			<h2 className="text-2xl font-bold text-foreground">Редактор пакета</h2>

			{message && (
				<div
					className={`rounded-lg px-4 py-2 text-sm font-medium ${
						message.type === 'success'
							? 'bg-green-500/15 text-green-600 dark:text-green-400'
							: 'bg-red-500/15 text-red-600 dark:text-red-400'
					}`}
				>
					{message.text}
				</div>
			)}

			<EditorToolbar
				onExport={handleExport}
				onImport={handleImport}
				onReset={handleReset}
				onSave={handleSave}
			/>
			<SavedPacks
				key={savedPacksKey}
				onLoad={() => {
					refreshGameData();
					showMessage('Пакет загружен', 'success');
				}}
			/>

			{gameData && (
				<button
					onClick={() => setEditMode((v) => !v)}
					className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
				>
					{editMode ? 'Превью' : 'Редактировать'}
				</button>
			)}

			{editMode && gameData ? (
				<PackEditor
					gameData={gameData}
					onChange={(data) => {
						setGameData(data);
						setItem(STORAGE_KEYS.gameData, data);
					}}
				/>
			) : (
				<PackPreview gameData={gameData} />
			)}

			<Link
				href="/"
				className="inline-block text-sm text-primary hover:underline underline-offset-4"
			>
				Вернуться в меню
			</Link>
		</div>
	);
}
