// [path]: src/shared/lib/pixel-utils.ts

// Этот код Был сгенерирован Claude opus 4.6
export type Pixel = [x: number, y: number, color: string];

export function fill(x: number, y: number, w: number, h: number, c: string): Pixel[] {
	const r: Pixel[] = [];
	for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++) r.push([px, py, c]);
	return r;
}

export function bmp(rows: string[], sx: number, sy: number, c: string): Pixel[] {
	const r: Pixel[] = [];
	for (let y = 0; y < rows.length; y++)
		for (let x = 0; x < rows[y].length; x++) if (rows[y][x] === '#') r.push([sx + x, sy + y, c]);
	return r;
}

export function darken(hex: string, amount: number): string {
	const n = parseInt(hex.slice(1), 16);
	const r = Math.max(0, ((n >> 16) & 0xff) - Math.round(255 * amount));
	const g = Math.max(0, ((n >> 8) & 0xff) - Math.round(255 * amount));
	const b = Math.max(0, (n & 0xff) - Math.round(255 * amount));
	return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

export function lighten(hex: string, amount: number): string {
	const n = parseInt(hex.slice(1), 16);
	const r = Math.min(255, ((n >> 16) & 0xff) + Math.round(255 * amount));
	const g = Math.min(255, ((n >> 8) & 0xff) + Math.round(255 * amount));
	const b = Math.min(255, (n & 0xff) + Math.round(255 * amount));
	return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}
