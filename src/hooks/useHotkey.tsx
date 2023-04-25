import { useEffect } from "react"

type Hotkey = {
	key?: string,
	ctrlKey?: boolean,
	altKey?: boolean,
	shiftKey?: boolean,
	metaKey?: boolean
}

/** Creates a global event listener for the keys provided. */
export function useHotkey(
	keys: Hotkey | Hotkey[],
	handler: (e: KeyboardEvent) => void
) {

	useEffect(() => {

		const hotkeys: Hotkey[] = Array.isArray(keys) ? keys : [keys]

		function handleHotkey(e: KeyboardEvent) {
			hotkeys.forEach(({ key, ctrlKey = false, altKey = false, shiftKey = false, metaKey = false }) => {
				if (
					e.code === key
					&& e.ctrlKey === ctrlKey
					&& e.altKey === altKey
					&& e.shiftKey === shiftKey
					&& e.metaKey === metaKey
				) {
					handler(e)
					return
				}
			})
		}

		window.addEventListener('keydown', handleHotkey)

		return () => window.removeEventListener('keydown', handleHotkey)

	}, [handler, keys])
}