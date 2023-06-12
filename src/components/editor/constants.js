export const soundDefaults = {
	VOLUME: 1,
	MIN_INTERVAL: 0,
	MAX_INTERVAL: 5
};

export const effectDefaults = {
	ECHO_DELAY_TIME: 0.1,
	ECHO_GAIN: 0.25,
	ECHO_FREQUENCY: 1100,

	DISTORTION_K: 50,

	TREMOLO_FREQUENCY: 5,
	TREMOLO_INTENSITY: 0.3,

	SPATIAL_DISTANCE: 1.5
};

export const ddTypes = {
	SIDEBAR_SOUND: 'sidebar_sound',
	EDITOR_SOUND: 'editor_sound',
	SIDEBAR_EFFECT: 'sidebar_effect',
	EDITOR_EFFECT: `editor_effect`,
	SIDEBAR_SCENE: 'sidebar_scene'
};

export const effectList = ['Echo', 'Distortion', 'Tremolo', 'Spatialization', 'Reverberation'];

/** @param {{id: number}[]} list
 * @return {number} */
export function getNewId(list) {
	return Math.max(...list.map((element) => element.id), -1) + 1;
}

export function getSetting(name) {
	return window.settings?.find((setting) => setting.name === name).value;
}

export function base64DecToArr(sBase64) {
	// Remove any non-base64 characters, such as trailing "=", space, and more.
	const sB64Enc = sBase64.replace(/[^A-Za-z0-9+/]/g, '');
	const nInLen = sB64Enc.length;
	const nOutLen = (nInLen * 3 + 1) >> 2;
	const taBytes = new Uint8Array(nOutLen);

	let nMod3;
	let nMod4;
	let nUint24 = 0;
	let nOutIdx = 0;
	for (let nInIdx = 0; nInIdx < nInLen; nInIdx++) {
		nMod4 = nInIdx & 3;
		nUint24 |= b64ToUint6(sB64Enc.charCodeAt(nInIdx)) << (6 * (3 - nMod4));
		if (nMod4 === 3 || nInLen - nInIdx === 1) {
			nMod3 = 0;
			while (nMod3 < 3 && nOutIdx < nOutLen) {
				taBytes[nOutIdx] = (nUint24 >>> ((16 >>> nMod3) & 24)) & 255;
				nMod3++;
				nOutIdx++;
			}
			nUint24 = 0;
		}
	}

	return taBytes;
}

function b64ToUint6(nChr) {
	return nChr > 64 && nChr < 91
		? nChr - 65
		: nChr > 96 && nChr < 123
		? nChr - 71
		: nChr > 47 && nChr < 58
		? nChr + 4
		: nChr === 43
		? 62
		: nChr === 47
		? 63
		: 0;
}