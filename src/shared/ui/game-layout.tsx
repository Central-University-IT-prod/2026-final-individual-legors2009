// Этот файл был создан Claude Opus 4.6

interface GameLayoutProps {
	children: React.ReactNode;
	className?: string;
}

export function GameLayout({ children, className = '' }: GameLayoutProps) {
	return (
		<section className={`max-w-4xl mx-auto px-8 py-12 text-foreground text-center ${className}`}>
			{children}
		</section>
	);
}
