export default class SoundSaving {
	static getJsonFromSoundList(soundsList, sceneTitle) {
		return JSON.stringify({
			title: sceneTitle,
			sounds: soundsList.map(sound => {
				return {
					title: sound.title,
					fileName: sound.fileName,
					volume: sound.volume,
					minInterval: sound.minInterval,
					maxInterval: sound.maxInterval,
					effectsList: sound.effectsList.map(effect => effect.node.getSaveData())
				};
			})
		});
	}
}