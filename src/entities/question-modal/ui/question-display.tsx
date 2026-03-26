// Этот файл был создан Claude Opus 4.6

interface QuestionDisplayProps {
	themeName: string;
	questionText: string;
	questionType: 'question' | 'catinpoke' | 'auction';
}

const TYPE_LABELS: Record<QuestionDisplayProps['questionType'], string> = {
	question: 'Вопрос',
	catinpoke: 'Кот в мешке',
	auction: 'Аукцион',
};

const TYPE_COLORS: Record<QuestionDisplayProps['questionType'], string> = {
	question: 'border-primary',
	catinpoke: 'border-orange-500 bg-orange-500/10',
	auction: 'border-yellow-500 bg-yellow-500/10',
};

export function QuestionDisplay({ themeName, questionText, questionType }: QuestionDisplayProps) {
	return (
		<>
			{questionType !== 'question' && (
				<div
					className={`rounded-lg px-6 py-2 border-2 text-3xl font-bold text-center ${TYPE_COLORS[questionType]}`}
				>
					{TYPE_LABELS[questionType]}
				</div>
			)}
			<div className="flex flex-col items-center border-2 border-primary rounded-lg p-4">
				<div className="text-4xl text-bold">Тема:</div>
				<div className="text-2xl">{themeName}</div>
			</div>
			<div className="flex flex-col items-center border-2 border-primary rounded-lg p-4">
				<div className="text-3xl text-bold">{TYPE_LABELS[questionType]}:</div>
				<div className="text-xl flex-1">{questionText}</div>
			</div>
		</>
	);
}
