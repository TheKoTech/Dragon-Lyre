import SoundAdding from './sound-adding';
import SoundPlayback from './sound-playback';

export default class SoundLoading {
	/**
	 *
	 * @param {[SoundParameters[], Dispatch<SetStateAction<SoundParameters[]>>]} soundsListState
	 * @param {string} jsonString
	 */
	static setJsonToSoundList(soundsListState, jsonString) {
		let id = SoundAdding.getNewElementId(soundsListState[0]);
		const sounds = jsonString['sounds'].map(jsonSound => {
			return {
				id: id++,
				title: jsonSound.name,
				fileName: jsonSound.fileName,
				volume: jsonSound.volume,
				minInterval: jsonSound.minInterval,
				maxInterval: jsonSound.maxInterval,
				effectsList: jsonSound.effectsList.map((jsonEffect, i) => {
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