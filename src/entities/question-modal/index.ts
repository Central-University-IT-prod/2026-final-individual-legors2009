// [path]: src/entities/question-modal/index.ts

export { QuestionModal } from './ui/modal';
export {
	getActiveQuestion,
	setActiveQuestion,
	onQuestionChange,
	getQuestionData,
	getCatInPokeData,
	markQuestionAnswered,
	markCatUsed,
} from './lib/question-storage';
export { useQuestionTimer } from './lib/use-question-timer';
