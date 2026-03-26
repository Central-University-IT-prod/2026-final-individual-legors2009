// Этот файл был создан Claude Opus 4.6
'use client';

import { useRef } from 'react';

interface EditorToolbarProps {
	onExport: () => void;
	onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
	onReset: () => void;
	onSave: () => void;
}

export default function EditorToolbar({ onExport, onImport, onReset, onSave }: EditorToolbarProps) {
	const fileInputRef = useRef<HTMLInputElement>(null);

	return (
		<div className="flex flex-wrap gap-3">
			<button
				onClick={onExport}
				className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
			>
				Экспорт
			</button>
			<button
				onClick={() => fileInputRef.current?.click()}
				className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
			>
				Импорт
			</button>
			<button
				onClick={onReset}
				className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
			>
				Сброс
			</button>
			<button
				onClick={onSave}
				className="rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
			>
				Сохранить пакет
			</button>
			<input ref={fileInputRef} type="file" accept=".json" onChange={onImport} className="hidden" />
		</div>
	);
}
