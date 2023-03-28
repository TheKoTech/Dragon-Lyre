import SoundNodes from './sound-nodes';
import NodeEffect from './node-effect';
import TimeoutTimer from './timeout-timer';

import { getNewId } from './constants';
// eslint-disable-next-line no-unused-vars
import { EchoNode } from '../effects/echo-node';
// eslint-disable-next-line no-unused-vars
import { DistortionNode } from '../effects/distortion-node';

export class SoundNodesList {

	/** @type {SoundNodes[]} */
	soundsList = [];


	// ========================================
	// Logic: Sound Adding and Deleting
	// ========================================


	/**
	 * Creates a sound with all parameters and adds it to the {@link soundsList}.
	 * @param {string} fileName The full name of the sound file without the path.
	 */
	createSound(fileName) {
		const newSound = new SoundNodes(getNewId(this.soundsList), fileName);

		newSound.loadBuffer().then(() => {
			this.soundsList.push(newSound);
			if (window.settings.find(setting => setting.name === 'autoplaySoundWhenAdded').value) {
				this.startSound(newSound.id);
			}
		});
	}

	duplicateSound(id) {
		const sound = this.#getSoundById(id);
		const newSound = sound.clone(getNewId(this.soundsList));

		this.soundsList.push(newSound);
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
			sound.gain.gain.value = 0;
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

		if (0 <= value <= 1) {
			sound.volume = value;
			if (sound.gain) {
				sound.gain.gain.value = value;
			}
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
	 * @returns {SoundNodes}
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

		if (!sound.gain) {
			sound.gain = window.audioContext.createGain();
			sound.gain.connect(window.audioContext.destination);
		}
		if (sound.effectsList.length !== 0) {
			if (sound.effectsList.filter(effect => effect.node === undefined).length !== 0) {
				sound.effectsList.forEach(effect => {
					effect.node = this.#createEffectNode(effect.name, effect.options);
				});

				for (let i = 0; i < sound.effectsList.length - 1; i++) {
					if (!sound.effectsList[i].isEnabled) continue;

					const remainingEffects = sound.effectsList.slice(i + 1);
					const nextEnabledEffect = remainingEffects.find(effect => effect.isEnabled);
					if (nextEnabledEffect) {
						sound.effectsList[i].node.connect(nextEnabledEffect.node);
					}
				}
				const lastEnabledEffect = sound.effectsList.slice().reverse().find(effect => effect.isEnabled);
				lastEnabledEffect.node.connect(sound.gain);
			}
		}

		sound.gain.gain.value = sound.volume;
		sound.source = window.audioContext.createBufferSource();
		sound.source.buffer = sound.buffer;
		sound.source.onended = () => {
			this.#handleSoundEnd(id);
		};
		const firstEnabledEffect = sound.effectsList.find(effect => effect.isEnabled);
		sound.source.connect(firstEnabledEffect?.node ?? sound.gain);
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

		sound.effectsList.push(new NodeEffect(getNewId(sound.effectsList), effectName));

		if (sound.isPlaying || sound.isPending) {
			const newEffect = sound.effectsList[sound.effectsList.length - 1];
			const lastEffect = sound.effectsList[sound.effectsList.length - 2];
			newEffect.node = this.#createEffectNode(newEffect.name);

			if (lastEffect) {
				lastEffect.node.disconnect();
				lastEffect.node.connect(newEffect.node);
			} else {
				sound.source?.disconnect();
				sound.source?.connect(newEffect.node);
			}

			newEffect.node.connect(sound.gain);
		}
	}

	/**
	 *
	 * @param {number} id Sound ID.
	 * @param {number} effectId Effect ID.
	 */
	deleteEffectInSound(id, effectId) {
		const sound = this.#getSoundById(id);
		const effectIndex = sound.effectsList.findIndex(effect => effect.id === effectId);

		if (sound.isPlaying || sound.isPending) {
			this.#cutEffectFromEffectsList(id, effectId);
		}

		sound.effectsList.splice(effectIndex, 1);
	}

	/**
	 *
	 * @param {number} id Sound ID.
	 * @param {number} effectId Effect ID.
	 */
	toggleEffectInSound(id, effectId) {
		const sound = this.#getSoundById(id);
		const effect = sound.effectsList.find(effect => effect.id === effectId);

		if (sound.isPlaying || sound.isPending) {
			if (effect.isEnabled) {
				this.#cutEffectFromEffectsList(id, effectId);
			} else {
				this.#insertEffectInEffectsList(id, effectId);
			}
		}

		effect.isEnabled = !effect.isEnabled;
	}

	/**
	 *
	 * @param {number} id Sound ID.
	 * @param {number} effectId Effect ID.
	 */
	#cutEffectFromEffectsList(id, effectId) {
		const nearbyNodes = this.#getNearbyNodes(id, effectId);

		nearbyNodes.left?.disconnect();
		nearbyNodes.center.disconnect();
		nearbyNodes.left?.connect(nearbyNodes.right);
	}

	/**
	 *
	 * @param {number} id Sound ID.
	 * @param {number} effectId Effect ID.
	 */
	#insertEffectInEffectsList(id, effectId) {
		const nearbyNodes = this.#getNearbyNodes(id, effectId);

		nearbyNodes.left?.disconnect();
		nearbyNodes.left?.connect(nearbyNodes.center);
		nearbyNodes.center.connect(nearbyNodes.right);
	}

	/**
	 *
	 * @param {number} id Sound ID.
	 * @param {number} effectId Effect ID.
	 * @return {{left: (AudioNode|AudioBufferSourceNode|undefined), center: (AudioNode), right: (AudioNode|GainNode)}}
	 */
	#getNearbyNodes(id, effectId) {
		const sound = this.#getSoundById(id);
		const effectIndex = sound.effectsList.findIndex(effect => effect.id === effectId);

		const leftNode = sound.effectsList.slice(effectIndex - 1, effectIndex)[0]?.node ?? sound.source;
		const effectNode = sound.effectsList.slice(effectIndex, effectIndex + 1)[0].node;
		const rightNode = sound.effectsList.slice(effectIndex + 1, effectIndex + 2)[0]?.node ?? sound.gain;

		return { left: leftNode, center: effectNode, right: rightNode };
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