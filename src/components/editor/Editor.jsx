import { useState } from 'react';
import { useDrop } from 'react-dnd';
import './Editor.css';

import Sound from './Sound';
import SceneSidebar from './Sidebar';
import EditorContent from './EditorContent';
import EditorTitlebar from './EditorTitlebar';
import { SoundLarge, ArrowDrag } from '../../assets/icons';

import { ddTypes, getNewId, soundDefaults } from './constants';


/**
 * @param {Object} Scene
 * @param {Function} Scene.onSettings
 */
function Editor({
	                onCreateSound,
	                onStartSound,
	                onPauseSound,
	                onDuplicateSound,
	                onDeleteSound,
	                onChangeSoundGain,
	                onChangeSoundInterval,
	                onCreateEffect,
	                onDeleteEffect,
	                onToggleEffect,
	                onReorderEffect,
	                onSceneSave,
	                onSettings
                }) {

	// ========================================
	// Types
	// ========================================


	/**
	 * @typedef {Object} SoundCardParameters
	 * @property {number} id Sound ID. Must match the ID of the sound in {@link SoundNodes}.
	 * @property {string} name Sound display name.
	 * @property {number} volume Sound volume (in the range from 0 to 1).
	 * @property {number} minInterval Lower limit of interval range (in seconds).
	 * @property {number} maxInterval Upper limit of interval range (in seconds).
	 * @property {boolean} isPlaying Indicates that the sound is in the playback stage.
	 * @property {CardEffectParameters[]} effectsList The array of {@link CardEffectParameters}.
	 */

	/**
	 * @typedef {Object} CardEffectParameters
	 * @property {number} id Effect ID. Must match the ID of the effect in {@link NodeEffect}.
	 * @property {string} name The name of the effect that is used when creating and displaying it.
	 * @property {boolean} isEnabled If the effect is enabled, then it will be included in the chain of nodes.
	 * @property {Object} options
	 */


	// ========================================
	// State
	// ========================================


	/** @type [SoundCardParameters[], Dispatch<SetStateAction<SoundCardParameters[]>>] */
	const soundsListState = useState([]);
	const [soundsList, setSoundsList] = soundsListState;
	const [sceneName, setSceneName] = useState('New Scene');
	const [sidebarWidth, setSidebarWidth] = useState(270);

	const [sidebarTab, setSidebarTab] = useState('sounds');
	const [showSidebar, setShowSidebar] = useState(true);

	// ========================================
	// Hooks
	// ========================================


	const [{ isOver }, dropRef] = useDrop(() => ({
		accept: [ddTypes.SIDEBAR_SOUND, ddTypes.EDITOR_SOUND],
		drop: (item, monitor) => {
			if (monitor.getItemType() === ddTypes.SIDEBAR_SOUND) {
				createSound(item.name, item.extension);
			}
		},
		collect: monitor => ({
			isOver: monitor.isOver()
		})
	}), [soundsList]);

	function createSound(name, extension) {
		const newSound = {
			id: getNewId(soundsList),
			name: name,
			volume: soundDefaults.VOLUME,
			minInterval: soundDefaults.MIN_INTERVAL,
			maxInterval: soundDefaults.MAX_INTERVAL,
			isPlaying: window.settings.find(setting => setting.name === 'autoplaySoundWhenAdded').value,
			effectsList: []
		};

		onCreateSound([name + '.' + extension], bufferReadyCallback);

		setSoundsList(prevList => ([...prevList, newSound]));
	}

	function bufferReadyCallback(id, duration) {
		console.log(`sound ${ id } duration is ${ duration } seconds`);
	}


	// ========================================
	// Handlers
	// ========================================


	/**
	 * @param {number} id Sound ID.
	 * @param {string} value New sound name.
	 */
	function handleSoundNameChange(id, value) {
		setSoundsList(prevList =>
			prevList.map(sound =>
				sound.id === id
					? { ...sound, name: value }
					: sound
			)
		);
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handlePlayButtonClick(id) {
		const sound = soundsList.find(sound => sound.id === id);
		sound.isPlaying ? onPauseSound(id) : onStartSound(id);

		setSoundsList(prevList =>
			prevList.map(sound =>
				sound.id === id
					? { ...sound, isPlaying: !sound.isPlaying }
					: sound
			)
		);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number} value New volume.
	 */
	function handleSoundVolumeChange(id, value) {
		onChangeSoundGain(id, value);

		setSoundsList(prevList =>
			prevList.map(sound =>
				sound.id === id
					? { ...sound, volume: value }
					: sound
			)
		);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number[]} value New interval array.
	 */
	function handleSoundIntervalChange(id, value) {
		onChangeSoundInterval(id, value);

		setSoundsList(prevList =>
			prevList.map(sound =>
				sound.id === id
					? { ...sound, minInterval: value[0], maxInterval: value[1] }
					: sound
			)
		);
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handleDuplicateButtonClick(id) {
		const sound = soundsList.find(sound => sound.id === id);
		const newSound = {
			id: getNewId(soundsList),
			name: sound.name,
			volume: sound.volume,
			minInterval: sound.minInterval,
			maxInterval: sound.maxInterval,
			isPlaying: false,
			effectsList: sound.effectsList
		};

		onDuplicateSound(id);

		setSoundsList(prevList => ([...prevList, newSound]));
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handleDeleteButtonClick(id) {
		onDeleteSound(id);

		setSoundsList(prevList =>
			prevList.filter(sound =>
				sound.id !== id
			)
		);
	}


	/**
	 * @param {string} value New scene name value.
	 */
	function handleSceneNameChange(value) {
		setSceneName(value);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {string} effectName The name of the effect that is used when creating and displaying it.
	 */
	function handleEffectDrop(id, effectName) {
		const sound = soundsList.find(sound => sound.id === id);
		const newEffectId = getNewId(sound.effectsList);
		const newEffectsList = [
			...sound.effectsList,
			{
				id: newEffectId,
				name: effectName,
				isEnabled: true,
				options: {}
			}
		];

		onCreateEffect(id, effectName);

		setSoundsList(prevList =>
			prevList.map(sound =>
				sound.id === id
					? { ...sound, effectsList: newEffectsList }
					: sound
			)
		);
	}

	/**
	 *
	 * @param {number} sourceId
	 * @param {number} destinationId
	 */
	function handleEditorSoundOver(sourceId, destinationId) {
		if (sourceId === destinationId) return;
		setSoundsList(sl => {
			const destinationIndex = sl.findIndex(sound => sound.id === destinationId);

			const sortedSoundsList = sl.filter(sound => sound.id !== sourceId);
			sortedSoundsList.splice(destinationIndex, 0, sl.find(sound => sound.id === sourceId));
			return sortedSoundsList;
		});
	}

	const titlebarHandlers = {

		onSettings: onSettings,
		handleSceneSaveButtonClick: () => onSceneSave(sceneName),
		onNewScene: () => console.log(`New scene button clicked!`),
		onTabClick: (tab) => setSidebarTab(tab),
		onToggleSidebar: () => setShowSidebar(ss => !ss),

	};

	/** An object to group all the sound effect handlers */
	const effectHandlers = {
		/**
		 * @param {number} id Sound ID.
		 * @param {number} effectId Effect ID.
		 */
		onDelete: (id, effectId) => {
			const sound = soundsList.find(sound => sound.id === id);
			const newEffectsList = sound.effectsList.filter(effect => effect.id !== effectId);

			onDeleteEffect(id, effectId);

			setSoundsList(prevList =>
				prevList.map(sound =>
					sound.id === id
						? { ...sound, effectsList: newEffectsList }
						: sound
				)
			);
		},

		/**
		 * Called on EffectsListItem's disable\enable event
		 * @param {number} soundId the effect's sound ID.
		 * @param {number} effectId
		 */
		onToggle: (soundId, effectId) => {
			onToggleEffect(soundId, effectId);
		},


		onReorder: onReorderEffect

	};


	// ========================================
	// Render
	// ========================================

	return (
		<div className="editor">
			<SceneSidebar tab={ sidebarTab } width={ showSidebar ? sidebarWidth : 0 }/>
			<EditorTitlebar
				{ ...titlebarHandlers }
			/>
			<EditorContent
				dropRef={ dropRef }
				style={ { outline: isOver ? 'solid green 3px' : '' } } // placeholder
			>
				<input
					className="editor-content__title"
					type="text"
					value={ sceneName }
					onChange={ (e) => handleSceneNameChange(e.target.value) }
				/>
				<div className={ `editor-content__sounds-list${ soundsList.length === 0 ? ` empty` : `` }` }>
					{ soundsList.length !== 0
						? soundsList.map(sound =>
							<Sound
								key={ sound.id }
								{ ...sound }
								onNameChange={ handleSoundNameChange }
								onPlayButtonClick={ handlePlayButtonClick }
								onVolumeChange={ handleSoundVolumeChange }
								onIntervalChange={ handleSoundIntervalChange }
								onDuplicateButtonClick={ handleDuplicateButtonClick }
								onDeleteButtonClick={ handleDeleteButtonClick }
								onEffectDrop={ handleEffectDrop }
								onEditorSoundOver={ handleEditorSoundOver }
								effectHandlers={ effectHandlers }
							/>
						)
						:
						<>
							<h2>Drag sounds here</h2>
							<SoundLarge className="icon-sound-large"/>
							<ArrowDrag className="icon-arrow-dnd"/>
						</>
					}
				</div>
			</EditorContent>
		</div>
	);
}

export default Editor;