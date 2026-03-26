// Этот файл был создан Claude Opus 4.6

import { GameLayout, GameButton } from '@/shared';

interface FinalThemeProps {
	theme: string;
	onNext: () => void;
}

export function FinalTheme({ theme, onNext }: FinalThemeProps) {
	return (
		<GameLayout>
			<h1 className="text-5xl font-bold mb-8">Финальный раунд</h1>
			<p className="text-xl text-muted-foreground mb-4">Тема финального вопроса:</p>
			<p className="text-4xl font-bold text-primary mb-12">{theme}</p>
			<GameButton onClick={onNext}>Сделать ставки</GameButton>
		</GameLayout>
	);
}
