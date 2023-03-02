export class EffectNode {

	#name = 'Effect';

	/**
	 * Connect the source node to the destination.
	 * @param {AudioNode} sourceNode AudioNode which connect to DistortionNode.
	 * @param {AudioNode} destinationNode AudioNode to which to connect.
	 * @returns {AudioNode} Reference to the destination node.
	 */
	connectBetween(sourceNode, destinationNode) {
		sourceNode.connect(destinationNode);

		return destinationNode;
	}

	getSaveData() {
		return {
			name: this.#name,
			params: {}
		};
	}
}