// [path]: src/entities/question-modal/ui/modal-backdrop.tsx

import type { ReactNode } from 'react';

interface ModalBackdropProps {
	children: ReactNode;
	centered?: boolean;
}

export function ModalBackdrop({ children, centered = true }: ModalBackdropProps) {
	return (
		<>
			<div className="absolute z-99 inset-0 bg-black/75" />
			<div
				className={`absolute z-100 top-[2vh] left-[5vw] right-[5vw] bottom-[35vh] bg-card rounded-2xl p-6 flex flex-col${centered ? ' items-center justify-center' : ''}`}
			>
				{children}
			</div>
		</>
	);
}
