import React, { useEffect, useState } from 'react';
import { useDrop } from 'react-dnd';
import './Editor.css';

import Sound from './Sound';
import SceneSidebar from './Sidebar';
import EditorContent from './EditorContent';
import EditorTitlebar from './EditorTitlebar';

import SoundAdding from './sound-adding';
import SoundPlayback from './sound-playback';
import SoundSaving from './sound-saving';
import SoundLoading from './sound-loading';
import { ddTypes, filesPaths } from './constants';


/**
 * @param {Object} Scene
 * @param {Function} Scene.onSettings
 */
function Editor({ onSettings }) {

	// ========================================
	// Types
	// ========================================


	/**
	 * @typedef {Object} SoundParameters
	 * @property {number} id Sound ID.
	 * @property {string} name Sound name in the app.
	 * @property {string} fileName File name in the system.
	 * @property {number} volume Sound volume (in the range from 0 to 1).
	 * @property {number | undefined} startedAt Fractional number representing the start time of the sound (by time in
	 *     the AudioContext).
	 * @property {number | undefined} stoppedAt Fractional number representing the stop time of the sound (by time in
	 *     the AudioContext).
	 * @property {boolean} isPlaying Indicates whether the sound is playing. By default, is false.
	 * @property {number} minInterval Minimum interval between sound repetitions (in seconds).
	 * @property {number} maxInterval Maximum interval between sound repetitions (in seconds).
	 * @property {AudioBuffer} buffer An object that contains all information about the sound file. From it, you can
	 *     get AudioBufferSourceNode.
	 * @property {GainNode | undefined} gain An object that allowing you to control the volume of the sound.
	 *     Connected to the AudioContext
	 * @property {AudioBufferSourceNode | undefined} source An object that represents a thread that directly controls
	 *     audio playback. Connected to GainNode.
	 * @property {EffectParameters[]} effectsList List containing effect nodes.
	 */

	/**
	 * @typedef {Object} EffectParameters
	 * @property {number} id Effect ID.
	 * @property {string} name Effect name in the app.
	 * @property {GainNode | undefined} node An object that contains the implementation of one of the effects.
	 */

	/**
	 * @typedef {Object} FileParameters
	 * @property {string} name File name without extension.
	 * @property {string} extension File extension without dot.
	 */


	// ========================================
	// State
	// ========================================


	/** @type [SoundParameters[], Dispatch<SetStateAction<SoundParameters[]>>] */
	const soundsListState = useState([]);
	const [soundsList, setSoundsList] = soundsListState;
	const [sceneTitle, setSceneTitle] = useState('New Scene');

	useEffect(() => {
		const sceneSave = window['sceneAPI'].readSceneSave('./public/saves/New Scene.json');

		sceneSave.then(resolve => {
			if (resolve === null) return;

			const jsonString = JSON.parse(resolve);
			setSceneTitle(jsonString['title']);
			SoundLoading.setJsonToSoundList(soundsListState, jsonString);
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const [{ isOver }, dropRef] = useDrop(() => ({
		accept: [ddTypes.SIDEBAR_SOUND, ddTypes.EDITOR_SOUND],
		drop: (item, monitor) => {
			if (monitor.getItemType() === ddTypes.SIDEBAR_SOUND) {
				SoundAdding.addFilesInSoundList(soundsListState, [item.name + '.' + item.extension]);
			}
			if (monitor.getItemType() === ddTypes.EDITOR_SOUND) {
				console.log(item.id)
			}
		},
		collect: monitor => ({
			isOver: monitor.isOver()
		})
	}));


	// ========================================
	// Handlers
	// ========================================


	/**
	 * @param {String} value
	 * @param {number} id Sound ID.
	 */
	const handleSoundTitleChange = (value, id) => {
		setSoundsList(prevList => {
			return prevList.map(sound => {
				return sound.id === id
					? { ...sound, name: value }
					: sound;
			});
		});
	};

	/**
	 * @param {number} id Sound ID.
	 */
	const handlePlayBtn = (id) => {
		const sound = soundsList.find(sound => sound.id === id);
		const newSound = sound.isPlaying
			? SoundPlayback.stopSound(sound)
			: SoundPlayback.startSound(sound);

		setSoundsList(prevList => {
			return prevList.map(sound => {
				return sound.id === id
					? newSound
					: sound;
			});
		});
	};

	/**
	 * @param {Number} value
	 * @param {number} id Sound ID.
	 */
	const handleVolumeChange = (value, id) => {
		const sound = soundsList.find(sound => sound.id === id);
		if (sound.gain) {
			sound.gain.gain.value = +value;
		}

		setSoundsList(prevList => {
			return prevList.map(sound => {
				return sound.id === id
					? { ...sound, volume: +value }
					: sound;
			});
		});
	};

	/**
	 * @param {Array} value New interval array
	 * @param {number} id Sound ID.
	 */
	const handleIntervalChange = (value, id) => {
		setSoundsList(prevList => {
			return prevList.map(sound => {
				return sound.id === id
					? {
						...sound,
						minInterval: +value[0],
						maxInterval: +value[1]
					}
					: sound;
			});
		});
	};

	/**
	 * Stops and removes the sound with the given ID from the list and interface.
	 * @param {number} id Sound ID.
	 */
	const handleDeleteBtn = (id) => {
		const sound = soundsList.find(sound => sound.id === id);
		SoundPlayback.stopSound(sound);

		setSoundsList(prevList => prevList.filter(sound => sound.id !== id));
	};

	/**
	 * Replaces the old sound with the one just created in the list of sounds.
	 * @param {number} id ID of the sound to be replaced.
	 */
	const handleSoundEnd = (id) => {
		const sound = soundsList.find(sound => sound.id === id);
		const newSound = SoundPlayback.startSound(sound);

		setSoundsList(prevList => {
			return prevList.map(sound => {
				return sound.id === id
					? newSound
					: sound;
			});
		});
	};

	/**
	 * Saves data about the entire scene to a json file.
	 * @param {MouseEvent<HTMLButtonElement>} e Mouse click event.
	 */
	function handleSaveBtn() {
		const jsonString = SoundSaving.getJsonFromSoundList(soundsList, sceneTitle);
		const saveFileName = sceneTitle + '.json';
		// Add a checkmark animation in then block.
		window['sceneAPI'].writeSceneSave(`./public/saves/${ saveFileName }`, jsonString).then();
	}

	function handleNewScene() {
		console.log(`New scene button pressed`)
	}

	/**
	 * Renames the file in which the scene data is saved.
	 * @param {ChangeEvent<HTMLInputElement>} e Input change event.
	 */
	function handleOnTitleSceneChange(e) {
		const oldName = filesPaths.ROOT_FOLDER + filesPaths.SAVES_FOLDER + sceneTitle + '.json';
		const newName = filesPaths.ROOT_FOLDER + filesPaths.SAVES_FOLDER + e.target.value + '.json';
		// Add a checkmark animation in then block.
		window['sceneAPI'].renameSceneSave(oldName, newName).then();

		setSceneTitle(e);
	}

	/**
	 * @param {number} soundId
	 * @param {string} effect Name
	 */
	function handleEffectDrop(soundId, effectName) {
		const sound = soundsList.find(sound => sound.id === soundId);

		sound.effectsList.push({
			id: SoundAdding.getNewElementId(sound.effectsList),
			name: effectName,
			node: undefined
		});

		if (sound.isPlaying) {
			const newEffect = sound.effectsList[sound.effectsList.length - 1];
			const lastEffect = sound.effectsList[sound.effectsList.length - 2];
			newEffect.node = SoundPlayback.createEffect(newEffect.name);

			if (lastEffect) {
				lastEffect.node.disconnect(sound.gain);
				lastEffect.node.connect(newEffect.node);
			} else {
				sound.source.disconnect(sound.gain);
				sound.source.connect(newEffect.node);
			}

			newEffect.node.connect(sound.gain);
		}
	}

	/**
	 * 
	 * @param {number} soundId
	 */
	function handleEditorSoundOver(sourceId, destinationId) {
		if (sourceId === destinationId) return
		console.log(`Sound ${ sourceId } hovered over ${ destinationId }`)
		setSoundsList(sl => {
			const destinationIndex = sl.findIndex(sound => sound.id === destinationId)

			const sortedSoundsList = sl.filter(sound => sound.id !== sourceId)
			sortedSoundsList.splice(destinationIndex, 0, sl.find(sound => sound.id === sourceId))
			console.log(...sortedSoundsList.map(e => e.id))
			return sortedSoundsList
		})
	}




	return (
		<div className='editor'>
			<SceneSidebar />
			<EditorTitlebar onSave={ handleSaveBtn } onSettings={ onSettings } onNewScene={ handleNewScene } />
			<EditorContent
				dropRef={ dropRef }
				style={ { outline: isOver ? 'solid green 3px' : '' } } // placeholder
			>
				<input
					className="editor__content_title"
					type="text"
					value={ sceneTitle }
					onChange={ (e) => handleOnTitleSceneChange(e.target.value) }
				/>
				<div
					className='editor__content_sounds-list'
				>
					{ soundsList.map((props) =>
						<Sound
							key={ props.id }
							{ ...props }
							onTitleChange={ handleSoundTitleChange }
							onPlayBtn={ handlePlayBtn }
							onVolumeChange={ handleVolumeChange }
							onIntervalChange={ handleIntervalChange }
							onDelete={ handleDeleteBtn }
							onSoundEnd={ handleSoundEnd }
							onEffectDrop={ handleEffectDrop }
							onEditorSoundOver={ handleEditorSoundOver }
						/>
					) }
				</div>
			</EditorContent>
		</div>
	);
}

export default Editor;