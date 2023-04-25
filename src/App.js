import { useEffect, useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import './App.css';

import Editor from './components/editor/Editor';
import ModalWindow from './components/common/ModalWindow';
import SettingsWindow from './components/common/SettingsWindow';

import { SceneControl } from './model/scene-control';
import { useHotkey } from './hooks/useHotkey.tsx';

function App() {

	// ========================================
	// State
	// ========================================

	const [scene,] = useState(new SceneControl());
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

	useHotkey(
		{ key: 'Comma', ctrlKey: true },
		() => setSettingsShown(true)
	);

	useHotkey(
		{ key: `KeyS`, ctrlKey: true },
		() => handleSceneSave()
	);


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

	function handleSceneClear() {
		scene.saveScene();
		scene.clearScene();
	}

	function handleSceneNameChange(name) {
		scene.changeSceneName(name);
	}

	function handleSceneSave() {
		scene.saveScene();
	}

	/**
	 * @param {string[]} fileNames The array of full names of the sound files without the path.
	 * @param {{onBufferLoad: function, onSoundStartPlayback: function, onSoundStartPending: function}} events
	 * @param {SoundCardParameters[]} parameters
	 */
	function handleSoundsCreate(fileNames, events, parameters) {
		scene.createSounds(fileNames, events, parameters);
	}

	function handleSoundStart(id) {
		scene.startSound(id);
	}

	function handleSoundPause(id) {
		scene.pauseSound(id);
	}

	function handleSoundStop(id) {
		scene.stopSound(id);
	}

	function handleSoundDuplicate(id) {
		scene.duplicateSound(id);
	}

	function handleSoundDelete(id) {
		scene.deleteSound(id);
	}

	function handleSoundVolumeChange(id, volume) {
		scene.changeSoundVolume(id, volume);
	}

	function handleSoundIntervalChange(id, minInterval, maxInterval) {
		scene.changeSoundInterval(id, minInterval, maxInterval);
	}

	function handleEffectCreate(soundId, effectName) {
		scene.createEffectInSound(soundId, effectName);
	}

	function handleEffectDelete(soundId, effectId) {
		scene.deleteEffectInSound(soundId, effectId);
	}

	function handleEffectToggle(soundId, effectId) {
		scene.toggleEffectInSound(soundId, effectId);
	}

	function handleEffectMove(soundId, effectIndex, destinationIndex) {
		scene.moveEffectInSound(soundId, effectIndex, destinationIndex);
	}

	function handleOnetimeSoundStart(fileName) {
		scene.startOnetimeSound(fileName);
	}

	function handleOnetimeSoundStop() {
		scene.stopOnetimeSound();
	}

	const titlebarHandlers = {
		onSceneSave: handleSceneSave,
		onSettingsShow: handleSettingsShow,
		handleCreateCompactWindow: () => {
			window['electronAPI'].createCompactWindow();
		}
	};

	const editorHandlers = {
		onSceneClear: handleSceneClear,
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
