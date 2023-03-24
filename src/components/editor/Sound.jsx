import React, { useEffect, useState } from 'react';
import './Sound.css';
import 'react-range-slider-input/dist/style.css';

import Slider from '../common/Slider';
import PopupMenu from '../common/PopupMenu';
import IconButton from '../common/IconButton';
import EffectsList from './EffectsList';
import DoubleSlider from '../common/DoubleSlider';
import PopupMenuItem from '../common/PopupMenuItem';

import { useDrop, useDrag } from 'react-dnd';
import { ddTypes } from './constants.js';


/**
 * @param {Object} Sound
 * @param {number} Sound.id
 * @param {string} Sound.name
 * @param {number} Sound.volume
 * @param {number} Sound.minInterval
 * @param {number} Sound.maxInterval
 * @param {NodeEffectParameters[]} Sound.effectsList
 * @param {function(id: number)} Sound.onPlayButtonClick
 * @param {function(id: number, value: string)} Sound.onNameChange
 * @param {function(id: number, value: number)} Sound.onVolumeChange
 * @param {function(id: number, value: number[])} Sound.onIntervalChange
 * @param {function(id: number)} Sound.onDeleteButtonClick
 * @param {function(id: number, effectName: string)} Sound.onEffectDrop
 * @param {function(sourceId: number, destinationId: number)} Sound.onEditorSoundOver
 */
function Sound({
	               id,
	               name,
	               volume,
	               minInterval,
	               maxInterval,
	               effectsList,
	               onPlayButtonClick,
	               onNameChange,
	               onVolumeChange,
	               onIntervalChange,
	               onDeleteButtonClick,
	               onEffectDrop,
	               onEditorSoundOver
               }) {


	// ========================================
	// State
	// ========================================


	const [popupMenuIsShown, setPopupMenuIsShown] = useState(false);
	const [paramsTab, setParamsTab] = useState(true);
	const [isEditorSoundOver, setIsEditorSoundOver] = useState([false, undefined]);


	// ========================================
	// Hooks
	// ========================================


	const [, dropSidebarRef] = useDrop(() => ({
		accept: ddTypes.SIDEBAR_EFFECT,
		drop: effect => {
			onEffectDrop(id, effect.name);
		}
	}), [onEffectDrop]);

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
				setIsEditorSoundOver([monitor.isOver(), item.id]);
			}
		}
	}));

	useEffect(() => {
		if (isEditorSoundOver[0]) {
			onEditorSoundOver(isEditorSoundOver[1], id);
		}
	}, [isEditorSoundOver[0]]);


	// ========================================
	// Render
	// ========================================


	return (
		<div className="sound" ref={ (el) => {
			dropSidebarRef(el);
			dropEditorRef(el);
		} } style={ { opacity: isDragging ? 0 : null } }>
			<div className="sound__drag-area" ref={ dragRef }/>
			<div className="sound-title">
				<input
					type="button"
					value="Play"
					className="sound-play-btn"
					onClick={ () => onPlayButtonClick(id) }
				/>
				<input
					type="text"
					className="sound-name"
					value={ name }
					onChange={ (e) => onNameChange(id, e.target.value) }
				/>
				<IconButton iconName={ 'Effects' } onClick={ () => setParamsTab(prevState => !prevState) }/>
				<IconButton iconName={ 'Options' } onClick={ () => setPopupMenuIsShown(true) }/>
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
					onClick={ () => onDeleteButtonClick(id) }
				/>
			</PopupMenu>
			{ paramsTab ? (
				<div className="sound-parameters">
					<Slider
						value={ volume }
						min={ 0.0 }
						max={ 1.0 }
						step={ 0.01 }
						onInput={ (e) => onVolumeChange(id, e) }
					/>
					<DoubleSlider
						min={ 0 }
						max={ 60 }
						step={ 1 }
						value={ [minInterval, maxInterval] }
						onInput={ (e) => onIntervalChange(id, e) }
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