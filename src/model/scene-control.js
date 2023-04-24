import LoopSound from './loop-sound';
import OnetimeSound from './onetime-sound';

import { getNewId, getSetting } from '../components/editor/constants';

export class SceneControl {

	#sceneName = '';
	/** @type {LoopSound[]} */
	#loopSounds = [];
	/** @type {OnetimeSound} */
	#onetimeSound = undefined;


	clearScene() {
		this.#loopSounds.forEach(sound => sound.stop());
		this.#loopSounds.splice(0, this.#loopSounds.length);
		this.#sceneName = '';
	}

	changeSceneName(name) {
		this.#sceneName = name;
	}

	saveScene() {
		if (!getSetting('autosaveSceneWhenChanged')) return;
		if (this.#sceneName === '') return;
		if (this.#loopSounds.length === 0) return;

		const sceneJson = this.#getJsonFromSounds(this.#sceneName);
		// Add a checkmark animation in then block.
		window['fileAPI'].writeFile('scenes', this.#sceneName + '.json', sceneJson).then();
	}

	// ========================================
	// Sound Adding and Deleting
	// ========================================


	/**
	 * Creates a sound with all parameters and adds it to the `loopSounds`.
	 * @param {string[]} fileNames The full names of the sound files without the path.
	 * @param {{onBufferLoad: function, onSoundStartPlayback: function, onSoundStartPending: function}} events
	 * @param {SoundCardParameters[]} parameters
	 */
	createSounds(fileNames, events, parameters) {
		const newSounds = fileNames.map((fileName, i) => (
			new LoopSound(fileName, events, parameters[i])
		));
		this.#loopSounds.push(...newSounds);

		const soundPromises = newSounds.map(async sound => sound.loadBuffer());
		soundPromises.forEach(promise => promise.then(id => {
			events.onBufferLoad(id);

			if (!getSetting('autoplaySoundWhenAdded')) return;
			const sound = this.#getSoundById(id);
			sound.start();
		}));
	}

	/**
	 * Calls the method `clone` on the sound and gives it a new ID.
	 * @param {number} id Sound ID.
	 */
	duplicateSound(id) {
		const sound = this.#getSoundById(id);
		const newId = getNewId(this.#loopSounds);
		const newSound = sound.clone(newId);

		this.#loopSounds.push(newSound);
	}

	/**
	 * Completely stops the sound, then removes it from the `loopSounds`.
	 * @param {number} id Sound ID.
	 */
	deleteSound(id) {
		this.stopSound(id);
		const soundIndex = this.#loopSounds.findIndex(sound => sound.id === id);
		this.#loopSounds.splice(soundIndex, 1);
	}


	// ========================================
	// Sound Playback
	// ========================================


	/**
	 * @param {number} id Sound ID.
	 */
	startSound(id) {
		const sound = this.#getSoundById(id);
		sound.start();
	};

	/**
	 * @param {number} id Sound ID.
	 */
	pauseSound(id) {
		const sound = this.#getSoundById(id);
		sound.pause();
	}

	/**
	 * @param {number} id Sound ID.
	 */
	stopSound(id) {
		const sound = this.#getSoundById(id);
		sound.stop();
	};

	/**
	 * @param {number} id Sound ID.
	 * @param {number} value New volume value (in the range from 0 to 1).
	 */
	changeSoundVolume(id, value) {
		const sound = this.#getSoundById(id);
		sound.changeVolume(value);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number} minInterval New minimum interval value (in seconds).
	 * @param {number} maxInterval New maximum interval value (in seconds).
	 */
	changeSoundInterval(id, minInterval, maxInterval) {
		const sound = this.#getSoundById(id);
		sound.changeInterval(minInterval, maxInterval);
	}

	/**
	 * @param {string} fileName The full name of the sound files without the path.
	 */
	startOnetimeSound(fileName) {
		const onetimeSound = new OnetimeSound(fileName);

		this.stopOnetimeSound();
		onetimeSound.loadBuffer().then(() => {
			this.#onetimeSound = onetimeSound;
			onetimeSound.start();
		});
	}

	stopOnetimeSound() {
		this.#onetimeSound?.stop();
	}

	/**
	 * @param {number} id Sound ID.
	 * @returns {LoopSound}
	 */
	#getSoundById(id) {
		return this.#loopSounds.find(sound => sound.id === id);
	}


	// ========================================
	// Effects
	// ========================================

	/**
	 * @param {number} id Sound ID.
	 * @param {string} effectName The name of the effect that is used when creating and displaying it.
	 */
	createEffectInSound(id, effectName) {
		const sound = this.#getSoundById(id);
		sound.addEffect(effectName);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number} effectId Effect ID.
	 */
	deleteEffectInSound(id, effectId) {
		const sound = this.#getSoundById(id);
		sound.deleteEffect(effectId);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number} effectId Effect ID.
	 */
	toggleEffectInSound(id, effectId) {
		const sound = this.#getSoundById(id);
		sound.toggleEffect(effectId);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number} effectIndex Moving effect index.
	 * @param {number} destinationIndex Index where the effect will be inserted.
	 */
	moveEffectInSound(id, effectIndex, destinationIndex) {
		const sound = this.#getSoundById(id);
		sound.moveEffect(effectIndex, destinationIndex);
	}


	// ========================================
	// Sound Saving and Loading
	// ========================================


	/**
	 * Converts scene data to json string.
	 * @param {string} sceneName
	 * @returns {string}
	 */
	#getJsonFromSounds(sceneName) {
		return JSON.stringify({
			sceneName: sceneName,
			sounds: this.#loopSounds.map(sound => sound.getData())
		});
	};
}