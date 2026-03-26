// [path]: src/entities/character/model/use-character-pixels.ts

// Этот файл был создан Claude Opus 4.6
import type { CharacterConfig, Pixel } from '@/shared';
import { CHARACTER_BUILDERS } from './portraits';
import { buildHat } from './hats';
import { buildAccessory } from './accessories';

export function buildCharacterPixels(config: CharacterConfig): Pixel[] {
	const builder = CHARACTER_BUILDERS[config.characterId];
	if (!builder) return [];
	return [
		...builder(config.skinColor, config.shirtColor),
		...buildHat(config.hat),
		...buildAccessory(config.accessory),
	];
}
