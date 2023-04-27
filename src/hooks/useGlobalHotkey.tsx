import { useEffect } from 'react';
// @ts-ignore
import { hotkeyHelper, Hotkey } from '../helpers/hotkeyHelper.tsx';

/** Creates a global event listener for the keys provided. */
export function useGlobalHotkey(keys: Hotkey | Hotkey[], handler: () => void) {
	useEffect(() => {
		function handleHotkey(e: KeyboardEvent) {
			hotkeyHelper(e, keys, handler);
		}

		window.addEventListener('keydown', handleHotkey);
		return () => window.removeEventListener('keydown', handleHotkey);
	}, [handler, keys]);
}
