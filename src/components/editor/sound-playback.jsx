import { EchoNode } from '../effects/echo-node';
import { DistortionNode } from '../effects/distortion-node';

export default class SoundPlayback {

	// ========================================
	// Starting Sound
	// ========================================


	/**
	 * Create a new sound and starts it.
	 * @param {AudioContext} audioContext
	 * @param {SoundParameters} sound
	 * @returns {SoundParameters}
	 */
	static startSound(audioContext, sound) {
		const newSound = this.#createNewSoundWithSourceAndGain(audioContext, sound);

		const offset = this.#calculateOffset(sound.startedAt, sound.stoppedAt);
		newSound.source.start(0, offset);
		newSound.isPlaying = true;
		newSound.startedAt = audioContext.currentTime - offset;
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

		const sourceNode = this.#createSource(audioContext, sound.buffer);
		const effectsNodes = this.#createEffects(audioContext, sound.effectsList);
		const gainNode = audioContext.createGain();

		this.#connectNodesToEachOther(sourceNode, effectsNodes, gainNode);
		gainNode.connect(audioContext.destination);

		newSound.source = sourceNode;
		newSound.gain = gainNode;
		newSound.gain.gain.value = sound.volume;
		newSound.effectsList.forEach((effect, i) => {
			effect.node = effectsNodes[i];
		});

		return newSound;
	}

	/**
	 * Creates audio source (thread) from a buffer.
	 * @param {AudioContext} audioContext
	 * @param {AudioBuffer} audioBuffer
	 * @returns {AudioBufferSourceNode}
	 */
	static #createSource(audioContext, audioBuffer) {
		const sourceNode = audioContext.createBufferSource();
		sourceNode.buffer = audioBuffer;

		return sourceNode;
	}

	/**
	 *
	 * @param {AudioContext} audioContext
	 * @param {EffectParameters[]} effectsList
	 * @returns {GainNode[]}
	 */
	static #createEffects(audioContext, effectsList) {
		return effectsList.map(effect => {
			switch (effect.name) {
				case 'Echo':
					return audioContext.createEcho();
				case 'Distortion':
					return audioContext.createDistortion();
			}
		});
	}

	/**
	 * The source is connected to the first effect. The effects are connected sequentially. The last effect is
	 * connected to gain.
	 * @param {AudioBufferSourceNode} sourceNode
	 * @param {GainNode[]} effectNodes
	 * @param {GainNode} gainNode
	 */
	static #connectNodesToEachOther(sourceNode, effectNodes, gainNode) {
		sourceNode.connect(effectNodes[0] || gainNode);
		for (let i = 1; i < effectNodes.length - 1; i++) {
			effectNodes[i].connect(effectNodes[i + 1]);
		}
		effectNodes[effectNodes.length - 1]?.connect(gainNode);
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
	 * @param {AudioContext} audioContext
	 * @param {SoundParameters} sound
	 * @returns {SoundParameters}
	 */
	static stopSound(audioContext, sound) {
		const newSound = Object.assign({}, sound);

		if (sound.source) {
			newSound.source.onended = null;
			newSound.source.stop();
			newSound.source = undefined;

			newSound.isPlaying = false;
			newSound.stoppedAt = audioContext.currentTime;
		}

		return newSound;
	}
}