import type { HatType, Pixel } from '@/shared';
import { none } from './none';
import { cap } from './cap';
import { beanie } from './beanie';
import { crown } from './crown';
import { headphones } from './headphones';
import { bandana } from './bandana';
import { tophat } from './tophat';

const builders: Record<HatType, () => Pixel[]> = {
	none,
	cap,
	beanie,
	crown,
	headphones,
	bandana,
	tophat,
};

export function buildHat(type: HatType): Pixel[] {
	return builders[type]();
}
