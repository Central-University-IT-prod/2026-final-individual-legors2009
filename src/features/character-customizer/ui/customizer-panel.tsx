// [path]: src/features/character-customizer/ui/customizer-panel.tsx
// Этот файл был создан Claude Opus 4.6

import { PixelSVG, SKIN_COLORS, SHIRT_COLORS, type CharacterConfig } from '@/shared';
import { buildCharacterPixels } from '@/entities/character';
import { HAT_OPTIONS, ACCESSORY_OPTIONS } from '../lib/options';
import { Section } from './section';
import { ColorSwatch } from './color-swatch';
import { OptBtn } from './opt-btn';

interface CustomizerPanelProps {
	cfg: CharacterConfig;
	pixels: ReturnType<typeof buildCharacterPixels>;
	onBack: () => void;
	upd: (partial: Partial<CharacterConfig>) => void;
}

export function CustomizerPanel({ cfg, pixels, onBack, upd }: CustomizerPanelProps) {
	return (
		<>
			<button
				className="w-full p-2.5 rounded-[10px] border border-foreground/10 bg-transparent text-muted-foreground font-mono text-[15px] cursor-pointer transition-all duration-200 outline-none hover:border-[#E74C3C] hover:text-[#E74C3C]"
				onClick={onBack}
			>
				← Назад к карточке
			</button>

			<div className="flex justify-center animate-bounce-in">
				<div className="bg-linear-to-br from-[var(--pixel-container-from)] to-[var(--pixel-container-to)] border-2 border-[rgba(243,156,18,0.2)] rounded-2xl p-3">
					<div className="animate-card-float">
						<PixelSVG pixels={pixels} size={120} bg="var(--pixel-bg)" />
					</div>
				</div>
			</div>

			<Section title="Кожа">
				<div className="flex gap-1 flex-wrap">
					{SKIN_COLORS.map((s) => (
						<ColorSwatch
							key={s.hex}
							color={s.hex}
							active={cfg.skinColor === s.hex}
							onClick={() => upd({ skinColor: s.hex })}
						/>
					))}
				</div>
			</Section>

			<Section title="Одежда">
				<div className="flex gap-1 flex-wrap">
					{SHIRT_COLORS.map((s) => (
						<ColorSwatch
							key={s.hex}
							color={s.hex}
							active={cfg.shirtColor === s.hex}
							onClick={() => upd({ shirtColor: s.hex })}
						/>
					))}
				</div>
			</Section>

			<Section title="Шапка">
				<div className="flex gap-1 flex-wrap">
					{HAT_OPTIONS.map((h) => (
						<OptBtn
							key={h.id}
							label={h.name}
							active={cfg.hat === h.id}
							onClick={() => upd({ hat: h.id })}
						/>
					))}
				</div>
			</Section>

			<Section title="Аксессуар">
				<div className="flex gap-1 flex-wrap">
					{ACCESSORY_OPTIONS.map((a) => (
						<OptBtn
							key={a.id}
							label={a.name}
							active={cfg.accessory === a.id}
							onClick={() => upd({ accessory: a.id })}
						/>
					))}
				</div>
			</Section>
		</>
	);
}
