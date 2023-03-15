import { filesPaths, soundDefaults } from './constants';

export default class SoundAdding {

	/**
	 * @param {[SoundParameters[], Dispatch<SetStateAction<SoundParameters[]>>]} soundsListState
	 * @param {string[]} fileNames
	 */
	static addFilesInSoundList(soundsListState, fileNames) {
		let newSounds = this.createDefaultSoundParameters(fileNames);
		this.addNewSoundsInSoundList(soundsListState, newSounds);
	}

	/**
	 * @param {[SoundParameters[], Dispatch<SetStateAction<SoundParameters[]>>]} soundsListState
	 * @param {SoundParameters[]} newSounds
	 */
	static addNewSoundsInSoundList(soundsListState, newSounds) {
		const [, setSoundsList] = soundsListState;

		const soundPromises = newSounds.map(async sound => {
			return {
				...sound,
				isPlaying: false,
				buffer: await this.#getAudioBufferFromFile(sound.fileName),
			};
		});

		Promise.all(soundPromises).then(sounds => {
			setSoundsList(prevList => {
				let startId = this.getNewElementId(prevList);
				sounds.forEach(sound => {
					sound.id = startId++;
				});
				return [
					...prevList,
					...sounds,
				];
			});
		});
	}

	/**
	 * Creates SoundParameters with default fields from file names.
	 * @param {string[]} fileNames
	 * @returns {SoundParameters[]}
	 */
	static createDefaultSoundParameters(fileNames) {
		return fileNames.map(fileName => ({
			name: fileName.substring(0, fileName.lastIndexOf('.')),
			fileName: fileName,
			volume: soundDefaults.SOUND_VOLUME,
			minInterval: soundDefaults.SOUND_MIN_INTERVAL,
			maxInterval: soundDefaults.SOUND_MAX_INTERVAL,
			effectsList: [],
		}));
	}

	/**
	 * Decodes audio data from the file and creates audio buffer.
	 * @param {string} fileName The file name must contain the file extension.
	 * @returns {Promise<AudioBuffer>}
	 */
	static async #getAudioBufferFromFile(fileName) {
		const response = await fetch(filesPaths.SOUNDS_FOLDER.substring(filesPaths.ROOT_FOLDER.length) + fileName);
		const arrayBuffer = await response.arrayBuffer();
		return await window.audioContext.decodeAudioData(arrayBuffer);
	}

	/**
	 * Returns an ID for a new element in the list.
	 * @returns {number} Integer number.
	 */
	static getNewElementId(list) {
		let id;
		if (list.length === 0)
			id = 0;
		else
			id = Math.max(...list.map(element => element.id)) + 1;
		return id;
	}
}
