// [path]: src/features/character-customizer/ui/character-carousel.tsx

'use client';

import { PixelSVG, type Pixel } from '@/shared';
import { CHARACTER_COUNT } from '@/entities';

interface CharacterCarouselProps {
	pixels: Pixel[];
	characterId: number;
	slideKey: number;
	slideDir: 'right' | 'left';
	locked: boolean;
	onGo: (dir: number) => void;
	onGoTo: (i: number) => void;
	onCustomize: () => void;
	playerCount: number;
}

export function CharacterCarousel({
	pixels,
	characterId,
	slideKey,
	slideDir,
	locked,
	onGo,
	onGoTo,
	onCustomize,
	playerCount,
}: CharacterCarouselProps) {
	const addMargin = playerCount == 5 ? 'translate-x-3' : '-translate-x-3';
	const addMarginRight = playerCount == 5 ? '-translate-x-3' : 'translate-x-3';
	return (
		<>
			<div className="relative flex justify-center">
				{!locked && (
					<>
						<button
							className={`absolute top-1/2 -translate-y-1/2 z-2 size-7 rounded-lg ${addMarginRight} border-2 border-[rgba(243,156,18,0.35)] bg-background/75 backdrop-blur-[4px] cursor-pointer flex items-center justify-center outline-none transition-all duration-200 hover:bg-[rgba(243,156,18,0.2)] hover:border-[#F39C12] hover:scale-110 active:scale-90 left-1`}
							onClick={() => onGo(-1)}
						>
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none">
								<path
									d="M15 18l-6-6 6-6"
									stroke="#F39C12"
									strokeWidth="2.5"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
						</button>
						<button
							className={`absolute top-1/2 -translate-y-1/2 z-2 size-7 rounded-lg ${addMargin} border-2 border-[rgba(243,156,18,0.35)] bg-background/75 backdrop-blur-[4px] cursor-pointer flex items-center justify-center outline-none transition-all duration-200 hover:bg-[rgba(243,156,18,0.2)] hover:border-[#F39C12] hover:scale-110 active:scale-90 right-1`}
							onClick={() => onGo(1)}
						>
							<svg width="14" height="14" viewBox="0 0 24 24" fill="none">
								<path
									d="M9 18l6-6-6-6"
									stroke="#F39C12"
									strokeWidth="2.5"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
						</button>
					</>
				)}
				<div
					key={slideKey}
					className={
						locked ? '' : slideDir === 'right' ? 'animate-slide-right' : 'animate-slide-left'
					}
				>
					<div
						className={`bg-linear-to-br from-[var(--pixel-container-from)] to-[var(--pixel-container-to)] border-2 border-[rgba(243,156,18,0.2)] rounded-2xl p-3.5 transition-colors duration-300 ${locked ? 'cursor-default' : 'cursor-pointer'}`}
						onClick={locked ? undefined : onCustomize}
					>
						<div className="animate-card-float">
							<PixelSVG
								pixels={pixels}
								size={140}
								bg="var(--pixel-bg)"
								className={locked ? 'cursor-not-allowed' : 'cursor-pointer'}
							/>
						</div>
					</div>
				</div>
			</div>

			{!locked && (
				<div className="flex gap-1 justify-center">
					{Array.from({ length: CHARACTER_COUNT }, (_, i) => (
						<button
							key={i}
							className={`h-1.5 rounded-[3px] border-none cursor-pointer outline-none transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${i === characterId ? 'w-4 bg-[#F39C12]' : 'w-1.5 bg-foreground/10'}`}
							onClick={() => onGoTo(i)}
						/>
					))}
				</div>
			)}
		</>
	);
}
