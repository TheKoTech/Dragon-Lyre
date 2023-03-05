import SoundAdding from './sound-adding';
import SoundPlayback from './sound-playback';

export default class SoundLoading {
	static setJsonToSoundList(soundsListState, jsonString) {
		const [soundsList, _] = soundsListState;

		let id = SoundAdding.getNewElementId(soundsList);
		const sounds = jsonString['sounds'].map(jsonSound => {
			return {
				id: id++,
				title: jsonSound.title,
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