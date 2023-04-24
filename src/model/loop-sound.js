import EffectChain from './effect-chain';
import TimeoutTimer from './timeout-timer';

import { base64DecToArr, soundDefaults } from '../components/editor/constants';

/**
 * @class
 * @public
 * @constructor
 */
export default class LoopSound {

	/** Sound ID. Must match the ID of the sound in {@link SoundCardParameters}.
	 * @type {number} */
	id;

	/** The full name of the sound file without the path.
	 * @type {string} */
	fileName;

	/** Sound volume (in the range from 0 to 1).
	 * @type {number} */
	#volume = soundDefaults.VOLUME;

	/** A lower limit of interval range (in seconds).
	 * @type {number} */
	#minInterval = soundDefaults.MIN_INTERVAL;

	/** An upper limit of interval range (in seconds).
	 * @type {number} */
	#maxInterval = soundDefaults.MAX_INTERVAL;

	/** Indicates that the sound is in the playback stage.
	 * @type {boolean} */
	#isPlaying = false;

	/** Indicates that the sound is in the playback pending stage.
	 * @type {boolean} */
	#isPending = false;

	/** Indicates that the sound is paused stage (playback or playback pending).
	 * @type {boolean} */
	#isPaused = false;

	/** The time of the {@link AudioContext} at which the sound started playing.
	 * @type {number} */
	#startTime = 0;

	/** The time of the {@link AudioContext} at which the sound paused playing.
	 * @type {number} */
	#pauseTime = 0;

	/** A short audio asset residing in memory, created from an audio file using the {@link AudioContext}.
	 * @type {AudioBuffer|undefined} */
	#buffer;

	/** An audio source consisting of in-memory audio data, stored in an {@link AudioBuffer}. Connected to first effect
	 * or `gain` if effects are undefined.
	 * @type {AudioBufferSourceNode|undefined} */
	#source;

	/** The array of {@link EffectOfChain}. Connected sequentially, the last is connected to the `gain`.
	 * @type {EffectChain} */
	#effectChain = new EffectChain();

	/** An audio node that changes the volume. Connected to the {@link AudioContext}.
	 * @type {GainNode|undefined} */
	#gain;

	/** A timer, which executes a function or specified piece of code once the timer expires.
	 * @type {TimeoutTimer|undefined} */
	#timeout;

	/** Function is called when sound starts playing.
	 * @type {function(number, number)} */
	#onSoundStartPlayback;

	/** Function is called when sound starts pending.
	 * @type {function(number, number)} */
	#onSoundStartPending;

	/**
	 * @param {string} fileName The full name of the sound file without the path.
	 * @param {{onSoundStartPlayback: function, onSoundStartPending: function}} events Events that are raised when
	 *     certain asynchronous functions complete.
	 * @param {{id: number, volume: number, minInterval: number, maxInterval: number,
	 *     effects: EffectOfChain[]}} parameters Parameters used when initializing the sound.
	 */
	constructor(fileName, events, parameters) {
		Object.defineProperty(this, 'id', { value: parameters.id });
		Object.defineProperty(this, 'fileName', { value: fileName });

		this.#volume = parameters.volume;
		this.#minInterval = parameters.minInterval;
		this.#maxInterval = parameters.maxInterval;
		this.#effectChain.createEffects(parameters.effects);

		this.#onSoundStartPlayback = events.onSoundStartPlayback;
		this.#onSoundStartPending = events.onSoundStartPending;
	}

	/**
	 * Creates a new object with a new ID, transfers parameters not related to playback state.
	 * @param {number} id New sound ID.
	 * @return {LoopSound}
	 */
	clone(id) {
		const events = {
			onSoundStartPlayback: this.#onSoundStartPlayback,
			onSoundStartPending: this.#onSoundStartPending
		};
		const parameters = {
			id: id,
			volume: this.#volume,
			minInterval: this.#minInterval,
			maxInterval: this.#maxInterval,
			effects: this.#effectChain.clone().getData()
		};
		return new LoopSound(this.fileName, events, parameters);
	}

	/**
	 * Asynchronously decode audio data contained in the sound file.
	 * @return {Promise<number>}
	 */
	async loadBuffer() {
		const bufferFile = await window['fileAPI'].readFile('sounds', this.fileName);

		if (bufferFile === null) return Promise.reject('Sound file doesn\'t exist');
		const arrayBuffer = base64DecToArr(bufferFile).buffer;
		this.#buffer = await window.audioContext.decodeAudioData(arrayBuffer);
		return this.id;
	}


	// ========================================
	// Playback
	// ========================================


