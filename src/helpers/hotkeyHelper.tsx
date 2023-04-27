import React from 'react';

export type Hotkey = {
	key?: string;
	ctrlKey?: boolean;
	altKey?: boolean;
	shiftKey?: boolean;
	metaKey?: boolean;
};

export function hotkeyHelper(
	e: KeyboardEvent | React.KeyboardEvent<Element>,
	keys: Hotkey | Hotkey[],
	handler: () => void
) {
	const hotkeys: Hotkey[] = Array.isArray(keys) ? keys : [keys];

	hotkeys.forEach(
		({
			key,
			ctrlKey = false,
			altKey = false,
			shiftKey = false,
			metaKey = false
		}) => {
			if (
				e.code === key &&
				e.ctrlKey === ctrlKey &&
				e.altKey === altKey &&
				e.shiftKey === shiftKey &&
				e.metaKey === metaKey
			) {
				handler();
				return;
			}
		}
	);
}
