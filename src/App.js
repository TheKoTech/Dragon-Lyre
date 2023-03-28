import { useState, useEffect } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import './App.css';

import Editor from './components/editor/Editor';
import ModalWindow from './components/common/ModalWindow';
import SettingsWindow from './components/common/SettingsWindow';

import { SoundNodesList } from './components/editor/sound-nodes-list';
import { filesPaths } from './components/editor/constants';

function App() {

	// ========================================
	// State
	// ========================================

	/** @type [SoundNodesList, Dispatch<SetStateAction<SoundNodesList>>] */
	const soundsListState = useState(new SoundNodesList());
	const [soundsList,] = soundsListState;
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
	 * @param {string} fileName
	 */
	function handleSoundCreate(fileName) {
		soundsList.createSound(fileName);
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handleSoundStart(id) {
		soundsList.startSound(id);
	}

	/**
	 * @param id Sound ID.
	 */
	function handleSoundPause(id) {
		soundsList.pauseSound(id);
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handleSoundStop(id) {
		soundsList.stopSound(id);
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handleSoundDuplicate(id) {
		soundsList.duplicateSound(id);
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handleSoundDelete(id) {
		soundsList.deleteSound(id);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number} value New volume.
	 */
	function handleSoundGainChange(id, value) {
		soundsList.changeGain(id, value);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number[]} value New interval array.
	 */
	function handleSoundIntervalChange(id, value) {
		soundsList.changeInterval(id, value);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {string} effectName The name of the effect that is used when creating and displaying it.
	 */
	function handleEffectCreate(id, effectName) {
		soundsList.createEffectInSound(id, effectName);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number} effectId Effect ID.
	 */
	function handleEffectDelete(id, effectId) {
		soundsList.deleteEffectInSound(id, effectId);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number} effectId Effect ID.
	 */
	function handleEffectToggle(id, effectId) {
		soundsList.toggleEffectInSound(id, effectId);
	}

	/**
	 * @param name Scene name.
	 */
	function handleSceneSave(name) {
		const sceneJson = soundsList.getJsonFromSoundsList(name);
		// Add a checkmark animation in then block.
		window['fileAPI'].writeFile(filesPaths.SAVES_FOLDER, name + '.json', sceneJson).then();
	}

	/**
	 * Triggered when the SettingsWindow queues a settings save.
	 * @param {Object[]} newSettings New settings to save.
	 */
	function handleSettingsSave(newSettings) {
		window.settings = newSettings;
		setSettings(newSettings);

		const jsonString = JSON.stringify(newSettings);
		// Add a checkmark animation in then block.
		window['fileAPI'].writeFile(filesPaths.SETTINGS_FOLDER, 'settings.json', jsonString).then();
	}

	/**
	 * Called on reorder of the EffectsList
	 * @param {number} soundId the id of the sound to reorder the effects in
	 * @param {object} reorderIndices new effects to render
	 * @param {number} reorderIndices.source - the index of the item to move
	 * @param {number} reorderIndices.destination - the index of where the item should be put
	 */
	function handleReorder(id, reorderIndices) {
		if (reorderIndices.source === reorderIndices.destination) return
		console.log(`Sound #${ id } requested a reorder!`, reorderIndices)
	}


	// ========================================
	// Render
	// ========================================


	return (
		<DndProvider backend={ HTML5Backend }>
			<div className='App'>
				<Editor
					onCreateSound={ handleSoundCreate }
					onStartSound={ handleSoundStart }
					onPauseSound={ handleSoundPause }
					onStopSound={ handleSoundStop }
					onDuplicateSound={ handleSoundDuplicate }
					onDeleteSound={ handleSoundDelete }
					onChangeSoundGain={ handleSoundGainChange }
					onChangeSoundInterval={ handleSoundIntervalChange }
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
						onSaveQueued={ handleSettingsSave } />
				</ModalWindow>
				: null
			}
		</DndProvider>
	);
}

export default App;
