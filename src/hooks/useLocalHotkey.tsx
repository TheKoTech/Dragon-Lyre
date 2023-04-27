import { useCallback } from 'react';
// @ts-ignore
import { Hotkey, hotkeyHelper } from '../helpers/hotkeyHelper.tsx';

export function useLocalHotkey(keys: Hotkey, handler: () => void) {
	return useCallback(
		(e: React.KeyboardEvent<Element>) => {
			hotkeyHelper(e, keys, handler);
		},
		[handler, keys]
	);
}
