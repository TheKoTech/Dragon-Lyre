import { effectDefaults } from '../editor/constants';

export function EchoNode(audioContext, options) {
	options = options || {};

	this.name = 'Echo';
	this.delayNode = audioContext.createDelay();
	this.gainNode = audioContext.createGain();
	this.filterNode = audioContext.createBiquadFilter();

	this.delayNode.delayTime.value = options.delay || effectDefaults.ECHO_DELAY_TIME;
	this.gainNode.gain.value = options.gain || effectDefaults.ECHO_GAIN;
	this.filterNode.type = 'highpass';
	this.filterNode.frequency.value = options.frequency || effectDefaults.ECHO_FREQUENCY;

	this.connect(this.delayNode).connect(this.gainNode).connect(this.filterNode);
	this.filterNode.connect(this.delayNode);
	this.filterNode.connect(this);

	// this.connect(this.delayNode);
	// this.delayNode.connect(this.gainNode).connect(this.filterNode).connect(this.delayNode);
	// this.filterNode.connect(this);

	this.getSaveData = () => {
		return {
			name: this.name,
			options: {
				delayTime: this.delayNode.delayTime.value,
				gain: this.gainNode.gain.value,
				frequency: this.filterNode.frequency.value
			}
		};
	}
}

AudioContext.prototype.createEcho = function () {
	return EchoNodeFactory(this);
};

function EchoNodeFactory(audioContext) {
	let gainNode = audioContext.createGain();
	EchoNode.call(gainNode, audioContext);
	return gainNode;
}