import { useState } from 'react';
import './App.css';
import Scene from './components/editor/Scene';


function App() {
	const [audioContext] = useState(new AudioContext());
	return (
		<div className='App'>
			<Scene audioContext={ audioContext }/>
		</div>
	);
}

export default App;
