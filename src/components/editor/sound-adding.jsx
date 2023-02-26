import { DEFAULT_SOUND_MAX_INTERVAL, DEFAULT_SOUND_MIN_INTERVAL, DEFAULT_SOUND_VOLUME } from './constants';

export default class SoundAdding {

	/**
	 * @param {AudioContext} audioContext
	 * @param {[SoundParameters[], Dispatch<SetStateAction<SoundParameters[]>>]} soundsListState
	 * @param {string[]} fileNames
	 */
	static addFilesInSoundList(audioContext, soundsListState, fileNames) {
		const [soundsList] = soundsListState;

		let newSounds = this.createDefaultSoundParameters(fileNames);
		this.addNewSoundsInSoundList(audioContext, soundsListState, newSounds);
	}

	/**
	 * @param {AudioContext} audioContext
	 * @param {[SoundParameters[], Dispatch<SetStateAction<SoundParameters[]>>]} soundsListState
	 * @param {SoundParameters[]} newSounds
	 */
	static addNewSoundsInSoundList(audioContext, soundsListState, newSounds) {
		const [_, setSoundsList] = soundsListState;

		const soundPromises = newSounds.map(async sound => {
			return {
				...sound,
				isPlaying: false,
				buffer: await this.#getAudioBufferFromFile(audioContext, sound.fileName),
			};
		});

		Promise.all(soundPromises).then(sounds => {
			setSoundsList(prevList => {
				let stardId = this.getNewElementId(prevList);
				sounds.forEach(elem => {
					elem.id = stardId++;
				});
				return [
					...prevList,
					...sounds,
				]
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
			title: fileName.substring(0, fileName.lastIndexOf('.')),
			fileName: fileName,
			volume: DEFAULT_SOUND_VOLUME,
			minInterval: DEFAULT_SOUND_MIN_INTERVAL,
			maxInterval: DEFAULT_SOUND_MAX_INTERVAL,
			effectsList: [],
		}));
	}

	/**
	 * Decodes audio data from the file and creates audio buffer.
	 * @param {string} fileName The file name must contain the file extension.
	 * @param {AudioContext} audioContext
	 * @returns {Promise<AudioBuffer>}
	 */
	static async #getAudioBufferFromFile(audioContext, fileName) {
		const response = await fetch('sounds/' + fileName);
		const arrayBuffer = await response.arrayBuffer();
		return await audioContext.decodeAudioData(arrayBuffer);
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
