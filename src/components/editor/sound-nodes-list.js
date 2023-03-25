import { filesPaths, soundDefaults } from './constants';
import TimeoutTimer from './timeout-timer';
import { EchoNode } from '../effects/echo-node';
import { DistortionNode } from '../effects/distortion-node';

export class SoundNodesList {

	// ========================================
	// Types
	// ========================================


	/**
	 * @typedef {Object} SoundNodesParameters
	 * @property {number} id Sound ID. Must match the ID of the sound in {@link SoundCardParameters}.
	 * @property {string} fileName The full name of the sound file without the path.
	 * @property {number} volume Sound volume (in the range from 0 to 1).
	 * @property {number} minInterval Lower limit of interval range (in seconds).
	 * @property {number} maxInterval Upper limit of interval range (in seconds).
	 * @property {boolean} isPlaying Indicates that the sound is in the playback stage.
	 * @property {boolean} isPending Indicates that the sound is in the playback pending stage.
	 * @property {boolean} isPaused Indicates that the sound is paused stage (playback or playback pending).
	 * @property {number} startTime The time of the {@link AudioContext} at which the sound started
	 *     playing.
	 * @property {number} pauseTime The time of the {@link AudioContext} at which the sound paused playing.
	 * @property {AudioBuffer | undefined} buffer A short audio asset residing in memory, created from an audio file
	 *     using the {@link AudioContext}.
	 * @property {AudioBufferSourceNode | undefined} source An audio source consisting of in-memory audio data, stored
	 *     in an {@link AudioBuffer}. Connected to first effect or `gain` if effects are undefined.
	 * @property {NodeEffectParameters[]} effectsList The array of {@link NodeEffectParameters}. Connected
	 *     sequentially, the last is connected to the `gain`.
	 * @property {GainNode | undefined} gain An audio node that changes the volume. Connected to the {@link
		*     AudioContext}.
	 * @property {TimeoutTimer | undefined} timeout A timer, which executes a function or specified piece of code once
	 *     the timer expires.
	 */

	/**
	 * @typedef {Object} NodeEffectParameters
	 * @property {number} id Effect ID. Must match the ID of the effect in {@link CardEffectParameters}.
	 * @property {string} name The name of the effect that is used when creating and displaying it.
	 * @property {boolean} isEnabled
	 * @property {Object} options
	 * @property {AudioNode | undefined} node An {@link AudioNode} where the effect implementation is located.
	 */

	/** @type {SoundNodesParameters[]} */
	soundsList = [];


	// ========================================
	// Logic: Sound Adding and Deleting
	// ========================================


	/**
	 * Creates a sound with all parameters and adds it to the {@link soundsList}.
	 * @param {string} fileName The full name of the sound file without the path.
	 */
	createSound(fileName) {
		this.#createSoundNodesParameters(fileName).then(newSound => this.soundsList.push(newSound));
	}

	/**
	 * Completely stops the sound, then removes it from the {@link soundsList}.
	 * @param {number} id Sound ID.
	 */
	deleteSound(id) {
		this.stopSound(id);
		const soundIndex = this.soundsList.findIndex(sound => sound.id === id);
		this.soundsList.splice(soundIndex, 1);
	}

