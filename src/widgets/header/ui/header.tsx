// [path]: src/widgets/header/ui/header.tsx
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ModeToggle } from '@/features';
import { getAppData, onAppDataChange } from '@/entities';
import type { RoundState } from '@/shared';

const Header = () => {
	const [round, setRound] = useState<RoundState>();

	useEffect(() => {
		const sync = () => setRound((getAppData('round') as RoundState) ?? 'menu');
		sync();
		return onAppDataChange(sync);
	}, []);
	return (
		<header className="flex justify-between items-center border-2 rounded-4xl border-primary mx-5 my-2 p-1 mb-0 bg-secondary">
			<div className="flex items-center gap-3">
				<Image src="/logo.svg" alt="Logo" width={40} height={40} className="pl-3" />
				<h1 className="text-3xl font-bold bg-linear-to-r from-violet-500 to-blue-500 bg-clip-text text-transparent">
					Твоя Игра
				</h1>
			</div>
			{round === 'round-1' || round === 'round-2' ? (
				<p className="ml-45 text-md text-foreground max-w-64">Удачи в Игре!</p>
			) : round === 'menu' ? (
				<nav className="ml-45 flex items-center gap-4">
					<Link href="/" className="text-md text-foreground">
						Добро пожаловать!
					</Link>
					<Link href="/static" className="text-md text-primary hover:underline underline-offset-4">
						Статистика
					</Link>
					<Link href="/editor" className="text-md text-primary hover:underline underline-offset-4">
						Редактор
					</Link>
				</nav>
			) : round === 'final' ? (
				<p className="ml-45 text-md text-foreground max-w-100">
					Финальный раунд! Покажи все, на что ты способен!
				</p>
			) : null}
			<div className="flex items-center gap-4">
				<ModeToggle />
				<p className="text-md text-foreground max-w-85 pr-3">
					Викторина по мотивам легендарной телеигры
				</p>
			</div>
		</header>
	);
};

export default Header;
