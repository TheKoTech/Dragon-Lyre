import EffectOfChain from './effect-of-chain';
import { getNewId } from '../components/editor/constants';

export default class EffectChain {

	/** Connected to the first effect or `destination` if effects are undefined.
	 * @type {AudioBufferSourceNode|undefined} */
	source;

	/** The array of {@link EffectOfChain}. Connected sequentially, the last is connected to the `destination`.
	 * @type {EffectOfChain[]} */
	#effects = [];

	/** The last node in the chain.
	 * @type {GainNode|undefined} */
	destination;

	/**
	 * Creates a new object, creates effects with the same names.
	 * @return {EffectChain}
	 */
	clone() {
		const newEffectChain = new EffectChain();

		newEffectChain.createEffects(this.#effects.map(effect => ({
			name: effect.name,
			isEnabled: effect.isEnabled,
			options: effect.options
		})));

		return newEffectChain;
	}

	/**
	 * Creates effects. If the sound is not stopped, it creates effect nodes and connects them in a chain.
	 * @param {EffectOfChain[]} parameters The parameters of the effects those are used when creating and displaying
	 *     it.
	 */
	createEffects(parameters) {
		let newId = getNewId(this.#effects);
		parameters.forEach(({ name, isEnabled, options }) => {
			this.#effects.push(new EffectOfChain(newId++, name, isEnabled, options));

			if (this.destination) {
				const newEffect = this.#effects[this.#effects.length - 1];
				const lastEffect = this.#effects[this.#effects.length - 2];
				newEffect.createNode();

				if (lastEffect) {
					lastEffect.node.disconnect(this.destination);
					lastEffect.node.connect(newEffect.node);
				} else {
					this.source.disconnect(this.destination);
					this.source.connect(newEffect.node);
				}

				newEffect.node.connect(this.destination);
			}
		});
	}

	/**
	 * Removes an effect from the chain.
	 * @param {number} id Effect ID.
	 */
	deleteEffect(id) {
		const effectIndex = this.#effects.findIndex(effect => effect.id === id);

		if (this.destination) {
			this.#cutNodeFromEffectNodes(id);
		}

		this.#effects.splice(effectIndex, 1);
	}

	/**
	 * Toggles the state of the effect, from on to off and vice versa.
	 * @param {number} id Effect ID.
	 */
	toggleEffect(id) {
		const effect = this.#effects.find(effect => effect.id === id);

		if (this.destination) {
			if (effect.isEnabled) {
				this.#cutNodeFromEffectNodes(id);
			} else {
				this.#insertNodeInEffectNodes(id);
			}
		}

		effect.isEnabled = !effect.isEnabled;
	}

	/**
	 * Moves the effect from one position to another.
	 * @param {number} index Moving effect index.
	 * @param {number} destinationIndex Index where the effect will be inserted.
	 */
	moveEffect(index, destinationIndex) {
		const effect = this.#effects.splice(index, 1)[0];
		this.#effects.splice(destinationIndex, 0, effect);
	}

	/**
	 * Cuts a node from the chain, reconnecting nearby nodes.
	 * @param {number} id Effect ID.
	 */
	#cutNodeFromEffectNodes(id) {
		const nearbyNodes = this.#getNearbyNodes(id);

		nearbyNodes.left?.disconnect(nearbyNodes.center);
		nearbyNodes.center.disconnect(nearbyNodes.right);
		nearbyNodes.left?.connect(nearbyNodes.right);
	}

	/**
	 * Inserts a node into the chain, reconnecting nearby nodes.
	 * @param {number} id Effect ID.
	 */
	#insertNodeInEffectNodes(id) {
		const nearbyNodes = this.#getNearbyNodes(id);

		nearbyNodes.left?.disconnect(nearbyNodes.right);
		nearbyNodes.left?.connect(nearbyNodes.center);
		nearbyNodes.center.connect(nearbyNodes.right);
	}

	/**
	 * Returns three nodes: left, given, right. Returns three nodes: left of given, given, right of given. If the left
	 * node is missing, then it is replaced by `source`. If the right node is missing, then it is replaced by
	 * `destination`.
	 * @param {number} id Effect ID.
	 * @return {{left: (AudioNode|AudioBufferSourceNode|undefined), center: (AudioNode), right: (AudioNode|GainNode)}}
	 */
	#getNearbyNodes(id) {
		const effectIndex = this.#effects.findIndex(effect => effect.id === id);

		const leftNode = this.#effects[effectIndex - 1]?.node ?? this.source;
		const effectNode = this.#effects[effectIndex].node;
		const rightNode = this.#effects[effectIndex + 1]?.node ?? this.destination;

		return { left: leftNode, center: effectNode, right: rightNode };
	}

	/**
	 * Removes nodes from each effect.
	 */
	clearEffectNodes() {
		this.#effects.forEach(effect => effect.deleteNode());
	}

	/**
	 * Creates effect nodes that have not yet been initialized. Adds created nodes to the chain.
	 */
	createMissingNodes() {
		if (this.#effects.length === 0) return;
		if (this.#effects.filter(effect => effect.node === undefined).length === 0) return;

		this.#effects.forEach(effect => {
			effect.createNode();
		});

		let i;
		for (i = 0; i < this.#effects.length; i++) {
			if (!this.#effects[i].isEnabled) continue;

			const nextEnabledEffectIndex = this.#effects.findIndex((effect, index) => index > i && effect.isEnabled);
			if (nextEnabledEffectIndex === -1) break;

			this.#effects[i].node.connect(this.#effects[nextEnabledEffectIndex].node);
		}
		this.#effects[i].node.connect(this.destination);
	}

	/**
	 * Returns the last enabled effect in the chain, or the {@link GainNode} if there are none.
	 * @return {AudioNode|GainNode}
	 */
	getFirstEnabledNodeOrGain() {
		return this.#effects.find(effect => effect.isEnabled)?.node ?? this.destination;
	}

	/**
	 * Returns all effects and effect parameters.
	 * @return {EffectOfChain[]} Effects (id, name, state, options).
	 */
	getData() {
		return this.#effects.map(effect => effect.getData());
	}
}