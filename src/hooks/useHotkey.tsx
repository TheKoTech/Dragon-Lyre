import { useEffect } from "react"

type Hotkey = {
	key?: string
	code?: string
	ctrlKey?: boolean
	altKey?: boolean
	shiftKey?: boolean
	metaKey?: boolean
}

export function useHotkey(
	{
		key,
		code,
		ctrlKey = false,
		altKey = false,
		shiftKey = false,
		metaKey = false,
	}: Hotkey,
	handler: (e: KeyboardEvent) => void
) {

	useEffect(() => {

		function handleHotkey(e: KeyboardEvent) {
			
			if (
				(code
					? e.code === code
					: key === e.key
				)
				&& e.ctrlKey === ctrlKey
				&& e.altKey === altKey
				&& e.shiftKey === shiftKey
				&& e.metaKey === metaKey
			) {
				console.log(`handle`)
				handler(e)
			}
		}

		window.addEventListener('keydown', handleHotkey)

		return () => window.removeEventListener('keydown', handleHotkey)

	}, [altKey, ctrlKey, handler, key, code, metaKey, shiftKey])
}