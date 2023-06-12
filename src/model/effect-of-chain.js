import { EchoNode } from './effects/echo-node';
import { DistortionNode } from './effects/distortion-node';
import { TremoloNode } from './effects/tremolo-node';
import { SpatializationNode } from './effects/spatialization-node';
import { ReverberationNode } from './effects/reverberation';

/** @class
 * @public
 * @constructor */
export default class EffectOfChain {
	/** Effect ID. Must match the ID of the effect in {@link CardEffectParameters}.
	 * @type {number} */
	id;

	/** The name of the effect that is used when creating and displaying it.
	 * @type {string} */
	name;

	/** If the effect is enabled, then it will be included in the chain of nodes.
	 * @type {boolean} */
	isEnabled;

	/** Effect parameters that the user can change. Used in the class constructor.
	 * @type {Object} */
	options;

	/** An {@link AudioNode} where the effect implementation is located.
	 * @type {AudioNode|undefined} */
	node;

	/** @param {number} id Effect ID.
	 * Must match the ID of the effect in {@link CardEffectParameters}.
	 * @param {string} name The name of the effect that is used when creating and displaying it.
	 * @param {boolean} [isEnabled] If the effect is enabled, then it will be included in the chain of nodes.
	 * @param {Object} [options] Effect parameters that the user can change. */
	constructor(id, name, isEnabled, options) {
		Object.defineProperty(this, 'id', { value: id });
		Object.defineProperty(this, 'name', { value: name });
		this.isEnabled = isEnabled ?? true;
		this.options = options ?? {};
	}

	/** Creates a new object with a new ID, transfers all parameters except the `node`.
	 * @param {number} id New effect ID.
	 * @return {EffectOfChain} */
	clone(id) {
		return new EffectOfChain(id, this.name, this.isEnabled, this.options);
	}

	/** Creates an effect {@link AudioNode} with the given name.
	 * @returns {AudioNode} */
	createNode() {
		const node = window.audioContext[`create${this.name}`](this.options);
		Object.defineProperty(this, 'node', { value: node, configurable: true });
	}

	/** Delete the effect {@link AudioNode}. */
	deleteNode() {
		if (this.node) {
			this.node.disconnect();
			Object.defineProperty(this, 'node', { value: undefined, configurable: true });
		}
	}

	/** Returns all effect parameters.
	 * @return {Object} ID, name, state, options. */
	getData() {
		return {
			id: this.id,
			name: this.name,
			isEnabled: this.isEnabled,
			options: this.options
		};
	}
}

AudioContext.prototype['createEcho'] = function () {
	return EchoNodeFactory(this);
};

function EchoNodeFactory(audioContext) {
	const gainNode = audioContext.createGain();
	EchoNode.call(gainNode, audioContext);
	return gainNode;
}

AudioContext.prototype['createDistortion'] = function () {
	return DistortionNodeFactory(this);
};

function DistortionNodeFactory(audioContext) {
	let waveShaperNode = audioContext.createWaveShaper();
	DistortionNode.call(waveShaperNode, audioContext);
	return waveShaperNode;
}

AudioContext.prototype['createTremolo'] = function () {
	return TremoloNodeFactory(this);
};

function TremoloNodeFactory(audioContext) {
	let gainNode = audioContext.createGain();
	TremoloNode.call(gainNode, audioContext);
	return gainNode;
}

AudioContext.prototype['createSpatialization'] = function () {
	return SpatializationNodeFactory(this);
};

function SpatializationNodeFactory(audioContext) {
	let pannerNode = audioContext.createPanner();
	SpatializationNode.call(pannerNode, audioContext);
	return pannerNode;
}

AudioContext.prototype['createReverberation'] = function () {
	return ReverberationNodeFactory(this);
};

function ReverberationNodeFactory(audioContext) {
	let convolverNode = audioContext.createConvolver();
	ReverberationNode.call(convolverNode, audioContext);
	return convolverNode;
}