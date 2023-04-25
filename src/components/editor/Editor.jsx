import React, { useEffect, useRef, useState } from 'react';
import { useDrop } from 'react-dnd';
import './Editor.css';

import Sound from './Sound';
import SceneSidebar from './Sidebar';
import EditorContent from './EditorContent';
import EditorTitlebar from './EditorTitlebar';
import { ArrowDrag, SoundLarge } from '../../assets/icons';

import { ddTypes, getNewId, getSetting, soundDefaults } from './constants';
import { useHotkey } from '../../hooks/useHotkey.tsx';


function Editor({
	titlebarHandlers,
	editorHandlers,
	sidebarSoundHandlers,
}) {

	// ========================================
	// Types
	// ========================================


	/**
	 * @typedef {Object} SoundCardParameters
	 * @property {number} id Sound ID. Must match the ID of the sound in {@link LoopSound}.
	 * @property {string} name Sound display name.
	 * @property {number} volume Sound volume (in the range from 0 to 1).
	 * @property {number} minInterval Lower limit of interval range (in seconds).
	 * @property {number} maxInterval Upper limit of interval range (in seconds).
	 * @property {boolean} isPlaying Indicates that the sound is in the playback stage.
	 * @property {CardEffectParameters[]} effects The array of {@link CardEffectParameters}.
	 */

	/**
	 * @typedef {Object} CardEffectParameters
	 * @property {number} id Effect ID. Must match the ID of the effect in {@link EffectOfChain}.
	 * @property {string} name The name of the effect that is used when creating and displaying it.
	 * @property {boolean} isEnabled If the effect is enabled, then it will be included in the chain of nodes.
	 * @property {Object} options Node settings. Unique for each node.
	 */


	// ========================================
	// State
	// ========================================


	/** @type [SoundCardParameters[], Dispatch<SetStateAction<SoundCardParameters[]>>] */
	const soundState = useState([]);
	const [sounds, setSounds] = soundState;
	const [sceneName, setSceneName] = useState('');
	const [sidebarWidth,] = useState(270);

	const [sidebarTab, setSidebarTab] = useState('sounds');
	const [sidebarShown, setSidebarShown] = useState(true);

	/** @type {{current: number}} */
	const saveTimeoutId = useRef();


	// ========================================
	// Hooks
	// ========================================


	const [{ isOver }, dropRef] = useDrop(() => ({
		accept: [ddTypes.SIDEBAR_SOUND, ddTypes.EDITOR_SOUND, ddTypes.SIDEBAR_SCENE],
		drop: (item, monitor) => {
			if (monitor.getItemType() === ddTypes.SIDEBAR_SOUND) {
				handleCreateSounds([`${ item.name }.${ item.extension }`]);
			}
			if (monitor.getItemType() === ddTypes.SIDEBAR_SCENE) {
				handleSceneClear();
				handleSceneLoad(item.name);
			}
		},
		collect: monitor => ({
			isOver: monitor.isOver()
		})
	}), [sounds]);

	useEffect(() => {
		clearTimeout(saveTimeoutId.current);
		saveTimeoutId.current = setTimeout(() => titlebarHandlers.onSceneSave(), 1000);

		return () => clearTimeout(saveTimeoutId.current);
	}, [sceneName, sounds, titlebarHandlers]);

	/** @type React.MutableRefObject<HTMLInputElement> | null */
	const searchRef = useRef(null);

	useHotkey(
		{ code: `KeyF`, ctrlKey: true },
		() => searchRef?.current && searchRef.current.focus()
	);

	useHotkey(
		{ code: `KeyB`, ctrlKey: true },
		() => setSidebarShown(val => !val)
	);

	useHotkey(
		{ code: `Digit1`, altKey: true },
		() => {
			setSidebarTab(`sounds`);
			setSidebarShown(true);
		}
	);

	useHotkey(
		{ code: `Digit2`, altKey: true },
		() => {
			setSidebarTab(`effects`);
			setSidebarShown(true);
		}
	);

	useHotkey(
		{ code: `Digit3`, altKey: true },
		() => {
			setSidebarTab(`templates`);
			setSidebarShown(true);
		}
	);


	// ========================================
	// Handlers
	// ========================================


	function handleSceneLoad(name) {
		const sceneJson = window['fileAPI'].readFile('scenes', `${ name }.json`);

		sceneJson.then(resolve => {
			if (resolve === null) return;

			const sceneObject = JSON.parse(resolve);
			const fileNames = sceneObject.sounds.map(sound => sound.fileName);
			const parameters = sceneObject.sounds.map(sound => ({
				volume: sound.volume,
				minInterval: sound.minInterval,
				maxInterval: sound.maxInterval,
				effects: sound.effects
			}));
			handleSceneNameChange(sceneObject.sceneName);
			handleCreateSounds(fileNames, soundEvents, parameters);
		});
	}

	function handleSceneClear() {
		editorHandlers.onSceneClear();

		setSceneName('');
		setSounds([]);
	}

	function handleSceneNameChange(name) {
		if (name !== '' && !Boolean(name.match(/^(?!^(PRN|AUX|NUL|CON|COM\d|LPT\d|\..*)(\..+)?$)[^\\?*:"|/]+$/))) return;

		editorHandlers.onSceneNameChange(name);

		setSceneName(name);
	}

	function handleCreateSounds(fileNames, events, parameters = null) {
		let newId = getNewId(sounds);
		const newSounds = fileNames.map((fileName, i) => ({
			id: newId++,
			name: fileName.substring(0, fileName.lastIndexOf('.')),
			volume: (parameters && parameters[i])?.volume ?? soundDefaults.VOLUME,
			minInterval: (parameters && parameters[i])?.minInterval ?? soundDefaults.MIN_INTERVAL,
			maxInterval: (parameters && parameters[i])?.maxInterval ?? soundDefaults.MAX_INTERVAL,
			isPlaying: getSetting('autoplaySoundWhenAdded'),
			effects: (parameters && parameters[i])?.effects ?? []
		}));

		editorHandlers.onSoundsCreate(fileNames, soundEvents, newSounds);

		setSounds(prevList => ([...prevList, ...newSounds]));
	}

	function handleBufferLoad(id) {
		// console.log(`buffer of sound ${ id } is ready`);
	}

	function handleSoundStartPlayback(id, playbackDuration) {
		// console.log(`sound ${ id } playback playbackDuration is ${ playbackDuration } seconds`);
	}

	function handleSoundStartPending(id, pendingDuration) {
		// console.log(`sound ${ id } pending duration is ${ duration } seconds`);
	}

	function handleSoundPlay(id) {
		const sound = sounds.find(sound => sound.id === id);
		if (sound.isPlaying) {
			editorHandlers.onSoundPause(id);
		} else {
			editorHandlers.onSoundStart(id);
		}

		setSounds(prevList =>
			prevList.map(sound =>
				sound.id === id
					? { ...sound, isPlaying: !sound.isPlaying }
					: sound
			)
		);
	}

	function handleSoundDuplicate(id) {
		const sound = sounds.find(sound => sound.id === id);
		const newSound = {
			id: getNewId(sounds),
			name: sound.name,
			volume: sound.volume,
			minInterval: sound.minInterval,
			maxInterval: sound.maxInterval,
			isPlaying: false,
			effects: sound.effects
		};

		editorHandlers.onSoundDuplicate(id);

		setSounds(prevList => ([...prevList, newSound]));
	}

	function handleSoundDelete(id) {
		editorHandlers.onSoundDelete(id);

		setSounds(prevList =>
			prevList.filter(sound =>
				sound.id !== id
			)
		);
	}

	function handleSoundNameChange(id, name) {
		setSounds(prevList =>
			prevList.map(sound =>
				sound.id === id
					? { ...sound, name: name }
					: sound
			)
		);
	}

	function handleSoundVolumeChange(id, volume) {
		editorHandlers.onSoundVolumeChange(id, volume);

		setSounds(prevList =>
			prevList.map(sound =>
				sound.id === id
					? { ...sound, volume: volume }
					: sound
			)
		);
	}

	function handleSoundIntervalChange(id, minInterval, maxInterval) {
		editorHandlers.onSoundIntervalChange(id, minInterval, maxInterval);

		setSounds(prevList =>
			prevList.map(sound =>
				sound.id === id
					? { ...sound, minInterval: minInterval, maxInterval: maxInterval }
					: sound
			)
		);
	}

	function handleEditorSoundOver(sourceId, destinationId) {
		if (sourceId === destinationId) return;
		setSounds(sl => {
			const destinationIndex = sl.findIndex(sound => sound.id === destinationId);

			const sortedSoundsList = sl.filter(sound => sound.id !== sourceId);
			sortedSoundsList.splice(destinationIndex, 0, sl.find(sound => sound.id === sourceId));
			return sortedSoundsList;
		});
	}

	function handleEffectCreate(id, effectName) {
		const sound = sounds.find(sound => sound.id === id);
		const newEffectId = getNewId(sound.effects);
		const newEffects = [
			...sound.effects,
			{
				id: newEffectId,
				name: effectName,
				isEnabled: true,
				options: {}
			}
		];

		editorHandlers.onEffectCreate(id, effectName);

		setSounds(prevList =>
			prevList.map(sound =>
				sound.id === id
					? { ...sound, effects: newEffects }
					: sound
			)
		);
	}

	function handleEffectDelete(soundId, effectId) {
		const sound = sounds.find(sound => sound.id === soundId);
		const newEffects = sound.effects.filter(effect => effect.id !== effectId);

		editorHandlers.onEffectDelete(soundId, effectId);

		setSounds(prevList =>
			prevList.map(sound =>
				sound.id === soundId
					? { ...sound, effects: newEffects }
					: sound
			)
		);
	}

	function handleEffectToggle(soundId, effectId) {
		editorHandlers.onEffectToggle(soundId, effectId);
	}

	function handleEffectMove(soundId, indices) {
		const sound = sounds.find(sound => sound.id === soundId);
		const newEffects = sound.effects;
		const effect = newEffects.splice(indices.source, 1)[0];
		newEffects.splice(indices.destination, 0, effect);

		editorHandlers.onEffectMove(soundId, indices.source, indices.destination);

		setSounds(prevList =>
			prevList.map(sound =>
				sound.id === soundId
					? { ...sound, effects: newEffects }
					: sound
			)
		);
	}


	titlebarHandlers.onSceneClear = handleSceneClear;
	titlebarHandlers.onTabChoose = (tab) => {
		setSidebarTab(tab);
		setSidebarShown(true);
	};
	titlebarHandlers.onSidebarToggle = () => setSidebarShown(ss => !ss);

	const soundHandlers = {
		onSoundPlay: handleSoundPlay,
		onSoundDuplicate: handleSoundDuplicate,
		onSoundDelete: handleSoundDelete,
		onSoundNameChange: handleSoundNameChange,
		onSoundVolumeChange: handleSoundVolumeChange,
		onSoundIntervalChange: handleSoundIntervalChange,
		onEffectCreate: handleEffectCreate,
		onEffectDelete: handleEffectDelete,
		onEffectToggle: handleEffectToggle,
		onEffectMove: handleEffectMove,
	};

	const soundEvents = {
		onBufferLoad: handleBufferLoad,
		onSoundStartPlayback: handleSoundStartPlayback,
		onSoundStartPending: handleSoundStartPending
	};


	// ========================================
	// Render
	// ========================================

	return (
		<div className="editor">
			<EditorTitlebar
				sidebarTab={ sidebarTab }
				sidebarWidth={ sidebarShown ? sidebarWidth : 0 }
				sidebarShown={ sidebarShown }
				titlebarHandlers={ titlebarHandlers }
			/>
			<SceneSidebar
				tab={ sidebarTab }
				width={ sidebarShown ? sidebarWidth : 0 }
				sidebarSoundHandlers={ sidebarSoundHandlers }
				searchRef={ searchRef }
			/>
			<EditorContent
				dropRef={ dropRef }
				style={ { outline: isOver ? 'solid green 3px' : '' } } // placeholder
			>
				<input
					className="editor-content__title"
					type="text"
					value={ sceneName }
					placeholder={ 'Type name of scene here' }
					onChange={ (e) => handleSceneNameChange(e.target.value) }
				/>
				<div className={ `editor-content__sounds-list${ sounds.length === 0 ? ` empty` : `` }` }>
					{ sounds.length !== 0
						? sounds.map(sound =>
							<Sound
								key={ sound.id }
								{ ...sound }
								onEditorSoundOver={ handleEditorSoundOver }
								soundHandlers={ soundHandlers }
							/>
						)
						:
						<>
							<h2>Drag sounds here</h2>
							<SoundLarge className="icon-sound-large" />
							<ArrowDrag className="icon-arrow-dnd" />
						</>
					}
				</div>
			</EditorContent>
		</div>
	);
}

export default Editor;