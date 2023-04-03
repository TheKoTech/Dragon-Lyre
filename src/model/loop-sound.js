import NodeEffect from './node-effect';
import TimeoutTimer from './timeout-timer';

import { getNewId, soundDefaults } from '../components/editor/constants';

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

	/** The array of {@link NodeEffect}. Connected sequentially, the last is connected to the `gain`.
	 * @type {NodeEffect[]} */
	#effects = [];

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
	 * @param {number} id Sound ID. Must match the ID of the sound in {@link SoundCardParameters}.
	 * @param {string} fileName The full name of the sound file without the path.
	 * @param {Object} options
	 */
	constructor(id, fileName, options) {
		Object.defineProperty(this, 'id', { value: id });
		Object.defineProperty(this, 'fileName', { value: fileName });

		if (options) {
			this.#volume = options.volume ?? soundDefaults.VOLUME;
			this.#minInterval = options.minInterval ?? soundDefaults.MIN_INTERVAL;
			this.#maxInterval = options.maxInterval ?? soundDefaults.MAX_INTERVAL;
			this.#effects = options.effects ?? [];

			this.#onSoundStartPlayback = options.onSoundStartPlayback;
			this.#onSoundStartPending = options.onSoundStartPending;
		}

	}

	/**
	 * Creates a new object with a new ID, transfers parameters not related to playback state.
	 * @param {number} id New sound ID.
	 * @return {LoopSound}
	 */
	clone(id) {
		const soundEvents = {
			onSoundStartPlayback: this.#onSoundStartPlayback,
			onSoundStartPending: this.#onSoundStartPending
		};
		const newSound = new LoopSound(id, this.fileName, soundEvents);

		newSound.#volume = this.#volume;
		newSound.#minInterval = this.#minInterval;
		newSound.#maxInterval = this.#maxInterval;
		newSound.#effects = this.#effects.map((effect, i) => effect.clone(i));

		return newSound;
	}

	/**
	 * Asynchronously decode audio data contained in the sound file.
	 * @return {Promise<void>}
	 */
	async loadBuffer() {
		const bufferFile = await window['fileAPI'].readSound(this.fileName);

		if (bufferFile === null) return;
		const arrayBuffer = this.#base64DecToArr(bufferFile).buffer;
		this.#buffer = await window.audioContext.decodeAudioData(arrayBuffer);
	}

	#base64DecToArr(sBase64) {
		// Remove any non-base64 characters, such as trailing "=", whitespace, and more.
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
			nUint24 |= this.#b64ToUint6(sB64Enc.charCodeAt(nInIdx)) << (6 * (3 - nMod4));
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

	#b64ToUint6(nChr) {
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
		this.#effects.forEach(effect => effect.deleteEffectNode());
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
			this.#gain.connect(window.audioContext.destination);
		}
		if (this.#effects.length !== 0) {
			if (this.#effects.filter(effect => effect.node === undefined).length !== 0) {
				this.#effects.forEach(effect => {
					effect.createEffectNode();
				});

				for (let i = 0; i < this.#effects.length - 1; i++) {
					if (!this.#effects[i].isEnabled) continue;

					const remainingEffects = this.#effects.slice(i + 1);
					const nextEnabledEffect = remainingEffects.find(effect => effect.isEnabled);
					if (nextEnabledEffect) {
						this.#effects[i].node.connect(nextEnabledEffect.node);
					}
				}
				const lastEnabledEffect = this.#effects.slice().reverse().find(effect => effect.isEnabled);
				lastEnabledEffect.node.connect(this.#gain);
			}
		}

		this.#gain.gain.value = this.#volume;
		this.#source = window.audioContext.createBufferSource();
		this.#source.buffer = this.#buffer;
		this.#source.onended = () => {
			this.#handleSoundEnd();
		};
		const firstEnabledEffect = this.#effects.find(effect => effect.isEnabled);
		this.#source.connect(firstEnabledEffect?.node ?? this.#gain);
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


	/**
	 *
	 * @param {string} name The name of the effect that is used when creating and displaying it.
	 */
	addEffect(name) {
		const newId = getNewId(this.#effects);
		this.#effects.push(new NodeEffect(newId, name));

		if (this.#isPlaying || this.#isPending) {
			const newEffect = this.#effects[this.#effects.length - 1];
			const lastEffect = this.#effects[this.#effects.length - 2];
			newEffect.createEffectNode();

			if (lastEffect) {
				lastEffect.node.disconnect();
				lastEffect.node.connect(newEffect.node);
			} else {
				this.#source?.disconnect();
				this.#source?.connect(newEffect.node);
			}

			newEffect.node.connect(this.#gain);
		}
	}

	/**
	 *
	 * @param {number} id Effect ID.
	 */
	deleteEffect(id) {
		const effectIndex = this.#effects.findIndex(effect => effect.id === id);

		if (this.#isPlaying || this.#isPending) {
			this.#cutEffectFromEffectsList(id);
		}

		this.#effects.splice(effectIndex, 1);
	}

	/**
	 *
	 * @param {number} id Effect ID.
	 */
	toggleEffect(id) {
		const effect = this.#effects.find(effect => effect.id === id);

		if (this.#isPlaying || this.#isPending) {
			if (effect.isEnabled) {
				this.#cutEffectFromEffectsList(id);
			} else {
				this.#insertEffectInEffectsList(id);
			}
		}

		effect.isEnabled = !effect.isEnabled;
	}

	moveEffect(index, destinationIndex) {
		const effect = this.#effects.splice(index, 1)[0];
		this.#effects.splice(destinationIndex, 0, effect);
	}

	/**
	 *
	 * @param {number} id Effect ID.
	 */
	#cutEffectFromEffectsList(id) {
		const nearbyNodes = this.#getNearbyNodes(id);

		nearbyNodes.left?.disconnect();
		nearbyNodes.center.disconnect();
		nearbyNodes.left?.connect(nearbyNodes.right);
	}

	/**
	 *
	 * @param {number} id Effect ID.
	 */
	#insertEffectInEffectsList(id) {
		const nearbyNodes = this.#getNearbyNodes(id);

		nearbyNodes.left?.disconnect();
		nearbyNodes.left?.connect(nearbyNodes.center);
		nearbyNodes.center.connect(nearbyNodes.right);
	}

	/**
	 *
	 * @param {number} id Effect ID.
	 * @return {{left: (AudioNode|AudioBufferSourceNode|undefined), center: (AudioNode), right: (AudioNode|GainNode)}}
	 */
	#getNearbyNodes(id) {
		const effectIndex = this.#effects.findIndex(effect => effect.id === id);

		const leftNode = this.#effects[effectIndex - 1]?.node ?? this.#source;
		const effectNode = this.#effects[effectIndex].node;
		const rightNode = this.#effects[effectIndex + 1]?.node ?? this.#gain;

		return { left: leftNode, center: effectNode, right: rightNode };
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
			effects: this.#effects.map(effect => effect.getData())
		};
	}
}
