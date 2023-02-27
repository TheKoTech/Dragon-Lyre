import { DEFAULT_ECHO_DELAY, DEFAULT_ECHO_FILTER_FREQUENCY, DEFAULT_ECHO_GAIN } from '../editor/constants';
import { EffectNode } from './effect-node';

export class EchoNode extends EffectNode {

	#name = "Echo";

	#delayNode;
	#gainNode;
	#filterNode;

	delayTime;
	gain;
	frequency;

	constructor(audioContext,
	            delayTime = DEFAULT_ECHO_DELAY,
	            gain = DEFAULT_ECHO_GAIN,
	            frequency = DEFAULT_ECHO_FILTER_FREQUENCY) {
		super();

		this.#delayNode = audioContext.createDelay();
		this.#gainNode = audioContext.createGain();
		this.#filterNode = audioContext.createBiquadFilter();

		this.#delayNode.delayTime.value = 0.1;
		this.#gainNode.gain.value = 0.25;
		this.#filterNode.type = 'highpass';
		this.#filterNode.frequency.value = 1100;

		this.delayTime = this.#delayNode.delayTime;
		this.gain = this.#gainNode.gain;
		this.frequency = this.#filterNode.frequency;

		this.#delayNode.connect(this.#gainNode);
		this.#gainNode.connect(this.#filterNode);
		this.#filterNode.connect(this.#delayNode);
	}

	/**
	 * Connect the echo node to the destination.
	 * @param {AudioNode} sourceNode AudioNode which connect to EchoNode.
	 * @param {AudioNode} destinationNode AudioNode to which to connect.
	 * @returns {AudioNode} Reference to the destination node.
	 */
	connectBetween(sourceNode, destinationNode) {
		sourceNode.connect(this.#delayNode);
		sourceNode.connect(destinationNode);
		this.#gainNode.connect(destinationNode);

		return destinationNode;
	}

	getSaveData() {
		return {
			name: this.#name,
			delayTime: this.delayTime.value,
			gain: this.gain.value,
			frequency: this.frequency.value
		}
	}
}