import { base64DecToArr } from '../components/editor/constants';

export default class OnetimeSound {

	/** The full name of the sound file without the path.
	 * @type {string} */
	#fileName;

	/** A short audio asset residing in memory, created from an audio file using the {@link AudioContext}.
	 * @type {AudioBuffer|undefined} */
	#buffer;

	/** An audio source consisting of in-memory audio data, stored in an {@link AudioBuffer}. Connected to first effect
	 * or `gain` if effects are undefined.
	 * @type {AudioBufferSourceNode|undefined} */
	#source;

	/**
	 * @param {string} fileName The full name of the sound file without the path.
	 */
	constructor(fileName) {
		this.#fileName = fileName;
	}

	/**
	 * Asynchronously decode audio data contained in the sound file.
	 * @return {Promise<void>}
	 */
	async loadBuffer() {
		const bufferFile = await window['fileAPI'].readFile('sounds', this.fileName);

		if (bufferFile === null) return;
		const arrayBuffer = base64DecToArr(bufferFile).buffer;
		this.#buffer = await window.audioContext.decodeAudioData(arrayBuffer);
	}


	// ========================================
	// Playback
	// ========================================


	/**
	 * Starts playback from the beginning if not playing.
	 */
	start() {
		this.#source = window.audioContext.createBufferSource();
		this.#source.buffer = this.#buffer;
		this.#source.onended = () => {
			this.#handleSoundEnd();
		};
		this.#source.connect(window.audioContext.destination);
		this.#source.start();
	}

	/**
	 * Completely stops the sound. Removes source.
	 */
	stop() {
		if (this.#source) {
			this.#source.onended = null;
			this.#source.stop();
			this.#source.disconnect();
			this.#source = undefined;
		}
	}

	/**
	 * Stops sound.
	 */
	#handleSoundEnd() {
		this.stop();
	}
}