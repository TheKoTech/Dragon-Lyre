import { EffectNode } from './effect-node';
import { effectDefaults } from '../editor/constants';

export class EchoNode extends EffectNode {

	#name = 'Echo';

	#delayNode;
	#gainNode;
	#filterNode;

	delayTime;
	gain;
	frequency;

	constructor(audioContext, ...params) {
		super();

		this.#delayNode = audioContext.createDelay();
		this.#gainNode = audioContext.createGain();
		this.#filterNode = audioContext.createBiquadFilter();

		const delayTime = params[0] ? params[0] : effectDefaults.ECHO_DELAY;
		const gain = params[1] ? params[1] : effectDefaults.ECHO_GAIN;
		const frequency = params[2] ? params[2] : effectDefaults.ECHO_FILTER_FREQUENCY;

		this.#delayNode.delayTime.value = delayTime;
		this.#gainNode.gain.value = gain;
		this.#filterNode.type = 'highpass';
		this.#filterNode.frequency.value = frequency;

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


		return destinationNode;
	}

	/**
	 * Connect the source node to the echo.
	 * @param {AudioNode} sourceNode AudioNode which connect to EchoNode.
	 */
	connectFrom(sourceNode) {
		sourceNode.connect(this.#delayNode);
		sourceNode.connect(destinationNode);
	}

	/**
	 * Connect the echo node to the destination.
	 * @param {AudioNode} destinationNode AudioNode to which to connect.
	 */
	connectTo(destinationNode) {
		this.#gainNode.connect(destinationNode);
	}

	getSaveData() {
		return {
			name: this.#name,
			params: {
				delayTime: this.delayTime.value,
				gain: this.gain.value,
				frequency: this.frequency.value
			}
		};
	}
}