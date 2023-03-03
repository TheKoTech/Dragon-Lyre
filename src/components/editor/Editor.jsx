import React, { useEffect, useState } from 'react';
import { useDrop } from 'react-dnd';
import './Editor.css';


import EditorContent from './EditorContent';
import Sound from './Sound';
import SoundAddBtn from '../common/SoundAddBtn';
import SceneSidebar from './Sidebar';
import EditorTitlebar from './EditorTitlebar';
import SoundAdding from './sound-adding';
import SoundPlayback from './sound-playback';
import { ddTypes, soundDefaults } from './constants';


/**
 * @param {Object} Scene
 * @param {AudioContext} Scene.audioContext
 */
function Editor({ audioContext }) {

	// ========================================
	// Types
	// ========================================


	/**
	 * @typedef {Object} SoundParameters
	 * @property {number} id Sound ID.
	 * @property {string} title Sound name in the app.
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
	 * @property {GainNode | undefined} node An object that contains the implementation of one of the effects
	 */


	// ========================================
	// State
	// ========================================


	/** @type [SoundParameters[], Dispatch<SetStateAction<SoundParameters[]>>] */
	const soundsListState = useState([]);
	const [soundsList, setSoundsList] = soundsListState;
	const [sceneTitle, setSceneTitle] = useState('New Scene');

	useEffect(() => {
		const sceneSave = window['sceneAPI'].readSceneSave('./public/saves/new_scene.json');

		sceneSave.then(resolve => {
			if (resolve === null) return;

			const json = JSON.parse(resolve);
			setSceneTitle(json['title']);

			let id = SoundAdding.getNewElementId(soundsList);
			SoundAdding.addNewSoundsInSoundList(audioContext, soundsListState, json['sounds'].map(soundJson => {
				return {
					id: id++,
					title: soundJson.title,
					fileName: soundJson.fileName,
					volume: soundJson.volume,
					minInterval: soundJson.minInterval,
					maxInterval: soundJson.maxInterval,
				};
			}));
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const [{ isOver }, dropRef] = useDrop(() => ({
		accept: ddTypes.SIDEBAR_SOUND,
		drop: item => console.log({ soundTitle: item.title, filePath: item.path }),
		collect: monitor => ({
			isOver: monitor.isOver()
		})
	}));

	// ========================================
	// Handlers
	// ========================================


	/**
	 * @param {ChangeEvent<HTMLInputElement>} e
	 * @param {number} id Sound ID.
	 */
	const handleSoundTitleChange = (e, id) => {
		setSoundsList(prevList => {
			return prevList.map(sound => {
				return sound.id === id
					? { ...sound, title: e.target.value }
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
			? SoundPlayback.stopSound(audioContext, sound)
			: SoundPlayback.startSound(audioContext, sound);

		setSoundsList(prevList => {
			return prevList.map(sound => {
				return sound.id === id
					? newSound
					: sound;
			});
		});
	};

	/**
	 * @param {ChangeEvent<HTMLInputElement>} e
	 * @param {number} id Sound ID.
	 */
	const handleVolumeChange = (e, id) => {
		const sound = soundsList.find(sound => sound.id === id);
		if (sound.gain) {
			sound.gain.gain.value = +e.target.value;
		}

		setSoundsList(prevList => {
			return prevList.map(sound => {
				return sound.id === id
					? { ...sound, volume: +e.target.value }
					: sound;
			});
		});
	};

	/**
	 * @param {Array} e New interval values
	 * @param {number} id Sound ID.
	 */
	const handleIntervalChange = (e, id) => {
		setSoundsList(prevList => {
			return prevList.map(sound => {
				return sound.id === id
					? {
						...sound,
						minInterval: +e[0],
						maxInterval: +e[1]
					}
					: sound;
			});
		});
	};

	const handleAddSoundBtn = () => {
		SoundAdding.selectFiles().then(files => {
			let id = SoundAdding.getNewElementId(soundsList);

			SoundAdding.addNewSoundsInSoundList(audioContext, soundsListState, files.map(file => ({
				id: id++,
				title: file.name.substring(0, file.name.lastIndexOf('.')),
				fileName: file.name,
				volume: soundDefaults.SOUND_VOLUME,
				minInterval: soundDefaults.SOUND_MIN_INTERVAL,
				maxInterval: soundDefaults.SOUND_MAX_INTERVAL,
				effectsList: [
					{
						id: 0,
						name: "Echo",
						node: undefined
					}
				],
			})));
		});
	};

	/**
	 * Stops and removes the sound with the given ID from the list and interface.
	 * @param {number} id Sound ID.
	 */
	const handleDeleteBtn = (id) => {
		const sound = soundsList.find(sound => sound.id === id);
		SoundPlayback.stopSound(audioContext, sound);

		setSoundsList(prevList => prevList.filter(sound => sound.id !== id));
	};

	/**
	 * Replaces the old sound with the one just created in the list of sounds.
	 * @param {number} id ID of the sound to be replaced.
	 */
	const handleSoundEnd = (id) => {
		const sound = soundsList.find(sound => sound.id === id);
		const newSound = SoundPlayback.startSound(audioContext, sound);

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
	function handleSaveBtn(e) {
		const jsonString = JSON.stringify({
			title: sceneTitle,
			sounds: soundsList.map(sound => {
				return {
					title: sound.title,
					fileName: sound.fileName,
					volume: sound.volume,
					minInterval: sound.minInterval,
					maxInterval: sound.maxInterval,
					effectsList: sound.effectsList.map(effect => effect.getSaveData())
				};
			})
		});

		const saveFileName = sceneTitle + '.json';
		// Add a checkmark animation in then block.
		window['sceneAPI'].writeSceneSave(`./public/saves/${ saveFileName }`, jsonString).then();
	}

	/**
	 * Renames the file in which the scene data is saved.
	 * @param {ChangeEvent<HTMLInputElement>} e Input change event.
	 */
	function handleOnTitleSceneChange(e) {
		const oldName = './public/saves/' + sceneTitle + '.json';
		const newName = './public/saves/' + e.target.value + '.json';
		// Add a checkmark animation in then block.
		window['sceneAPI'].renameSceneSave(oldName, newName).then();

		setSceneTitle(e.target.value);
	}

	/**
	 * @param {number} soundId
	 * @param {number} effectId
	 */
	function handleEffectClick(soundId, effectId) {
	}


	return (
		<div className="editor">
			<SceneSidebar/>
			<EditorContent>
				<EditorTitlebar onSave={ handleSaveBtn }/>
				<input
					className="editor__content_title"
					type="text"
					value={ sceneTitle }
					onChange={ (e) => handleOnTitleSceneChange(e) }
				/>
				<div
					className="editor__content_sounds-list"
					ref={ dropRef }
					style={ { outline: isOver ? 'solid red 3px' : '' } } // placeholder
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
							onEffectClick={ handleEffectClick }
						/>
					) }
					<SoundAddBtn onClick={ handleAddSoundBtn }/>
				</div>
			</EditorContent>
		</div>
	);
}

export default Editor;