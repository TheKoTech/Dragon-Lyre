import { useEffect } from 'react';
import './App.css';
import Editor from './components/editor/Editor';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

function App() {
	// const [audioContext] = useState(new AudioContext());
	useEffect(() => {
		window.audioContext = new AudioContext();
	}, []);

	return (
		<DndProvider backend={ HTML5Backend }>
			<div className='App'>
				<Editor/>
			</div>
		</DndProvider>
	);
}

export default App;
