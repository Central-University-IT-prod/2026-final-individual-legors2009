// Этот файл был создан Claude Opus 4.6

import { setItem, STORAGE_KEYS } from '@/shared';
import { validateGameData } from './validate-game-data';

export function importGameData(file: File): Promise<string | null> {
	return new Promise((resolve) => {
		const reader = new FileReader();

		reader.onload = () => {
			try {
				const parsed: unknown = JSON.parse(reader.result as string);
				const error = validateGameData(parsed);
				if (error) {
					resolve(`Ошибка валидации: ${error}`);
					return;
				}
				setItem(STORAGE_KEYS.gameData, parsed);
				resolve(null);
			} catch {
				resolve('Файл не является валидным JSON');
			}
		};

		reader.onerror = () => {
			resolve('Ошибка чтения файла');
		};

		reader.readAsText(file);
	});
}
