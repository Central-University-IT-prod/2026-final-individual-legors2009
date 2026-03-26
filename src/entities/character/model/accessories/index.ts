import type { AccessoryType, Pixel } from '@/shared';
import { none } from './none';
import { glasses } from './glasses';
import { sunglasses } from './sunglasses';
import { earrings } from './earrings';
import { scarf } from './scarf';
import { mask } from './mask';
import { chain } from './chain';

const builders: Record<AccessoryType, () => Pixel[]> = {
	none,
	glasses,
	sunglasses,
	earrings,
	scarf,
	mask,
	chain,
};

export function buildAccessory(type: AccessoryType): Pixel[] {
	return builders[type]();
}
