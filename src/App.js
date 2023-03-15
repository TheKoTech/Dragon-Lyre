import { useState, useEffect } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import './App.css';

import Editor from './components/editor/Editor';
import ModalWindow from './components/common/ModalWindow';
import SettingsWindow from './components/common/SettingsWindow';

import { filesPaths } from './components/editor/constants';

function App() {


	// ========================================
	// State
	// ========================================


	const [settingsShown, setSettingsShown] = useState(false);
	/** Stores values and additional params for the app settings. */
	const settingsState = useState([]);
	const [settings, setSettings] = settingsState;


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
			setSettings(settingsObject);
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	/**
	 * Triggered when the SettingsWindow queues a settings save.
	 * @param {Object[]} newSettings New settings to save.
	 */
	function handleSaveQueued(newSettings) {
		setSettings(newSettings);

		const jsonString = JSON.stringify(newSettings);
		// Add a checkmark animation in then block.
		window['fileAPI'].writeFile(filesPaths.SETTINGS_FOLDER, 'settings.json', jsonString).then();
	}

	return (
		<DndProvider backend={ HTML5Backend }>
			<div className="App">
				<Editor
					audioContext={ window.audioContext }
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
						onSaveQueued={ handleSaveQueued }/>
				</ModalWindow>
				: null
			}
		</DndProvider>
	);
}

export default App;
