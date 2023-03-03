import { effectDefaults } from '../editor/constants';

export function DistortionNode(audioContext, options) {
	options = options || {};

	this.name = 'Distortion';
	this.waveShaperNode = audioContext.createWaveShaper();

	this.setDistortionCurve(options.k || effectDefaults.DISTORTION_K);

	this.connect(this.waveShaperNode).connect(this);

	/**
	 * Formula `((3 + k) × x × 20 × (π ÷ 180)) / (π + k × | x |)` applies to the sound curve.
	 * @param {number} k
	 */
	this.setDistortionCurve = (k) => {
		const n_samples = 44100;
		const curve = new Float32Array(n_samples);
		const deg = Math.PI / 180;

		for (let i = 0; i < n_samples; i++) {
			const x = (i * 2) / n_samples - 1;
			curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
		}

		this.k = k;
		this.waveShaperNode.curve = curve;
	};

	this.getSaveData = () => {
		return {
			name: this.name,
			options: {
				k: this.k
			}
		};
	};
}

AudioContext.prototype.createDistortion = function () {
	return DistortionNodeFactory(this);
};

function DistortionNodeFactory(audioContext) {
	let gainNode = audioContext.createGain();
	DistortionNode.call(gainNode, audioContext);
	return gainNode;
}