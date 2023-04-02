export const soundDefaults = {
	VOLUME: 1,
	MIN_INTERVAL: 0,
	MAX_INTERVAL: 5
}

export const effectDefaults = {
	ECHO_DELAY_TIME: 0.1,
	ECHO_GAIN: 0.25,
	ECHO_FREQUENCY: 1100,

	DISTORTION_K: 50
}

export const ddTypes = {
	SIDEBAR_SOUND: 'sidebar_sound',
	EDITOR_SOUND: 'editor_sound',
	SIDEBAR_EFFECT: 'sidebar_effect',
	EDITOR_EFFECT: `editor_effect`,
	SIDEBAR_SCENE: 'sidebar_scene'
}

export const filesPaths = {
	ROOT_FOLDER: './public/',
	SOUNDS_FOLDER: './public/data/sounds/',
	SAVES_FOLDER: './public/data/saves/',
	SETTINGS_FOLDER: './public/data/'
}

/**
 * @param {{id: number}[]} list
 * @return {number}
 */
export function getNewId(list) {
	return Math.max(...list.map(element => element.id), -1) + 1;
}