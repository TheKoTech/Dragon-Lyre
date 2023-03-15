import React, { useEffect, useState } from 'react';
import { useDrop } from 'react-dnd';
import './Sound.css';
import 'react-range-slider-input/dist/style.css';

import Slider from '../common/Slider';
import PopupMenu from '../common/PopupMenu';
import IconButton from '../common/IconButton';
import EffectsList from './EffectsList';
import DoubleSlider from '../common/DoubleSlider';
import PopupMenuItem from '../common/PopupMenuItem';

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
	               onEffectDrop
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


	// ========================================
	// Hooks
	// ========================================


	const [, dropRef] = useDrop(() => ({
		accept: ddTypes.SIDEBAR_EFFECT,
		drop: effect => {
			onEffectDrop(id, effect.name);
		}
	}), [onEffectDrop]);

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
		<div className="sound" ref={ dropRef }>
			<div className="sound-name">
				<input
					type="button"
					value="Play"
					onClick={ () => onPlayBtn(id) }
				/>
				<input
					type="text"
					value={ name }
					onChange={ (e) => onTitleChange(e.target.value, id) }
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