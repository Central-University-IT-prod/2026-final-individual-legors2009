// [path]: src/entities/question-modal/ui/answer-form.tsx

// Этот файл был создан Claude Opus 4.6

import { getItem, STORAGE_KEYS, type PlayerData } from '@/shared';

interface AnswerFormProps {
	activePlayerId: number;
	onSubmit: (e: { preventDefault: () => void; currentTarget: HTMLFormElement }) => void;
}

export function AnswerForm({ activePlayerId, onSubmit }: AnswerFormProps) {
	const playerName = getItem<PlayerData[]>(STORAGE_KEYS.players)?.find(
		(p) => p.id === activePlayerId,
	)?.name;

	return (
		<div>
			<div className="text-2xl text-bold text-center">
				Введите ваш ответ, игрок:
				<span className="block">{playerName}</span>
			</div>
			<form onSubmit={onSubmit}>
				<label htmlFor={`answer-${activePlayerId}`} className="sr-only">
					Ответ
				</label>
				<input
					id={`answer-${activePlayerId}`}
					name="answer"
					type="text"
					className="bg-input w-150 mt-5 pl-2 rounded-2xl h-6"
					placeholder="Ваш ответ..."
					autoFocus
				/>
			</form>
		</div>
	);
}
