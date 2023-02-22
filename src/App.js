import { useState } from 'react';
import './App.css';
import Editor from './components/editor/Editor';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

function App() {
	const [audioContext] = useState(new AudioContext());
	return (
		<DndProvider backend={ HTML5Backend }>
			<div className='App'>
				<Editor audioContext={ audioContext } />
			</div>
		</DndProvider>
	);
}

export default App;
