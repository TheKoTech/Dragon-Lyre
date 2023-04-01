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
import { Pause, Play } from '../../assets/icons';


/**
 * @param {Object} Sound
 * @param {number} Sound.id
 * @param {string} Sound.name
 * @param {number} Sound.volume
 * @param {number} Sound.minInterval
 * @param {number} Sound.maxInterval
 * @param {boolean} Sound.isPlaying
 * @param {CardEffectParameters[]} Sound.effectsList
 * @param {function(id: number)} Sound.onPlayButtonClick
 * @param {function(id: number, value: string)} Sound.onNameChange
 * @param {function(id: number, value: number)} Sound.onVolumeChange
 * @param {function(id: number, value: number[])} Sound.onIntervalChange
 * @param {function(id: number)} Sound.onDuplicateButtonClick
 * @param {function(id: number)} Sound.onDeleteButtonClick
 * @param {function(id: number, effectName: string)} Sound.onEffectDrop
 * @param {function(sourceId: number, destinationId: number)} Sound.onEditorSoundOver
 * @param {Object} Sound.effectHandlers
 * @param {function(number, number)} Sound.effectHandlers.onDelete
 * @param {function(number, number)} Sound.effectHandlers.onToggle
 * @param {function(number, number)} Sound.effectHandlers.onReorder
 */
