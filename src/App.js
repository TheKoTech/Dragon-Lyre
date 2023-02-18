import { useState } from 'react';
import './App.css';
import Editor from './components/editor/Editor';


function App() {
	const [audioContext] = useState(new AudioContext());
	return (
		<div className='App'>
			<Editor audioContext={ audioContext }/>
		</div>
	);
}

export default App;
