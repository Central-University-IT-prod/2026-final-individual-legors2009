// Этот файл был создан Claude Opus 4.6

interface GameButtonProps {
	children: React.ReactNode;
	onClick?: () => void;
	type?: 'button' | 'submit';
	disabled?: boolean;
	'aria-label'?: string;
}

export function GameButton({
	children,
	onClick,
	type = 'button',
	disabled = false,
	'aria-label': ariaLabel,
}: GameButtonProps) {
	return (
		<button
			type={type}
			onClick={onClick}
			disabled={disabled}
			aria-label={ariaLabel}
			className="bg-primary text-primary-foreground px-12 py-4 rounded-xl text-2xl font-bold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
		>
			{children}
		</button>
	);
}