function Sound({
	id,
	name,
	volume,
	duration,
	unpauseTime,
	unpauseProgress,
	isFinished,
	minInterval,
	maxInterval,
	isPlaying,
	effectsList,
	onPlayButtonClick,
	onNameChange,
	onVolumeChange,
	onIntervalChange,
	onDuplicateButtonClick,
	onDeleteButtonClick,
	onEffectDrop,
	onEditorSoundOver,
	effectHandlers
}) {

	const intervalTypes = [`single`, `double`, `disabled`];


	// ========================================
	// State
	// ========================================


	const [popupShown, setPopupShown] = useState(false);
	const [effectsShown, setEffectsShown] = useState(false);
	/** Defines if another sound from Editor is over the current one, and the soundOver ID. */
	const [soundsReorderData, setSoundsReorderData] = useState({ isOver: false, id: undefined });
	const [isMuted, setIsMuted] = useState(false);
	const [unmuteVolume, setUnmuteVolume] = useState(volume);
	const [intervalType, setIntervalType] = useState(0);
	const [cachedInterval, setCachedInterval] = useState([minInterval, maxInterval]);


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
				setSoundsReorderData({ isOver: monitor.isOver(), id: item.id });
			}
		}
	}));

	useEffect(() => {
		if (soundsReorderData.isOver) {
			onEditorSoundOver(soundsReorderData.id, id);
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [soundsReorderData.isOver]);


	// ========================================
	// Handlers
	// ========================================


	const handleVolumeChange = (value) => {
		setIsMuted(false)
		setUnmuteVolume(value)
		onVolumeChange(id, value)
	}

	const handleMute = () => {
		onVolumeChange(id, isMuted ? unmuteVolume : 0)
		setIsMuted(m => !m)
	}

	const handleIntervalType = () => {
		setIntervalType(it => (it + 1) % intervalTypes.length)
		const type = intervalTypes.at(intervalType + 1)

		if (type === `single`) onIntervalChange(id, [0, cachedInterval[1]])
		if (type === `double`) onIntervalChange(id, cachedInterval)
		if (type === `disabled`) onIntervalChange(id, [0, 0])
	}

	const handleIntervalChange = (value) => {
		if (intervalTypes[intervalType] === `double`) {

			setCachedInterval(value)
			onIntervalChange(id, value)

		} else {

			setIntervalType(0)
			setCachedInterval(ci => [
				ci[0] < value ? ci[0] : 0,
				value
			])
			onIntervalChange(id, [0, value])

		}

		// if (intervalTypes[intervalType] === `disabled`) {
		// 	onIntervalChange(id, [0, 0])
		// }
	}


	// ========================================
	// Render
	// ========================================

	return (
		<div className="sound"
			ref={ (el) => { dropSidebarRef(el); dropEditorRef(el); } }
			style={ { opacity: isDragging ? 0 : null } }
		>
			<div className="sound__drag-area" ref={ dragRef } />
			<div className="sound__title">
				<input
					type="text"
					value={ name }
					onChange={ (e) => onNameChange(id, e.target.value) }
				/>
				<IconButton iconName={ 'Effects' } onClick={ () => setEffectsShown(true) } />
				<IconButton iconName={ 'Options' } onClick={ () => setPopupShown(true) } />
			</div>
			<PopupMenu
				show={ popupShown }
				onClickOutside={ () => setPopupShown(false) }
			>
				<PopupMenuItem
					text={ `Duplicate` }
					onClick={ () => onDuplicateButtonClick(id) }
				/>
				<PopupMenuItem
					text={ `Delete` }
					onClick={ () => onDeleteButtonClick(id) }
				/>
			</PopupMenu>
			<div className="sound__params">
				<PlayButton
					isPlaying={ isPlaying }
					onClick={ () => onPlayButtonClick(id) }
					duration={ duration }
					unpauseTime={ unpauseTime }
					unpauseProgress={ unpauseProgress }
					isFinished={ isFinished }
				/>
				<Slider
					value={ isMuted ? 0 : volume }
					tooltip={ `${ Math.round(volume * 100) }` }
					min={ 0.0 }
					max={ 1.0 }
					step={ 0.01 }
					onInput={ handleVolumeChange }
				/>
				{ intervalTypes[intervalType] === `single` || intervalTypes[intervalType] === `disabled`
					?
					<Slider
						value={ intervalTypes[intervalType] !== `disabled` ? cachedInterval[1] : 0 }
						tooltip={ `${ maxInterval }s` }
						min={ 0 }
						max={ 60 }
						step={ 1 }
						onInput={ handleIntervalChange }
					/>
					: null }
				{ intervalTypes[intervalType] === `double`
					?
					<DoubleSlider
						min={ 0 }
						max={ 60 }
						step={ 1 }
						value={ cachedInterval }
						onInput={ handleIntervalChange }
					/>
					: null }
				<IconButton
					iconName={ isMuted ? `VolumeDisabled` : `Volume` }
					tooltip={ isMuted ? `Unmute` : `Mute` }
					onClick={ handleMute }
				/>
				<IconButton
					iconName={ intervalTypes[intervalType] !== `disabled` ? `Clock` : `ClockDisabled` }
					tooltip={ `Change to ${ intervalTypes.at(intervalType + 1) }` }
					onClick={ handleIntervalType }
				/>
			</div>
			<EffectsList
				show={ effectsShown }
				effects={ effectsList }
				onClose={ () => setEffectsShown(false) }
				onDelete={ (effectID) => effectHandlers.onDelete(id, effectID) }
				onToggle={ (effectId) => effectHandlers.onToggle(id, effectId) }
				onReorder={ (item) => effectHandlers.onReorder(id, item) }
			/>
		</div>
	);
}

function PlayButton({ duration, isFinished, unpauseProgress, isPlaying, onClick }) {

	const animDuration = Math.floor(duration - duration * unpauseProgress)

	console.log(animDuration, unpauseProgress)

	return (
		<button
			className={ `play-button${ isPlaying ? ` active` : `` }` }
			onClick={ onClick }
		>
			{ isPlaying
				? <>
					<Pause />
					<svg
						className={ `play-button__progress-bar${ isFinished ? ` yellow` : `` }` }
						viewBox='0 0 100 100'
						style={ {
							[`--progress`]: unpauseProgress,
							[`--duration`]: `${ animDuration }ms`,
							animationName: !isFinished ? `progress-bar` : `progress-bar-backwards`
						} }
					>
						<circle r="55" cx="50" cy="50" fill="transparent" />
					</svg>
				</>
				: <Play />
			}
		</button>
	)
}

export default Sound;