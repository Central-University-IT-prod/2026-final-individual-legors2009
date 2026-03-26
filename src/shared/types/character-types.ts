// [path]: src/shared/types/character-types.ts
// Этот файл был создан Claude Opus 4.6
export const SKIN_COLORS = [
	{ hex: '#FFDCB5' },
	{ hex: '#F5C4A1' },
	{ hex: '#E8A87C' },
	{ hex: '#D4956B' },
	{ hex: '#C07B50' },
	{ hex: '#A0623A' },
	{ hex: '#7B4B2A' },
	{ hex: '#5C3A1E' },
] as const;

export const SHIRT_COLORS = [
	{ hex: '#E74C3C' },
	{ hex: '#3498DB' },
	{ hex: '#2ECC71' },
	{ hex: '#F39C12' },
	{ hex: '#9B59B6' },
	{ hex: '#1ABC9C' },
	{ hex: '#E91E63' },
	{ hex: '#34495E' },
	{ hex: '#F1C40F' },
	{ hex: '#FFFFFF' },
] as const;

export type HatType = 'none' | 'cap' | 'beanie' | 'crown' | 'headphones' | 'bandana' | 'tophat';

export type AccessoryType =
	| 'none'
	| 'glasses'
	| 'sunglasses'
	| 'earrings'
	| 'scarf'
	| 'mask'
	| 'chain';

export interface CharacterConfig {
	characterId: number;
	skinColor: string;
	shirtColor: string;
	hat: HatType;
	accessory: AccessoryType;
}

export const DEFAULT_CHARACTER_CONFIG: CharacterConfig = {
	characterId: 0,
	skinColor: SKIN_COLORS[0].hex,
	shirtColor: SHIRT_COLORS[0].hex,
	hat: 'none',
	accessory: 'none',
};
export interface PlayerData {
	id: number;
	name: string;
	config: CharacterConfig;
	balance: number;
	locked: boolean;
	key: string;
}
