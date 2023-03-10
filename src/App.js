import { useState, useEffect } from 'react';
import './App.css';
import Editor from './components/editor/Editor';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import SettingsWindow from './components/common/SettingsWindow';
import ModalWindow from './components/common/ModalWindow';

function App() {
	const [audioContext] = useState(new AudioContext());
	const [showSettings, setShowSettings] = useState(false);

	/** 
	 * Stores values and additional params for the app settings.
	 * Todo: load from file. You can move this to the useEffect below.
	 */
	const [settings, setSettings] = useState([
		{
			name: `autosaveByDefault`,
			label: `Autosave by default`,
			value: true,
			inputType: `Toggle`,
		},
		{
			name: `rememberPosition`,
			label: `Remember window position`,
			value: false,
			inputType: `Toggle`,
		},
		{
			name: `sliderSetting`,
			label: `A slider setting`,
			value: 6,
			min: 0,
			max: 10,
			step: 1,
			inputType: `Slider`,
		},
		{
			name: `numberSetting`,
			label: `A number setting`,
			value: 66,
			inputType: `Number`,
		},
		{
			name: `textSetting`,
			label: `A text setting`,
			value: `Haha this is a setting LOL`,
			inputType: `Text`,
		},
	]);

	/**
	 * Triggered when the SettingsWindow queues a settings save
	 * @param {Object[]} newSettings new settings to save
	 */
	function handleSaveQueued(newSettings) {
		setSettings(newSettings);
		console.log(`Awaiting save...`)
		console.log({ newSettings })
	}

	useEffect(() => {
		console.log(`This line only runs on app start. Load settings here.`);
	}, []);

	return (
		<DndProvider backend={ HTML5Backend }>
			<div className='App'>
				<Editor
					audioContext={ audioContext }
					onSettings={ () => setShowSettings(true) }
				/>
			</div>

			{ showSettings ?
				<ModalWindow onClose={ () => { setShowSettings(false) } } width={ 700 } title={ `Settings` } >
					<SettingsWindow initialSettings={ settings } onSaveQueued={ handleSaveQueued } />
				</ModalWindow>
				: null
			}
		</DndProvider>
	);
}

export default App;
