import { useState } from 'react';
import './App.css';
import Editor from './components/editor/Editor';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import SettingsWindow from './components/common/SettingsWindow';
import ModalWindow from './components/common/ModalWindow';

function App() {
	const [audioContext] = useState(new AudioContext());
	const [showSettings, setShowSettings] = useState(false);
	return (
		<DndProvider backend={ HTML5Backend }>
			<div className='App'>
				<Editor
					audioContext={ audioContext }
					onSettings={ () => setShowSettings(true) }
				/>
			</div>
			{ showSettings ?
				<ModalWindow
					onClose={ () => { setShowSettings(false) } }
					width={ 700 }
					title={ `Settings` }
				>
					<SettingsWindow />
				</ModalWindow>
				: null
			}
		</DndProvider>
	);
}

export default App;
