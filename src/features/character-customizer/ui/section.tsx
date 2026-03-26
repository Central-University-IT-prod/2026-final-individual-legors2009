// [path]: src/features/character-customizer/ui/section.tsx
// Этот файл был создан Claude Opus 4.6

interface SectionProps {
	title: string;
	children: React.ReactNode;
}

export function Section({ title, children }: SectionProps) {
	return (
		<div className="rounded-[10px] bg-foreground/[0.03] border border-foreground/5 px-2.5 py-2">
			<div className="text-[12px] uppercase tracking-[2px] text-muted-foreground mb-1.5">
				{title}
			</div>
			{children}
		</div>
	);
}
