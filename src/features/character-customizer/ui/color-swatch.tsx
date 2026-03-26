// [path]: src/features/character-customizer/ui/color-swatch.tsx

// Этот файл был создан Claude Opus 4.6
interface ColorSwatchProps {
	color: string;
	active: boolean;
	onClick: () => void;
}

export function ColorSwatch({ color, active, onClick }: ColorSwatchProps) {
	return (
		<button
			className={`size-6 rounded-[6px] border-2 cursor-pointer transition-all duration-200 outline-none hover:scale-[1.2] ${
				active ? 'border-[#F39C12] scale-[1.15]' : 'border-white/[0.06] scale-100'
			}`}
			onClick={onClick}
			style={{ background: color }}
		/>
	);
}
