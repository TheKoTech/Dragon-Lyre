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
	onChangeSoundVolume,
	onChangeSoundInterval,
	onStartOnetimeSound,
	onStopOnetimeSound,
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
	 * @property {number} id Sound ID. Must match the ID of the sound in {@link LoopSound}.
	 * @property {string} name Sound display name.
	 * @property {number} volume Sound volume (in the range from 0 to 1).
	 * @property {number} duration duration in ms
	 * @property {number} pauseDuration duration of the pause in ms
	 * @property {number} unpauseTime last point of time when the time was unpaused
	 * @property {number} unpauseProgress a fraction between 0 and 1 that indicates where the sound is rn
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
	const [sounds, setSounds] = useState([]);
	const [sceneName, setSceneName] = useState('New Scene');
	const [sidebarWidth,] = useState(270);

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
	}), [sounds]);

	function createSound(name, extension) {
		const newSound = {
			id: getNewId(sounds),
			name: name,
			volume: soundDefaults.VOLUME,
			minInterval: soundDefaults.MIN_INTERVAL,
			maxInterval: soundDefaults.MAX_INTERVAL,
			isPlaying: window.settings.find(setting => setting.name === 'autoplaySoundWhenAdded').value,
			effectsList: []
		};

		const soundEvents = { onSoundStart: handleSoundStart, onSoundEnd: handleSoundEnd };
		onCreateSound(`${ name }.${ extension }`, soundEvents);

		setSounds(prevList => ([...prevList, newSound]));
	}



	// ========================================
	// Handlers
	// ========================================


	/**
	 * @param {number} soundId Sound ID.
	 * @param {number} duration Duration of the playback in seconds.
	 */
	function handleSoundStart(soundId, duration) {
		console.log(`start`)
		setSounds(s => {
			const sound = s.find(sound => sound.id === soundId)
			sound.duration = Math.round(duration * 1000)
			sound.unpauseTime = Date.now()
			sound.pauseDuration = undefined
			sound.unpauseProgress = sound.unpauseProgress ?? 0
			sound.isFinished = false
			return [...s]
		})
	}

	/**
	 * @param {number} soundId Sound ID.
	 * @param {number} pauseDuration Duration of the pause in seconds.
	 */
	function handleSoundEnd(soundId, pauseDuration) {
		console.log(`end`)
		setSounds(s => {
			const sound = s.find(sound => sound.id === soundId)
			sound.unpauseTime = Date.now()
			sound.duration = Math.round(pauseDuration * 1000)
			sound.unpauseProgress = 0
			sound.isFinished = true
			return [...s]
		})
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {string} value New sound name.
	 */
	function handleSoundNameChange(id, value) {
		setSounds(prevList =>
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
		const sound = sounds.find(sound => sound.id === id);
		sound.isPlaying ? onPauseSound(id) : onStartSound(id);
		console.log(`button`)

		setSounds(prevList =>
			prevList.map(sound => {
				const r = sound.id === id
					? {
						...sound,
						isPlaying: !sound.isPlaying,
						unpauseProgress: sound.isPlaying
							? (Date.now() - sound.unpauseTime) / sound.duration + sound.unpauseProgress
							: sound.unpauseProgress,
						unpauseTime: Date.now(),
					}
					: sound
				console.log({ pause: r.unpauseTime, progress: r.unpauseProgress })
				return r
			})
		);
	}

	/**
	 * @param {number} id Sound ID.
	 * @param {number} value New volume.
	 */
	function handleSoundVolumeChange(id, value) {
		onChangeSoundVolume(id, value);

		setSounds(prevList =>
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

		setSounds(prevList =>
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
		const sound = sounds.find(sound => sound.id === id);
		const newSound = {
			id: getNewId(sounds),
			name: sound.name,
			volume: sound.volume,
			minInterval: sound.minInterval,
			maxInterval: sound.maxInterval,
			isPlaying: false,
			effectsList: sound.effectsList
		};

		onDuplicateSound(id);

		setSounds(prevList => ([...prevList, newSound]));
	}

	/**
	 * @param {number} id Sound ID.
	 */
	function handleDeleteButtonClick(id) {
		onDeleteSound(id);

		setSounds(prevList =>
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
		const sound = sounds.find(sound => sound.id === id);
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

		setSounds(prevList =>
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
		setSounds(sl => {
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
		onUndo: () => null,

	};

	/** An object to group all the sound effect handlers */
	const effectHandlers = {
		/**
		 * @param {number} id Sound ID.
		 * @param {number} effectId Effect ID.
		 */
		onDelete: (id, effectId) => {
			const sound = sounds.find(sound => sound.id === id);
			const newEffectsList = sound.effectsList.filter(effect => effect.id !== effectId);

			onDeleteEffect(id, effectId);

			setSounds(prevList =>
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
		onToggle: (soundId, effectId) => onToggleEffect(soundId, effectId),

		/**
		 * Requests reorder of sound effects
		 * @param {number} id Sound ID.
		 * @param {object} indices
		 * @param {number} item.source
		 * @param {number} item.destination
		 */
		onReorder: (soundId, indices) => {
			onReorderEffect(soundId, indices.source, indices.destination);
			setSounds(s => {
				const effects = s[soundId].effectsList;
				effects.splice(indices.destination, 0, ...effects.splice(indices.source, 1));
				s[soundId].effectsList = effects;
				return s;
			});
		}

	};


	// ========================================
	// Render
	// ========================================

	return (
		<div className="editor">
			<SceneSidebar
				tab={ sidebarTab }
				width={ showSidebar ? sidebarWidth : 0 }
				onStartSound={ onStartOnetimeSound }
				onStopSound={ onStopOnetimeSound }
			/>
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
				<div className={ `editor-content__sounds-list${ sounds.length === 0 ? ` empty` : `` }` }>
					{ sounds.length !== 0
						? sounds.map(sound =>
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