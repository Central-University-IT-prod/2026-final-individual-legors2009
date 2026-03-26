// [path]: src/features/character-customizer/ui/opt-btn.tsx
// Этот файл был создан Claude Opus 4.6

interface OptBtnProps {
	label: string;
	active: boolean;
	onClick: () => void;
}

export function OptBtn({ label, active, onClick }: OptBtnProps) {
	return (
		<button
			className={`px-2 py-1 rounded-[6px] text-[12px] font-inherit cursor-pointer border-2 transition-all duration-200 outline-none hover:bg-[rgba(243,156,18,0.12)] hover:text-[#F39C12] ${
				active
					? 'border-[#F39C12] bg-[rgba(243,156,18,0.15)] text-[#F39C12]'
					: 'border-foreground/[0.06] bg-foreground/[0.03] text-muted-foreground'
			}`}
			onClick={onClick}
		>
			{label}
		</button>
	);
}
