// [path]: src/shared/ui/pixel-svg.tsx
// Этот файл был создан Claude Opus 4.6
import type { Pixel } from '@/shared/lib/pixel-utils';

interface PixelSVGProps {
	pixels: Pixel[];
	size?: number;
	bg?: string;
	onClick?: () => void;
	className?: string;
}

export function PixelSVG({ pixels, size = 160, bg, onClick, className }: PixelSVGProps) {
	return (
		<svg
			viewBox="0 0 48 48"
			width={size}
			height={size}
			shapeRendering="crispEdges"
			style={{ imageRendering: 'pixelated', display: 'block' }}
			className={className}
			onClick={onClick}
		>
			{bg && <rect width="48" height="48" style={{ fill: bg }} rx="3" />}
			{pixels.map(([x, y, c], i) =>
				x >= 0 && x < 48 && y >= 0 && y < 48 ? (
					<rect key={i} x={x} y={y} width={1} height={1} fill={c} />
				) : null,
			)}
		</svg>
	);
}
