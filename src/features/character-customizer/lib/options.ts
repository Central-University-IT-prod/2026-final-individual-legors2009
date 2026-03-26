// [path]: src/features/character-customizer/lib/options.ts
// Этот файл был создан Claude Opus 4.6
import type { HatType, AccessoryType } from '@/shared';

export const HAT_OPTIONS: { id: HatType; name: string }[] = [
	{ id: 'none', name: 'Нет' },
	{ id: 'cap', name: 'Кепка' },
	{ id: 'beanie', name: 'Бини' },
	{ id: 'crown', name: 'Корона' },
	{ id: 'headphones', name: 'Наушники' },
	{ id: 'bandana', name: 'Бандана' },
	{ id: 'tophat', name: 'Цилиндр' },
];

export const ACCESSORY_OPTIONS: { id: AccessoryType; name: string }[] = [
	{ id: 'none', name: 'Нет' },
	{ id: 'glasses', name: 'Очки' },
	{ id: 'sunglasses', name: 'Солнечные' },
	{ id: 'earrings', name: 'Серьги' },
	{ id: 'scarf', name: 'Шарф' },
	{ id: 'mask', name: 'Маска' },
	{ id: 'chain', name: 'Цепочка' },
];
