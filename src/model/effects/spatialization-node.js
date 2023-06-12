import { effectDefaults } from '../../components/editor/constants';

export function SpatializationNode(audioContext, options) {
	options = options ?? {};

	this.name = 'Spatialization';
	this.lowFilterNode = audioContext.createBiquadFilter();
	this.highFilterNode = audioContext.createBiquadFilter();

	this.distanceModel = 'exponential';
	this.refDistance = 1;
	this.positionZ.value = options.frequency ?? effectDefaults.SPATIAL_DISTANCE;
	this.lowFilterNode.type = 'highpass';
	this.highFilterNode.type = 'lowpass';
	this.lowFilterNode.frequency.value = 100;
	this.highFilterNode.frequency.value = 1000;
	this.lowFilterNode.Q.value = 6;
	this.highFilterNode.Q.value = 6;

	this.connect(this.lowFilterNode).connect(this.highFilterNode);
}