	/**
	 * Creates a {@link SoundNodesParameters} object with all parameters that are filled with default values.
	 * @param {string} fileName The full name of the sound file without the path.
	 * @returns {Promise<SoundNodesParameters>}
	 */
	async #createSoundNodesParameters(fileName) {
		return {
			id: Math.max(...this.soundsList.map(sound => sound.id), -1) + 1,
			fileName: fileName,
			volume: soundDefaults.VOLUME,
			minInterval: soundDefaults.MIN_INTERVAL,
			maxInterval: soundDefaults.MAX_INTERVAL,
			isPlaying: false,
			isPending: false,
			isPause: false,
			startTime: 0,
			pauseTime: 0,
			buffer: await this.#getAudioBufferFromFile(fileName),
			source: undefined,
			effectsList: [],
			gain: undefined,
			timeout: undefined
		};
	};

	/**
	 * Asynchronously decode audio data contained in the sound file.
	 * @param {string} fileName The full name of the sound file without the path.
	 * @returns {Promise<AudioBuffer>}
	 */
	async #getAudioBufferFromFile(fileName) {
		const response = await fetch(filesPaths.SOUNDS_FOLDER.substring(filesPaths.ROOT_FOLDER.length) + fileName);
		const arrayBuffer = await response.arrayBuffer();
		return await window.audioContext.decodeAudioData(arrayBuffer);
	};


	// ========================================
	// Logic: Sound Playback
	// ========================================


	/**
	 * Starts playback from the beginning if played for the first time.
	 *
	 * Continues playback if paused while playing.
	 *
	 * Starts playback from the beginning if finished playback pending.
	 *
	 * Continues pending playback if paused while pending playback.
	 * @param {number} id Sound ID.
	 */
	startSound(id) {
		const sound = this.#getSoundById(id);

		if (sound.isPending && sound.isPaused) {
			sound.timeout.continue();
		} else {
			this.#createNewNodesAndConnectThem(id);
			const offset = Math.max(sound.pauseTime - sound.startTime, 0);
			sound.source.start(0, offset);
			sound.isPlaying = true;
			sound.isPending = false;
			sound.startTime = window.audioContext.currentTime - offset;
			sound.pauseTime = 0;
		}

		sound.isPaused = false;
	};

	/**
	 * Pause playback or pending playback.
	 * @param {number} id Sound ID.
	 */
	pauseSound(id) {
		const sound = this.#getSoundById(id);

		if (sound.isPlaying) {
			sound.source.onended = null;
			sound.gain.gain.value = 0;
			sound.source.stop();
			sound.pauseTime = window.audioContext.currentTime;
		} else if (sound.isPending) {
			sound.timeout.pause();
		}

		sound.source?.disconnect();
		sound.source = undefined;
		sound.isPaused = true;
	}

	/**
	 * Completely stops the sound. Removes all nodes and clears all parameters.
	 * @param {number} id Sound ID.
	 */
	stopSound(id) {
		const sound = this.#getSoundById(id);

		if (sound.isPlaying && !sound.isPaused) {
			sound.source.onended = null;
			sound.gain.gain.value = 0;
			sound.source.stop();
			sound.isPlaying = false;
		}
		if (sound.isPending) {
			sound.timeout.stop();
			sound.timeout = undefined;
			sound.isPending = false;
			sound.isPaused = false;
		}

		sound.source?.disconnect();
		sound.source = undefined;
		sound.effectsList.forEach(effect => {
			effect.node?.disconnect();
			effect.node = undefined;
		});
		sound.gain?.disconnect();
		sound.gain = undefined;
		sound.startTime = 0;
		sound.pauseTime = 0;
	};

	/**
	 * Changes volume parameter of the {@link GainNode}.
	 * @param {number} id Sound ID.
	 * @param {number} value New volume value (in the range from 0 to 1).
	 */
	changeGain(id, value) {
		const sound = this.#getSoundById(id);

		if (sound.gain && 0 <= value <= 1) {
			sound.gain.gain.value = value;
		}
	}

	/**
	 * Changes the minimum and maximum interval parameters of the sound.
	 * @param {number} id Sound ID.
	 * @param {number[]} value New minimum and maximum interval values (in seconds).
	 */
	changeInterval(id, value) {
		const sound = this.#getSoundById(id);

		sound.minInterval = value[0];
		sound.maxInterval = value[1];
	}

	/**
	 * Finds a sound by ID in the {@link soundsList}.
	 * @param {number} id Sound ID.
	 * @returns {SoundNodesParameters}
	 */
	#getSoundById(id) {
		return this.soundsList.find(sound => sound.id === id);
	}

	/**
	 * Creates `source`, `gain` and nodes of `effectsList`.
	 * Connects them to each other in this order: source -> effects -> gain -> destination.
	 * Assigns them to the sound parameters.
	 * @param id Sound ID.
	 */
	#createNewNodesAndConnectThem(id) {
		const sound = this.#getSoundById(id);

		const sourceNode = window.audioContext.createBufferSource();
		const effectsNodes = sound.effectsList.filter(effect => effect.node === undefined).length === 0
			? sound.effectsList.map(effect => effect.node)
			: sound.effectsList.map(effect => this.#createEffectNode(effect.name));
		const gainNode = sound.gain || window.audioContext.createGain();

		sourceNode.connect(effectsNodes[0] || gainNode);
		for (let i = 0; i < effectsNodes.length - 1; i++) {
			effectsNodes[i].connect(effectsNodes[i + 1]);
		}
		effectsNodes[effectsNodes.length - 1]?.connect(gainNode);
		gainNode.connect(window.audioContext.destination);

		sound.source = sourceNode;
		sound.source.buffer = sound.buffer;
		sound.source.onended = () => {
			this.#handleSoundEnd(id);
		};
		sound.effectsList.forEach((effect, i) => {
			effect.node = effectsNodes[i];
		});
		sound.gain = gainNode;
		sound.gain.gain.value = sound.volume;
	};

	/**
	 * Generates a random number in the given interval.
	 * Starts a timer with this number, when the time expires, starts a sound.
	 * @param {number} id Sound ID.
	 */
	#handleSoundEnd(id) {
		const sound = this.#getSoundById(id);

		sound.isPlaying = false;
		sound.isPending = true;
		sound.startTime = 0;
		sound.pauseTime = 0;

		const randomInterval = Math.random() * (sound.maxInterval - sound.minInterval) + sound.minInterval;
		sound.timeout = new TimeoutTimer(() => {
			this.startSound(sound.id);
			sound.timeout = undefined;
		}, randomInterval * 1000);
		sound.timeout.start();
	}


	// ========================================
	// Logic: Effects
	// ========================================

	/**
	 * Creates an effect {@link AudioNode} with the given name.
	 * @param {string} name The name of the effect that is used when creating and displaying it.
	 * @param {Object} options Effect parameters.
	 * @returns {AudioNode}
	 */
	#createEffectNode(name, options = {}) {
		return window.audioContext[`create${ name }`](options);
	};

	/**
	 *
	 * @param {number} id Sound ID.
	 * @param {string} effectName The name of the effect that is used when creating and displaying it.
	 */
	createEffectInSound(id, effectName) {
		const sound = this.#getSoundById(id);

		sound.effectsList.push({
			id: Math.max(...sound.effectsList.map(effect => effect.id), -1) + 1,
			name: effectName,
			isEnabled: true,
			options: {},
			node: undefined
		});

		if (!sound.isPaused && sound.isPlaying || sound.isPending) {
			const newEffect = sound.effectsList[sound.effectsList.length - 1];
			const lastEffect = sound.effectsList[sound.effectsList.length - 2];
			newEffect.node = this.#createEffectNode(newEffect.name);

			if (lastEffect) {
				lastEffect.node.disconnect(sound.gain);
				lastEffect.node.connect(newEffect.node);
			} else {
				sound.source.disconnect(sound.gain);
				sound.source.connect(newEffect.node);
			}

			newEffect.node.connect(sound.gain);
		}
	}

	/**
	 *
	 * @param id Sound ID.
	 * @param effectId Effect ID.
	 */
	deleteEffectInSound(id, effectId) {
		const sound = this.#getSoundById(id);
		const effectIndex = sound.effectsList.findIndex(effect => effect.id === effectId);

		if (sound.isPlaying || sound.isPending) {
			const leftNode = sound.effectsList.slice(effectIndex - 1, effectIndex)[0]?.node || sound.source;
			const effect = sound.effectsList.slice(effectIndex, effectIndex + 1)[0];
			const rightNode = sound.effectsList.slice(effectIndex + 1, effectIndex + 2)[0]?.node || sound.gain;

			effect.node.disconnect();
			leftNode.disconnect(effect.node);
			leftNode.connect(rightNode);
		}

		sound.effectsList.splice(effectIndex, 1);
	}

	toggleEffectInSound(id, effectId) {
	}


	// ========================================
	// Logic: Sound Saving and Loading
	// ========================================


	/**
	 * Converts scene data to json string.
	 * @param {string} sceneName
	 * @returns {string}
	 */
	getJsonFromSoundsList(sceneName) {
		return JSON.stringify({
			sceneName: sceneName,
			sounds: this.soundsList.map(sound =>
				({
					fileName: sound.fileName,
					volume: sound.volume,
					minInterval: sound.minInterval,
					maxInterval: sound.maxInterval,
					effectsList: sound.effectsList.map(effect => ({
						id: effect.id,
						name: effect.name
					}))
				})
			)
		});
	};
}