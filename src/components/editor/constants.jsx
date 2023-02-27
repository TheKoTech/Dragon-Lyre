const { DistortionNode } = require('../effects/distortion-node');
const { EchoNode } = require('../effects/echo-node');

module.exports = Object.freeze({
	DEFAULT_SOUND_VOLUME: 1,
	DEFAULT_SOUND_MIN_INTERVAL: 0,
	DEFAULT_SOUND_MAX_INTERVAL: 5,

	DEFAULT_ECHO_DELAY: 0.1,
	DEFAULT_ECHO_GAIN: 0.25,
	DEFAULT_ECHO_FILTER_FREQUENCY: 1100,

	DEFAULT_DISTORTION_K: 50,

	// Drag&Drop types
	DD_TYPES: {
		SIDEBAR_SOUND: 'sidebar_sound',
		EDITOR_SOUND: 'editor_sound',
	},

	LIST_OF_ALL_EFFECTS: {
		'Echo': EchoNode,
		'Distortion': DistortionNode,
	}
})