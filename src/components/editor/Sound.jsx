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


/**
 * @param {Object} Sound
 * @param {number} Sound.id ID of the sound.
 * @param {string} Sound.name The name of the sound.
 * @param {number} Sound.volume
 * @param {number} Sound.minInterval
 * @param {number} Sound.maxInterval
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
 */
function Sound({
	               id,
	               name,
	               volume,
	               minInterval,
	               maxInterval,
	               source,
	               effectsList,
	               onPlayBtn,
	               onTitleChange,
	               onVolumeChange,
	               onIntervalChange,
	               onDeleteBtn,
	               onSoundEnd,
	               onEffectDrop,
	               onEditorSoundOver
               }) {


	// ========================================
	// State
	// ========================================


	/** @type [boolean, Dispatch<SetStateAction<boolean>>] */
	const popupMenuIsShownState = useState(false);
	const [popupMenuIsShown, setPopupMenuIsShown] = popupMenuIsShownState;
	/** @type [boolean, Dispatch<SetStateAction<boolean>>] */
	const paramsTabState = useState(true);
	const [paramsTab, setParamsTab] = paramsTabState;
	/** @type [number, Dispatch<SetStateAction<number>>] */
	const timeToStartSoundState = useState(undefined);
	const [soundStartTime, setSoundStartTime] = timeToStartSoundState;
	
	const [isEditorSoundOver, setIsEditorSoundOver] = useState([false, undefined]);


	// ========================================
	// Hooks
	// ========================================


	const [{ isOver }, dropSidebarRef] = useDrop(() => ({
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
				setIsEditorSoundOver([monitor.isOver(), item.id])
			}
		}
	}));

	useEffect(() => {
		if (isEditorSoundOver[0]) {
			onEditorSoundOver(isEditorSoundOver[1], id);
		}
	}, [isEditorSoundOver[0]]);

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
			<div className="sound-title">
				<input
					type="button"
					value="Play"
					className="sound-play-btn"
					onClick={ () => onPlayBtn(id) }
				/>
				<input
					type="text"
					className="sound-name"
					value={ name }
					onChange={ (e) => onTitleChange(e.target.value, id) }
				/>
				<IconButton iconName={ 'Effects' } onClick={ () => setParamsTab(prevState => !prevState) } />
				<IconButton iconName={ 'Options' } onClick={ () => setPopupMenuIsShown(true) } />
			</div>
			<PopupMenu
				show={ popupMenuIsShown }
				onClickOutside={ () => setPopupMenuIsShown(false) }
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
			{ paramsTab ? (
				<div className="sound-parameters">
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
				</div>
			) : (
				<EffectsList
					effectsList={ effectsList }
				/>
			)
			}
		</div>
	);
}

export default Sound;