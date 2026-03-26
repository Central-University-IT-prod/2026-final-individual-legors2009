// [path]: src/features/theme-toggle/ui/mode-toggle.tsx

'use client';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import React from 'react';

export function ModeToggle(): React.JSX.Element {
	const { setTheme, resolvedTheme } = useTheme();

	const toggleTheme = () => {
		setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
	};

	return (
		<button
			onClick={toggleTheme}
			className="relative hover:bg-accent rounded-md p-2 transition-colors cursor-pointer"
			type="button"
			aria-label="Toggle theme"
		>
			<Moon className="h-5 w-5 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
			<Sun className="absolute top-2 left-2 h-5 w-5 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
		</button>
	);
}
