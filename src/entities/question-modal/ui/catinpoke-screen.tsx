// [path]: src/entities/question-modal/ui/catinpoke-screen.tsx

import { PixelSVG, type PlayerData } from '@/shared';
import { buildCharacterPixels } from '@/entities/character';

interface CatInPokeSelectProps {
	phase: 'select';
	players: PlayerData[];
	onPlayerSelect: (playerId: number) => void;
}

interface CatInPokeBetProps {
	phase: 'bet';
	themeName: string;
	minBet: number;
	maxBet: number;
	onBetSelect: (bet: number) => void;
}

type CatInPokeScreenProps = CatInPokeSelectProps | CatInPokeBetProps;

export function CatInPokeScreen(props: CatInPokeScreenProps) {
	if (props.phase === 'select') {
		return (
			<div className="flex flex-col items-center gap-6">
				<div className="rounded-lg px-8 py-3 border-2 border-orange-500 bg-orange-500/10">
					<span className="text-4xl font-bold">Кот в мешке!</span>
				</div>

				<div className="text-xl text-muted-foreground mt-2">
					Выберите игрока, которому передать вопрос:
				</div>

				<div className="flex gap-6 mt-4">
					{props.players.map((player) => (
						<button
							key={player.key}
							onClick={() => props.onPlayerSelect(player.id)}
							className="flex flex-col items-center gap-2 bg-secondary rounded-xl p-4 hover:border-orange-500 border-2 border-transparent transition-colors cursor-pointer"
						>
							<PixelSVG
								pixels={buildCharacterPixels(player.config)}
								size={100}
								bg="var(--pixel-bg)"
								className="rounded-lg"
							/>
							<span className="text-xl font-bold">{player.name}</span>
							<span className="text-lg text-primary">{player.balance} очков</span>
						</button>
					))}
				</div>
			</div>
		);
	}

	return (
		<div className="flex flex-col items-center gap-6">
			<div className="rounded-lg px-8 py-3 border-2 border-orange-500 bg-orange-500/10">
				<span className="text-4xl font-bold">Кот в мешке!</span>
			</div>

			<div className="text-2xl text-muted-foreground">
				Тема: <span className="text-foreground font-bold">{props.themeName}</span>
			</div>

			<div className="text-xl text-muted-foreground mt-2">Выберите ставку:</div>

			<div className="flex gap-6 mt-4">
				<button
					onClick={() => props.onBetSelect(props.minBet)}
					className="bg-secondary rounded-xl px-10 py-6 text-3xl font-bold hover:border-orange-500 border-2 border-transparent transition-colors cursor-pointer"
				>
					{props.minBet}
				</button>
				<button
					onClick={() => props.onBetSelect(props.maxBet)}
					className="bg-secondary rounded-xl px-10 py-6 text-3xl font-bold hover:border-orange-500 border-2 border-transparent transition-colors cursor-pointer"
				>
					{props.maxBet}
				</button>
			</div>
		</div>
	);
}
