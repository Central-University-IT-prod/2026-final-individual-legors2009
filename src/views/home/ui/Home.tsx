// [path]: src/views/home/ui/Home.tsx
'use client';

import { useState, useEffect } from 'react';
import type { RoundState } from '@/shared';
import { loadGameData, initAppData, getAppData, onAppDataChange, QuestionModal } from '@/entities';
import { PlayerSetup, VictoryTable, FinalRound } from '@/widgets';
import { useDevMode, DevPanel } from '@/features';

const Home = () => {
	const [round, setRound] = useState<RoundState | null>(null);
	const { isOpen: devOpen, toggle: toggleDev } = useDevMode();

	useEffect(() => {
		loadGameData();
		initAppData();
		setRound(getAppData('round') as RoundState);
		return onAppDataChange(() => {
			setRound(getAppData('round') as RoundState);
		});
	}, []);

	if (round === null) return null;

	if (round === 'menu') {
		return (
			<main>
				<PlayerSetup />
				{devOpen && <DevPanel onClose={toggleDev} />}
			</main>
		);
	}

	if (round === 'final') {
		return (
			<main>
				<FinalRound />
				{devOpen && <DevPanel onClose={toggleDev} />}
			</main>
		);
	}

	return (
		<main>
			<VictoryTable />
			<QuestionModal />
			{devOpen && <DevPanel onClose={toggleDev} />}
		</main>
	);
};

export default Home;
