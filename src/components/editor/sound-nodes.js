import { filesPaths, soundDefaults } from './constants';

/** @class
 * @public
 * @constructor
 */
export default class SoundNodes {

	/** Sound ID. Must match the ID of the sound in {@link SoundCardParameters}.
	 * @type {number} */
	id;

	/** The full name of the sound file without the path.
	 * @type {string} */
	fileName;

	/** Sound volume (in the range from 0 to 1).
	 * @type {number} */
	volume = soundDefaults.VOLUME;

	/** A lower limit of interval range (in seconds).
	 * @type {number} */
	minInterval = soundDefaults.MIN_INTERVAL;

	/** An upper limit of interval range (in seconds).
	 * @type {number} */
	maxInterval = soundDefaults.MAX_INTERVAL;

	/** Indicates that the sound is in the playback stage.
	 * @type {boolean} */
	isPlaying = false;

	/** Indicates that the sound is in the playback pending stage.
	 * @type {boolean} */
	isPending = false;

	/** Indicates that the sound is paused stage (playback or playback pending).
	 * @type {boolean} */
	isPaused = false;

	/** The time of the {@link AudioContext} at which the sound started playing.
	 * @type {number} */
	startTime = 0;

	/** The time of the {@link AudioContext} at which the sound paused playing.
	 * @type {number} */
	pauseTime = 0;

	/** A short audio asset residing in memory, created from an audio file using the {@link AudioContext}.
	 * @type {AudioBuffer|undefined} */
	buffer;

	/** An audio source consisting of in-memory audio data, stored in an {@link AudioBuffer}. Connected to first effect
	 * or `gain` if effects are undefined.
	 * @type {AudioBufferSourceNode|undefined} */
	source;

	/** The array of {@link NodeEffect}. Connected sequentially, the last is connected to the `gain`.
	 * @type {NodeEffect[]} */
	effectsList = [];

	/** An audio node that changes the volume. Connected to the {@link AudioContext}.
	 * @type {GainNode|undefined} */
	gain;

	/** A timer, which executes a function or specified piece of code once the timer expires.
	 * @type {TimeoutTimer|undefined} */
	timeout;

	/**
	 * @param {number} id Sound ID. Must match the ID of the sound in {@link SoundCardParameters}.
	 * @param {string} fileName The full name of the sound file without the path.
	 */
	constructor(id, fileName) {
		this.id = id;
		this.fileName = fileName;
	}

	/**
	 * Asynchronously decode audio data contained in the sound file.
	 * @return {Promise<void>}
	 */
	async loadBuffer() {
		const response = await fetch(filesPaths.SOUNDS_FOLDER.substring(filesPaths.ROOT_FOLDER.length) + this.fileName);
		const arrayBuffer = await response.arrayBuffer();

		// const buffer = await window['fileAPI'].readFile(filesPaths.SOUNDS_FOLDER + this.fileName);
		// const arrayBuffer2 = new ArrayBuffer(buffer.length * 2);
		// const view = new Uint8Array(buffer);
		// for (let i = 0, strLen = buffer.length; i < strLen; i++) {
		// 	view[i] = buffer.charCodeAt(0);
		// }
		// const array = Uint8Array.from(buffer, x => x.charCodeAt(0));
		// const arrayBuffer2 = array.buffer.slice(array.byteOffset, array.byteLength + array.byteOffset)

		this.buffer = await window.audioContext.decodeAudioData(arrayBuffer);
	}

	/**
	 * Creates a new object with a new ID, transfers parameters not related to playback state.
	 * @param {number} id New sound ID.
	 * @return {SoundNodes}
	 */
	clone(id) {
		const newSound = new SoundNodes(id, this.fileName);

		newSound.volume = this.volume;
		newSound.minInterval = this.minInterval;
		newSound.maxInterval = this.maxInterval;
		newSound.effectsList = this.effectsList.map((effect, i) => effect.clone(i));

		return newSound;
	}
}