import { EchoNode } from '../effects/echo-node';
import { DistortionNode } from '../effects/distortion-node';

/**
 * @class
 * @public
 * @constructor
 */
export default class NodeEffect {

	/** Effect ID. Must match the ID of the effect in {@link CardEffectParameters}.
	 * @type {number} */
	id;

	/** The name of the effect that is used when creating and displaying it.
	 * @type {string} */
	name;

	/** If the effect is enabled, then it will be included in the chain of nodes.
	 * @type {boolean} */
	isEnabled = true;

	/** Effect parameters that the user can change. Used in the class constructor.
	 * @type {Object} */
	options = {};

	/** An {@link AudioNode} where the effect implementation is located.
	 * @type {AudioNode} */
	node;

	/**
	 * @param {number} id Effect ID. Must match the ID of the effect in {@link CardEffectParameters}.
	 * @param {string} name The name of the effect that is used when creating and displaying it.
	 */
	constructor(id, name) {
		this.id = id;
		this.name = name;
	}

	/**
	 * Creates a new object with a new ID, transfers all parameters except the `node`.
	 * @param {number} id New effect ID.
	 * @return {NodeEffect}
	 */
	clone(id) {
		const newEffect = new NodeEffect(id, this.name);

		newEffect.isEnabled = this.isEnabled;
		newEffect.options = this.options;

		return newEffect;
	}

	/**
	 * Creates an effect {@link AudioNode} with the given name.
	 * @param {string} name The name of the effect that is used when creating and displaying it.
	 * @param {Object} options Effect parameters.
	 * @returns {AudioNode}
	 */
	static createEffectNode(name, options = {}) {
		return window.audioContext[`create${ name }`](options);
	};
}


AudioContext.prototype.createEcho = function () {
	return EchoNodeFactory(this);
};

function EchoNodeFactory(audioContext) {
	const gainNode = audioContext.createGain();
	EchoNode.call(gainNode, audioContext);
	return gainNode;
}

AudioContext.prototype.createDistortion = function () {
	return DistortionNodeFactory(this);
};

function DistortionNodeFactory(audioContext) {
	let waveShaperNode = audioContext.createWaveShaper();
	DistortionNode.call(waveShaperNode, audioContext);
	return waveShaperNode;
}