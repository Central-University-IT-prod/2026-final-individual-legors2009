// [path]: src/shared/lib/validate-name.ts

export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 15;

export function validateName(name: string): string | null {
	const trimmed = name.trim();
	if (trimmed.length < MIN_NAME_LENGTH) return `Минимум ${MIN_NAME_LENGTH} символа`;
	if (trimmed.length > MAX_NAME_LENGTH) return `Максимум ${MAX_NAME_LENGTH} символов`;
	return null;
}
