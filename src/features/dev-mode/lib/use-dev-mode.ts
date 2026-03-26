// [path]: src/features/dev-mode/lib/use-dev-mode.ts

// Этот файл был создан Claude Opus 4.6
'use client';

import { useState, useEffect, useCallback } from 'react';
import { getItem, setItem } from '@/shared';

const DEV_MODE_KEY = 'dev-mode';

export function useDevMode() {
	const [isOpen, setIsOpen] = useState(() => getItem<boolean>(DEV_MODE_KEY) ?? false);

	const toggle = useCallback(() => {
		setIsOpen((prev) => {
			const next = !prev;
			setItem(DEV_MODE_KEY, next);
			return next;
		});
	}, []);

	useEffect(() => {
		window.dispatchEvent(new CustomEvent('devmode-change'));
	}, [isOpen]);

	useEffect(() => {
		const handleKey = (e: KeyboardEvent) => {
			if (e.key === 'F2') {
				e.preventDefault();
				toggle();
			}
		};

		window.addEventListener('keydown', handleKey);
		return () => window.removeEventListener('keydown', handleKey);
	}, [toggle]);

	return { isOpen, toggle };
}
