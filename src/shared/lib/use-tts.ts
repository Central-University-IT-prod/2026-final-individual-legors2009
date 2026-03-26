// [path]: src/shared/lib/use-tts.ts

'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { getItem, setItem, STORAGE_KEYS } from './Storage-utils';

export function useTts() {
	const [enabled, setEnabled] = useState(() => getItem<boolean>(STORAGE_KEYS.ttsEnabled) ?? true);
	const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

	const toggle = useCallback(() => {
		setEnabled((prev: boolean) => {
			const next = !prev;
			setItem(STORAGE_KEYS.ttsEnabled, next);
			if (!next) window.speechSynthesis?.cancel();
			return next;
		});
	}, []);

	const speak = useCallback(
		(text: string) => {
			const synth = window.speechSynthesis;
			if (!synth || !enabled) return;

			synth.cancel();

			const utt = new SpeechSynthesisUtterance(text);
			utt.lang = 'ru-RU';
			utt.rate = 0.95;
			utt.pitch = 1;
			utteranceRef.current = utt;

			synth.speak(utt);
		},
		[enabled],
	);

	const stop = useCallback(() => {
		window.speechSynthesis?.cancel();
	}, []);

	useEffect(() => {
		return () => {
			window.speechSynthesis?.cancel();
		};
	}, []);

	return { enabled, toggle, speak, stop };
}
