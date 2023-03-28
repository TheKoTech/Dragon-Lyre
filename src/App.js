import { useState, useEffect } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import './App.css';

import Editor from './components/editor/Editor';
import ModalWindow from './components/common/ModalWindow';
import SettingsWindow from './components/common/SettingsWindow';

import { SoundControl } from './model/sound-control';
import { filesPaths } from './components/editor/constants';

function App() {

	// ========================================
	// State
	// ========================================

	const [sounds,] = useState(new SoundControl());
	const settingsState = useState([]);
	const [settings, setSettings] = settingsState;
	const [settingsShown, setSettingsShown] = useState(false);


	// ========================================
	// Hooks
	// ========================================


	useEffect(() => {
		window.audioContext = new AudioContext();
	}, []);

	useEffect(() => {
		const settingsJson = window['fileAPI'].readFile(filesPaths.SETTINGS_FOLDER + 'settings.json');

		settingsJson.then(resolve => {
			if (resolve === null) return;

			const settingsObject = JSON.parse(resolve);
			window.settings = settingsObject;
			setSettings(settingsObject);
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);


	// ========================================
	// Handlers
	// ========================================


	/**
	 * @param {Object[]} newSettings New settings to save.
	 */
	function handleSettingsSave(newSettings) {
		const newConfig = Object.fromEntries(newSettings.map(setting => [setting.name, setting.value]));
		window.settings = newConfig;
		setSettings(newSettings);

		const configJson = JSON.stringify(newConfig);
		// Add a checkmark animation in then block.
		window['fileAPI'].writeFile(filesPaths.SETTINGS_FOLDER, 'settings.json', configJson).then();
	}

	/**
	 * @param {string} fileName The full name of the sound file without the path.
	 * @param {function(number)} callback Function is called when `buffer` is ready. The duration of the sound (in
	 *     seconds) is passed as an argument.
	 */
	function handleSoundCreate(fileName, callback) {
		sounds.createSound(fileName, callback);
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handleSoundStart(id) {
		sounds.startSound(id);
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handleSoundPause(id) {
		sounds.pauseSound(id);
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handleSoundStop(id) {
		sounds.stopSound(id);
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handleSoundDuplicate(id) {
		sounds.duplicateSound(id);
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handleSoundDelete(id) {
		sounds.deleteSound(id);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number} value New volume.
	 */
	function handleSoundVolumeChange(id, value) {
		sounds.changeSoundVolume(id, value);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number[]} value New interval array.
	 */
	function handleSoundIntervalChange(id, value) {
		sounds.changeSoundInterval(id, value);
	}

	/**
	 * @param {string} fileName The full name of the sound file without the path.
	 */
	function handleOnetimeSoundStart(fileName) {
		sounds.startOnetimeSound(fileName);
	}

	/**
	 */
	function handleOnetimeSoundStop() {
		sounds.stopOnetimeSound();
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {string} effectName The name of the effect that is used when creating and displaying it.
	 */
	function handleEffectCreate(id, effectName) {
		sounds.createEffectInSound(id, effectName);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number} effectId Effect ID.
	 */
	function handleEffectDelete(id, effectId) {
		sounds.deleteEffectInSound(id, effectId);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number} effectId Effect ID.
	 */
	function handleEffectToggle(id, effectId) {
		sounds.toggleEffectInSound(id, effectId);
	}

	/**
	 * @param name Scene name.
	 */
	function handleSceneSave(name) {
		const sceneJson = sounds.getJsonFromSoundsList(name);
		// Add a checkmark animation in then block.
		window['fileAPI'].writeFile(filesPaths.SAVES_FOLDER, name + '.json', sceneJson).then();
	}

	/**
	 * Called on a reorder of the {@link CardEffectParameters[]}.
	 * @param {number} id Sound ID.
	 * @param {object} reorderIndices
	 * @param {number} reorderIndices.source The index of the item to move.
	 * @param {number} reorderIndices.destination The index of where the item should be put.
	 */
	function handleReorder(id, reorderIndices) {
		if (reorderIndices.source === reorderIndices.destination) return;
		console.log(`Sound #${ id } requested a reorder!`, reorderIndices);
	}


	// ========================================
	// Render
	// ========================================


	return (
		<DndProvider backend={ HTML5Backend }>
			<div className="App">
				<Editor
					onCreateSound={ handleSoundCreate }
					onStartSound={ handleSoundStart }
					onPauseSound={ handleSoundPause }
					onStopSound={ handleSoundStop }
					onDuplicateSound={ handleSoundDuplicate }
					onDeleteSound={ handleSoundDelete }
					onChangeSoundVolume={ handleSoundVolumeChange }
					onChangeSoundInterval={ handleSoundIntervalChange }
					onStartOnetimeSound = { handleOnetimeSoundStart }
					onStopOnetimeSound = { handleOnetimeSoundStop }
					onCreateEffect={ handleEffectCreate }
					onDeleteEffect={ handleEffectDelete }
					onToggleEffect={ handleEffectToggle }
					onReorderEffect={ handleReorder }
					onSceneSave={ handleSceneSave }

					onSettings={ () => setSettingsShown(true) }
				/>
			</div>

			{ settingsShown ?
				<ModalWindow
					onClose={ () => {
						setSettingsShown(false);
					} }
					width={ 700 }
					title={ `Settings` }>
					<SettingsWindow
						initialSettings={ settings }
						onSaveQueued={ handleSettingsSave }/>
				</ModalWindow>
				: null
			}
		</DndProvider>
	);
}

export default App;
