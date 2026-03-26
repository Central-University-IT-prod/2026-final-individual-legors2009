import { hero } from './hero';
import { hipster } from './hipster';
import { athlete } from './athlete';
import { scientist } from './scientist';
import { punk } from './punk';
import { princess } from './princess';
import { geek } from './geek';
import { mystic } from './mystic';

export const CHARACTER_BUILDERS = [
	hero,
	hipster,
	athlete,
	scientist,
	punk,
	princess,
	geek,
	mystic,
] as const;

export const CHARACTER_COUNT = CHARACTER_BUILDERS.length;
