import { effectDefaults } from '../../components/editor/constants';

export function TremoloNode(audioContext, options) {
	options = options ?? {};

	this.name = 'Tremolo';
	this.oscillatorNode = audioContext.createOscillator();

	this.gain.value = options.gain ?? effectDefaults.TREMOLO_INTENSITY;
	this.oscillatorNode.type = 'sine';
	this.oscillatorNode.frequency.value = options.frequency ?? effectDefaults.TREMOLO_FREQUENCY;

	this.oscillatorNode.connect(this.gain);

	this.oscillatorNode.start();
}