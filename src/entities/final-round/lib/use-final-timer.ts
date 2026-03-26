// [path]: src/entities/final-round/lib/use-final-timer.ts

'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

const FINAL_TIMER_DURATION = 60_000;

export function useFinalTimer(timeStarted: number, isActive: boolean, onTimeout: () => void) {
	const [progress, setProgress] = useState(0);
	const rafRef = useRef<number>(0);
	const onTimeoutRef = useRef(onTimeout);
	onTimeoutRef.current = onTimeout;

	const stopRaf = useCallback(() => {
		if (rafRef.current) {
			cancelAnimationFrame(rafRef.current);
			rafRef.current = 0;
		}
	}, []);

	useEffect(() => {
		if (!isActive || !timeStarted) {
			setProgress(0);
			return;
		}

		const tick = () => {
			const elapsed = Date.now() - timeStarted;

			if (elapsed >= FINAL_TIMER_DURATION) {
				setProgress(100);
				onTimeoutRef.current();
				return;
			}

			setProgress((elapsed / FINAL_TIMER_DURATION) * 100);
			rafRef.current = requestAnimationFrame(tick);
		};

		rafRef.current = requestAnimationFrame(tick);
		return stopRaf;
	}, [isActive, timeStarted, stopRaf]);

	const secondsLeft =
		isActive && timeStarted
			? Math.max(0, Math.ceil((FINAL_TIMER_DURATION - (Date.now() - timeStarted)) / 1000))
			: 60;

	return { progress, secondsLeft };
}
