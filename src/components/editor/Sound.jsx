import React, { useEffect, useState } from 'react';
import './Sound.css';
import 'react-range-slider-input/dist/style.css';

import Slider from '../common/Slider';
import PopupMenu from '../common/PopupMenu';
import PopupMenuItem from '../common/PopupMenuItem';
import IconButton from '../common/IconButton';
import EffectsList from './EffectsList';
import DoubleSlider from '../common/DoubleSlider';
import 'react-range-slider-input/dist/style.css';
import { useDrop, useDrag } from 'react-dnd';
import { ddTypes } from './constants.jsx';
import { Pause, Play } from '../../assets/icons';


/**
 * @param {Object} Sound
 * @param {number} Sound.id ID of the sound.
 * @param {string} Sound.name The name of the sound.
 * @param {number} Sound.volume
 * @param {number} Sound.minInterval
 * @param {number} Sound.maxInterval
 * @param {boolean} Sound.isPlaying
 * @param {AudioBufferSourceNode | undefined} Sound.source
 * @param {EffectParameters[]} Sound.effectsList 
 * @param {function(id: number)} Sound.onPlayBtn
 * @param {function(value: string, id: number)} Sound.onTitleChange
 * @param {function(value: number, id: number)} Sound.onVolumeChange
 * @param {function(value: number, id: number)} Sound.onIntervalChange
 * @param {function(id: number)} Sound.onDeleteBtn
 * @param {function(id: number)} Sound.onSoundEnd
 * @param {function(soundId: number, effectName: string)} Sound.onEffectDrop
 * @param {function(number)} Sound.onEditorSoundOver
 * @param {Object} Sound.effectHandlers
 */
function Sound({
	id,
	name,
	volume,
	minInterval,
	maxInterval,
	isPlaying,
	source,
	effectsList,
	onPlayBtn,
	onTitleChange,
	onVolumeChange,
	onIntervalChange,
	onDeleteBtn,
	onSoundEnd,
	onEffectDrop,
	onEditorSoundOver,
	effectHandlers,
}) {


	// ========================================
	// State
	// ========================================


	/** @type [boolean, Dispatch<SetStateAction<boolean>>] */
	const showPopupState = useState(false);
	const [showPopup, setShowPopup] = showPopupState;
	/** @type [boolean, Dispatch<SetStateAction<boolean>>] */
	const showEffectsState = useState(false);
	const [showEffects, setShowEffects] = showEffectsState;
	/** @type [number, Dispatch<SetStateAction<number>>] */
	const timeToStartSoundState = useState(undefined);
	const [soundStartTime, setSoundStartTime] = timeToStartSoundState;

	/** Defines if another sound from Editor is over the current one and the soundOver ID */
	const [soundsReorderData, setSoundsReorderData] = useState({ isOver: false, id: undefined });


	// ========================================
	// Hooks
	// ========================================


	const [, dropSidebarRef] = useDrop(() => ({
		accept: ddTypes.SIDEBAR_EFFECT,
		drop: effect => {
			onEffectDrop(id, effect.name);
		}
	}));

	const [{ isDragging }, dragRef] = useDrag(() => ({
		type: ddTypes.EDITOR_SOUND,
		item: { id },
		collect: monitor => ({
			isDragging: monitor.isDragging()
		})
	}));

	const [, dropEditorRef] = useDrop(() => ({
		accept: ddTypes.EDITOR_SOUND,
		hover: (item, monitor) => {
			if (monitor.getItemType() === ddTypes.EDITOR_SOUND) {
				setSoundsReorderData({ isOver: monitor.isOver(), id: item.id })
			}
		}
	}));

	useEffect(() => {
		if (soundsReorderData.isOver) {
			onEditorSoundOver(soundsReorderData.id, id);
		}
	}, [soundsReorderData.isOver]);

	useEffect(() => {
		if (soundStartTime !== undefined) {
			const interval = setInterval(() => {
				if (soundStartTime < Date.now()) {
					setSoundStartTime(undefined);
					onSoundEnd(id);
				}
			}, 50);
			return () => clearInterval(interval);
		}
	}, [soundStartTime]);

	if (source) {
		source.onended = () => {
			const randomInterval = Math.random() * (maxInterval - minInterval) + minInterval;
			setSoundStartTime(Date.now() + randomInterval * 1000);
		};
	}


	// ========================================
	// Render
	// ========================================

	return (
		<div className="sound" ref={ (el) => { dropSidebarRef(el); dropEditorRef(el) } } style={ { opacity: isDragging ? 0 : null } }>
			<div className="sound__drag-area" ref={ dragRef } />
			<div className="sound__title">
				<input
					type="text"
					value={ name }
					onChange={ (e) => onTitleChange(e.target.value, id) }
				/>
				<IconButton iconName={ 'Effects' } onClick={ () => setShowEffects(true) } />
				<IconButton iconName={ 'Options' } onClick={ () => setShowPopup(true) } />
			</div>
			<PopupMenu
				show={ showPopup }
				onClickOutside={ () => setShowPopup(false) }
			>
				<PopupMenuItem
					text={ `Duplicate` }
					onClick={ () => null }
				/>
				<PopupMenuItem
					text={ `Delete` }
					onClick={ () => onDeleteBtn(id) }
				/>
			</PopupMenu>
			<div className="sound__params">
				<PlayButton isPlaying={ isPlaying } onClick={ () => onPlayBtn(id) } />
				<Slider
					value={ volume }
					min={ 0.0 }
					max={ 1.0 }
					step={ 0.01 }
					onInput={ (e) => onVolumeChange(e, id) }
				/>
				<DoubleSlider
					min={ 0 }
					max={ 60 }
					step={ 1 }
					value={ [minInterval, maxInterval] }
					onInput={ (e) => onIntervalChange(e, id) }
				/>
				<IconButton
					onClick={ () => console.log(`todo: mute`) }
					iconName={ volume !== 0 ? `Volume` : `VolumeDisabled` }
				/>
				<IconButton
					onClick={ () => console.log(`todo: disable interval`) }
					iconName={ `Clock` }
				/>
			</div>
			<EffectsList
				show={ showEffects }
				effectsList={ effectsList }
				onClose={ () => setShowEffects(false) }
				onDelete={ (effId) => effectHandlers.onDelete(id, effId) }
				onToggle={ (effId) => effectHandlers.onToggle(id, effId) }
			/>
		</div>
	);
}

function PlayButton({ isPlaying, onClick, ...props }) {
	return (
		<button
			className={ `play-button${ isPlaying ? ` active` : `` }` }
			onClick={ onClick }
		>
			{ isPlaying
				? <Play />
				: <Pause />
			}
			<svg className='play-button__progress-bar' viewBox='0 0 100 100' >
				<circle r="55" cx="50" cy="50" fill="transparent" stroke-dasharray="345.543" stroke-dashoffset="0" />
			</svg>
		</button>
	)
}

export default Sound;