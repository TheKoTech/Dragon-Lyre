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
	 * @param options
	 */
	createSounds(fileNames, options) {
		const isAutoplay = getSetting('autoplaySoundWhenAdded');

		let newId = getNewId(this.#loopSounds);
		const newSounds = fileNames.map((fileName, i) => (new LoopSound(newId++, fileName, options[i])));
		const soundPromises = newSounds.map(async sound => sound.loadBuffer());

		Promise.all(soundPromises).then(() => newSounds.forEach(newSound => {
			this.#loopSounds.push(newSound);
			if (isAutoplay) {
				newSound.start();
			}
		}));
	}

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
	 * @param {string} fileName
	 */
	startOnetimeSound(fileName) {
		const onetimeSound = new OnetimeSound(fileName);

		this.stopOnetimeSound();
		onetimeSound.loadBuffer().then(() => {
			this.#onetimeSound = onetimeSound;
			onetimeSound.start();
		});
	}

	/**
	 */
	stopOnetimeSound() {
		this.#onetimeSound?.stop();
	}

	/**
	 * Finds a sound by ID in the `loopSounds`.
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