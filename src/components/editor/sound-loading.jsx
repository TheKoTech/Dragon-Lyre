import SoundAdding from './sound-adding';
import SoundPlayback from './sound-playback';

export default class SoundLoading {
	/**
	 * Gets sounds parameters from the save and adds it to SoundList.
	 * @param {[SoundParameters[], Dispatch<SetStateAction<SoundParameters[]>>]} soundsListState
	 * @param {Object} saveObject
	 */
	static setJsonToSoundList(soundsListState, saveObject) {
		let id = SoundAdding.getNewElementId(soundsListState[0]);
		const sounds = saveObject['sounds'].map(sound => {
			return {
				id: id++,
				title: sound.name,
				fileName: sound.fileName,
				volume: sound.volume,
				minInterval: sound.minInterval,
				maxInterval: sound.maxInterval,
				effectsList: sound.effectsList.map((jsonEffect, i) => {
					return {
						id: i,
						name: jsonEffect.name,
						node: jsonEffect.options && SoundPlayback.createEffect(jsonEffect.name, jsonEffect.options)
					};
				})
			};
		});

		SoundAdding.addNewSoundsInSoundList(soundsListState, sounds);
	}
}