	/**
	 * Starts playback from the beginning if played for the first time.
	 *
	 * Continues playback if paused while playing.
	 *
	 * Starts playback from the beginning if finished playback pending.
	 *
	 * Continues pending playback if paused while pending playback.
	 */
	start() {
		if (this.#isPending && this.#isPaused) {
			this.#timeout.continue();
		} else {
			this.#createNewNodesAndConnectThem();
			const offset = Math.max(this.#pauseTime - this.#startTime, 0);
			this.#source.start(0, offset);
			this.#isPlaying = true;
			this.#isPending = false;
			this.#startTime = window.audioContext.currentTime - offset;
			this.#pauseTime = 0;
		}
		this.#isPaused = false;

		this.#onSoundStartPlayback(this.id, this.#buffer.duration);
	};

	/**
	 * Pause playback or pending playback.
	 */
	pause() {
		if (this.#isPlaying) {
			this.#source.onended = null;
			this.#gain.gain.value = 0;
			this.#source.stop();
			this.#pauseTime = window.audioContext.currentTime;
		} else if (this.#isPending) {
			this.#gain.gain.value = 0;
			this.#timeout.pause();
		}

		this.#source?.disconnect();
		this.#source = undefined;
		this.#isPaused = true;
	}

	/**
	 * Completely stops the sound. Removes all nodes and clears all parameters.
	 */
	stop() {
		if (this.#isPlaying && !this.#isPaused) {
			this.#source.onended = null;
			this.#gain.gain.value = 0;
			this.#source.stop();
			this.#isPlaying = false;
		}
		if (this.#isPending) {
			this.#timeout.stop();
			this.#timeout = undefined;
			this.#isPending = false;
			this.#isPaused = false;
		}

		this.#source?.disconnect();
		this.#source = undefined;
		this.#effectChain.clearEffectNodes();
		this.#gain?.disconnect();
		this.#gain = undefined;
		this.#startTime = 0;
		this.#pauseTime = 0;
	};

	/**
	 * Changes volume parameter of the {@link GainNode}.
	 * @param {number} value New volume value (in the range from 0 to 1).
	 */
	changeVolume(value) {
		if (0 <= value <= 1) {
			this.#volume = value;
			if (this.#gain) {
				this.#gain.gain.value = value;
			}
		}
	}

	/**
	 * Changes the minimum and maximum interval parameters of the sound.
	 * @param {number} minInterval New minimum interval value (in seconds).
	 * @param {number} maxInterval New maximum interval value (in seconds).
	 */
	changeInterval(minInterval, maxInterval) {
		this.#minInterval = minInterval;
		this.#maxInterval = maxInterval;
	}

	/**
	 * Creates `source`, `gain` and nodes of `effects`.
	 * Connects them to each other in this order: source -> effects -> gain -> destination.
	 * Assigns them to the sound parameters.
	 */
	#createNewNodesAndConnectThem() {
		if (!this.#gain) {
			this.#gain = window.audioContext.createGain();
			this.#effectChain.destination = this.#gain;
			this.#gain.connect(window.audioContext.destination);
		}

		this.#effectChain.createMissingNodes();

		this.#gain.gain.value = this.#volume;
		this.#source = window.audioContext.createBufferSource();
		this.#effectChain.source = this.#source;
		this.#source.buffer = this.#buffer;
		this.#source.onended = () => {
			this.#handleSoundEnd();
		};
		this.#source.connect(this.#effectChain.getFirstEnabledNodeOrGain());
	};

	/**
	 * Generates a random number in the given interval.
	 * Starts a timer with this number, when the time expires, starts a sound.
	 */
	#handleSoundEnd() {
		this.#isPlaying = false;
		this.#isPending = true;
		this.#startTime = 0;
		this.#pauseTime = 0;

		const randomInterval = Math.random() * (this.#maxInterval - this.#minInterval) + this.#minInterval;
		this.#timeout = new TimeoutTimer(() => {
			this.start(this.id);
			this.#timeout = undefined;
		}, randomInterval * 1000);
		this.#timeout.start();

		this.#onSoundStartPending(this.id, randomInterval);
	}


	// ========================================
	// Effects
	// ========================================


	addEffect(name) {
		this.#effectChain.createEffects([{ name: name }]);
	}

	deleteEffect(id) {
		this.#effectChain.deleteEffect(id);
	}

	toggleEffect(id) {
		this.#effectChain.toggleEffect(id);
	}

	moveEffect(index, destinationIndex) {
		this.#effectChain.moveEffect(index, destinationIndex);
	}


	// ========================================
	// Saving
	// ========================================


	/**
	 * Returns all sound parameters, effects and effect parameters.
	 * @return {Object} File name, volume, interval, effects (id, name, state, options).
	 */
	getData() {
		return {
			fileName: this.fileName,
			volume: this.#volume,
			minInterval: this.#minInterval,
			maxInterval: this.#maxInterval,
			effects: this.#effectChain.getData()
		};
	}
}
