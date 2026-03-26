// [path]: src/app/layout.tsx

import type { Metadata } from 'next';
import { Outfit } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/shared';
import { Header } from '@/widgets';

const outfit = Outfit({ subsets: ['latin', 'latin-ext'], variable: '--font-sans' });

export const metadata: Metadata = {
	title: 'Твоя Игра',
	description:
		'Браузерная викторина от 2 до 5 игроков с раундами, спецвопросами и финальным раундом.',
	icons: 'logo.png',
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="ru" className={outfit.variable} suppressHydrationWarning>
			<body className="antialiased">
				<ThemeProvider attribute="class" defaultTheme="system" enableSystem>
					<Header />
					{children}
				</ThemeProvider>
			</body>
		</html>
	);
}
