// [path]: src/features/character-customizer/ui/player-card-actions.tsx

import { type PlayerData } from '@/shared';
import { showKey } from '@/entities';

interface PlayerCardActionsProps {
	locked: boolean;
	canConfirm: boolean;
	onConfirm: () => void;
	onReset: () => void;
	player: PlayerData;
}

export function PlayerCardActions({
	locked,
	canConfirm,
	onConfirm,
	onReset,
	player,
}: PlayerCardActionsProps) {
	if (!locked) {
		return (
			<button
				className="w-full p-3 rounded-xl border-2 border-[rgba(46,204,113,0.4)] bg-[rgba(46,204,113,0.1)] text-[#2ECC71] font-mono text-[13px] font-bold cursor-pointer transition-all duration-[250ms] outline-none tracking-[1px] hover:not-disabled:bg-[rgba(46,204,113,0.2)] hover:not-disabled:border-[#2ECC71] hover:not-disabled:scale-[1.02] active:not-disabled:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed"
				disabled={!canConfirm}
				onClick={onConfirm}
			>
				✓ ПОДТВЕРДИТЬ
			</button>
		);
	}

	return (
		<>
			<button
				className="w-full p-2.5 rounded-[10px] border border-[rgba(231,76,60,0.3)] bg-transparent text-muted-foreground font-mono text-[10px] cursor-pointer transition-all duration-200 outline-none hover:border-[#E74C3C] hover:text-[#E74C3C]"
				onClick={onReset}
			>
				Изменить
			</button>
			<div>
				<span>Ваша клавиша: </span>
				<span className="ml-3 bg-secondary p-1 rounded-2xl px-2">{showKey(player)}</span>
			</div>
		</>
	);
}
