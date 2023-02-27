export default class EffectAdding {

	/**
	 *
	 * @param {SoundParameters} sound
	 * @param {EffectNode} effect
	 */
	static applyEffectToSound(sound, effect) {
		effect.connectBetween(sound.source, sound.gainNode);
	}
}