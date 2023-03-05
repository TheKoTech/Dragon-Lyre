import { EchoNode } from '../effects/echo-node';
import { DistortionNode } from '../effects/distortion-node';

export default class SoundPlayback {

	// ========================================
	// Starting Sound
	// ========================================


	/**
	 * Create a new sound and starts it.
	 * @param {SoundParameters} sound
	 * @returns {SoundParameters}
	 */
	static startSound(sound) {
		const newSound = this.#createNewSoundWithSourceAndGain(window.audioContext, sound);

		const offset = this.#calculateOffset(sound.startedAt, sound.stoppedAt);
		newSound.source.start(0, offset);
		newSound.isPlaying = true;
		newSound.startedAt = window.audioContext.currentTime - offset;
		newSound.stoppedAt = undefined;

		return newSound;
	}

	/**
	 * Clones the sound and creates the source, the gain and effects.
	 * @param {AudioContext} audioContext
	 * @param {SoundParameters} sound
	 */
	static #createNewSoundWithSourceAndGain(audioContext, sound) {
		const newSound = Object.assign({}, sound);

		const nodes = this.#createSourceAndEffectsAndGain(newSound.effectsList)
		this.#connectNodesToEachOther(nodes);
		this.#applyParametersToNewSound(newSound, nodes);

		return newSound;
	}

	/**
	 * Creates an effect with the given name.
	 * @param {string} name
	 * @param {Object} options
	 * @returns {AudioNode}
	 */
	static createEffect(name, options = {}) {
		return window.audioContext[`create${ name }`](options);
	}

	/**
	 *
	 * @param {EffectParameters[]} effectsList
	 * @returns {{sourceNode, effectsNodes, gainNode}}
	 */
	static #createSourceAndEffectsAndGain(effectsList) {
		const sourceNode = window.audioContext.createBufferSource();
		const effectsNodes = effectsList.map(effect => this.createEffect(effect.name));
		const gainNode = window.audioContext.createGain();
		return { sourceNode, effectsNodes, gainNode };
	}

	/**
	 * The source is connected to the first effect. The effects are connected sequentially. The last effect is
	 * connected to gain.
	 * @param {AudioBufferSourceNode} sourceNode
	 * @param {AudioNode[]} effectsNodes
	 * @param {GainNode} gainNode
	 */
	static #connectNodesToEachOther({ sourceNode, effectsNodes, gainNode }) {
		sourceNode.connect(effectsNodes[0] || gainNode);
		for (let i = 1; i < effectsNodes.length - 1; i++) {
			effectsNodes[i].connect(effectsNodes[i + 1]);
		}
		effectsNodes[effectsNodes.length - 1]?.connect(gainNode);
		gainNode.connect(window.audioContext.destination);
	}

	/**
	 * Writes all the necessary parameters to the sound.
	 * @param {SoundParameters} sound
	 * @param {AudioBufferSourceNode} sourceNode
	 * @param {AudioNode[]} effectsNodes
	 * @param {GainNode} gainNode
	 */
	static #applyParametersToNewSound(sound, { sourceNode, effectsNodes, gainNode }) {
		sound.source = sourceNode;
		sound.source.buffer = sound.buffer;
		sound.gain = gainNode;
		sound.gain.gain.value = sound.volume;
		sound.effectsList.forEach((effect, i) => {
			effect.node = effectsNodes[i];
		});
	}

	/**
	 * Calculates the offset from the beginning of the sound, given the start time, and the end time.
	 * @param {number} startedAt AudioContext time at which the source began playing.
	 * @param {number} stoppedAt AudioContext time at which the source stopped playing.
	 * @returns {number}
	 */
	static #calculateOffset(startedAt, stoppedAt) {
		let offset = 0;

		if (stoppedAt - startedAt >= 0) {
			offset = stoppedAt - startedAt;
		}

		return offset;
	}


	// ========================================
	// Stopping Sound
	// ========================================


	/**
	 * Clones the sound and then stop it if source exists.
	 * @param {SoundParameters} sound
	 * @returns {SoundParameters}
	 */
	static stopSound(sound) {
		const newSound = Object.assign({}, sound);

		if (sound.source) {
			newSound.source.onended = null;
			newSound.source.stop();
			newSound.source = undefined;

			newSound.isPlaying = false;
			newSound.stoppedAt = window.audioContext.currentTime;
		}

		return newSound;
	}
}