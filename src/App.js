import { useEffect, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import './App.css';

import Editor from './components/editor/Editor';
import ModalWindow from './components/common/ModalWindow';
import SettingsWindow from './components/common/SettingsWindow';

import { SoundControl } from './model/sound-control';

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

		return () => window.audioContext.close().then();
	}, []);

	useEffect(() => {
		const settingsJson = window['fileAPI'].readSettingsFile();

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
		window['fileAPI'].writeSettingsFile(configJson).then();
	}

	function handleSettingsShow() {
		setSettingsShown(true);
	}

	function handleNewSceneCreate() {
		sounds.clearScene();
	}

	function handleSceneNameChange(name) {
		sounds.changeSceneName(name);
	}

	function handleSceneSave(name) {
		const sceneJson = sounds.getJsonFromSounds(name);
		// Add a checkmark animation in then block.
		window['fileAPI'].writeFile('scenes', name + '.json', sceneJson).then();
	}

	/**
	 * @param {string[]} fileNames The array of full names of the sound files without the path.
	 * @param {Object} options
	 */
	function handleSoundsCreate(fileNames, options) {
		sounds.createSounds(fileNames, options);
	}

	function handleSoundStart(id) {
		sounds.startSound(id);
	}

	function handleSoundPause(id) {
		sounds.pauseSound(id);
	}

	function handleSoundStop(id) {
		sounds.stopSound(id);
	}

	function handleSoundDuplicate(id) {
		sounds.duplicateSound(id);
	}

	function handleSoundDelete(id) {
		sounds.deleteSound(id);
	}

	function handleSoundVolumeChange(id, volume) {
		sounds.changeSoundVolume(id, volume);
	}

	function handleSoundIntervalChange(id, minInterval, maxInterval) {
		sounds.changeSoundInterval(id, minInterval, maxInterval);
	}

	function handleEffectCreate(soundId, effectName) {
		sounds.createEffectInSound(soundId, effectName);
	}

	function handleEffectDelete(soundId, effectId) {
		sounds.deleteEffectInSound(soundId, effectId);
	}

	function handleEffectToggle(soundId, effectId) {
		sounds.toggleEffectInSound(soundId, effectId);
	}

	function handleEffectMove(soundId, effectIndex, destinationIndex) {
		sounds.moveEffectInSound(soundId, effectIndex, destinationIndex);
	}

	function handleOnetimeSoundStart(fileName) {
		sounds.startOnetimeSound(fileName);
	}

	function handleOnetimeSoundStop() {
		sounds.stopOnetimeSound();
	}

	const titlebarHandlers = {
		onSceneSave: handleSceneSave,
		onSettingsShow: handleSettingsShow,
		handleEnterGameMode: () => {
			console.log(`window`)
			window['electronAPI'].enterGameMode();
		}
	};

	const editorHandlers = {
		onNewSceneCreate: handleNewSceneCreate,
		onSceneNameChange: handleSceneNameChange,
		onSoundsCreate: handleSoundsCreate,
		onSoundStart: handleSoundStart,
		onSoundPause: handleSoundPause,
		onSoundStop: handleSoundStop,
		onSoundDuplicate: handleSoundDuplicate,
		onSoundDelete: handleSoundDelete,
		onSoundVolumeChange: handleSoundVolumeChange,
		onSoundIntervalChange: handleSoundIntervalChange,
		onEffectCreate: handleEffectCreate,
		onEffectDelete: handleEffectDelete,
		onEffectToggle: handleEffectToggle,
		onEffectMove: handleEffectMove
	};

	const sidebarSoundHandlers = {
		onOnetimeSoundStart: handleOnetimeSoundStart,
		onOnetimeSoundStop: handleOnetimeSoundStop
	};


	// ========================================
	// Render
	// ========================================


	return (
		<DndProvider backend={ HTML5Backend }>
			<div className="App">
				<Editor
					titlebarHandlers={ titlebarHandlers }
					editorHandlers={ editorHandlers }
					sidebarSoundHandlers={ sidebarSoundHandlers }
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
						onSaveQueued={ handleSettingsSave }
					/>
				</ModalWindow>
				: null
			}
		</DndProvider>
	);
}

export default App;
