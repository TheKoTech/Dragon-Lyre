import React, { useEffect, useState } from 'react';
import './Sound.css';
import 'react-range-slider-input/dist/style.css';

import Slider from '../common/Slider';
import PopupMenu from '../common/PopupMenu';
import PaddedButton from '../common/PaddedButton';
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
 * @param {CardEffectParameters[]} Sound.effects
 */
function Sound({
	id,
	name,
	volume,
	minInterval,
	maxInterval,
	isPlaying,
	effects,
	onEditorSoundOver,
	soundHandlers
}) {

	const intervalTypes = [`double`, `single`, `disabled`];
	const initialIntervalType = minInterval !== maxInterval ? 0 : maxInterval !== 0 ? 1 : 2;


	// ========================================
	// State
	// ========================================


	const [popupShown, setPopupShown] = useState(false);
	const [effectsShown, setEffectsShown] = useState(false);
	/** Defines if another sound from the Editor is over the current one, and the soundOver ID. */
	const [soundsReorderData, setSoundsReorderData] = useState({ isOver: false, id: undefined });
	const [isMuted, setIsMuted] = useState(false);
	const [unmuteVolume, setUnmuteVolume] = useState(volume);
	const [intervalType, setIntervalType] = useState(initialIntervalType);
	const [interval, setInterval] = useState([minInterval, maxInterval]);


	// ========================================
	// Hooks
	// ========================================


	const [, dropSidebarRef] = useDrop(() => ({
		accept: ddTypes.SIDEBAR_EFFECT,
		drop: effect => {
			soundHandlers.onEffectCreate(id, effect.name);
		}
	}), [soundHandlers.onEffectCreate]);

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
	}, [soundsReorderData.isOver]);


	// ========================================
	// Handlers
	// ========================================


	const handleVolumeChange = (value) => {
		setIsMuted(false);
		setUnmuteVolume(value);
		soundHandlers.onSoundVolumeChange(id, value);
	};

	const handleMute = () => {
		soundHandlers.onSoundVolumeChange(id, isMuted ? unmuteVolume : 0);
		setIsMuted(m => !m);
	};

	const handleIntervalType = () => {
		setIntervalType(it => (it + 1) % intervalTypes.length);
		const type = intervalTypes[(intervalType + 1) % intervalTypes.length];

		if (type === `single`) {
			soundHandlers.onSoundIntervalChange(id, interval[1], interval[1]);
		}
		if (type === `double`) {
			soundHandlers.onSoundIntervalChange(id, interval[0], interval[1]);
		}
		if (type === `disabled`) {
			soundHandlers.onSoundIntervalChange(id, 0, 0);
		}
	};

	const handleIntervalChange = (value) => {
		if (intervalTypes[intervalType] === `double`) {
			setInterval(value);
			soundHandlers.onSoundIntervalChange(id, value[0], value[1]);
		}
		if (intervalTypes[intervalType] === `single`) {
			setIntervalType(0);
			setInterval(prevInterval => [
				prevInterval[0] < value ? prevInterval[0] : value,
				value
			]);
			soundHandlers.onSoundIntervalChange(id, value, value);
		}
	};


	// ========================================
	// Render
	// ========================================


	return (
		<div className="sound"
			ref={ (el) => {
				dropSidebarRef(el);
				dropEditorRef(el);
			} }
			style={ { opacity: isDragging ? 0 : null } }
		>
			<div className="sound__drag-area" ref={ dragRef } />
			<div className="sound__title">
				<input
					type="text"
					value={ name }
					onChange={ (e) => soundHandlers.onSoundNameChange(id, e.target.value) }
				/>
				<PaddedButton iconName={ 'Effects' } onClick={ () => setEffectsShown(true) } />
				<PaddedButton iconName={ 'Options' } onClick={ () => setPopupShown(true) } />
			</div>
			<PopupMenu
				show={ popupShown }
				onClickOutside={ () => setPopupShown(false) }
			>
				<PopupMenuItem
					text={ `Duplicate` }
					onClick={ () => {
						setPopupShown(false);
						soundHandlers.onSoundDuplicate(id);
					} }
				/>
				<PopupMenuItem
					text={ `Delete` }
					onClick={ () => {
						setPopupShown(false);
						soundHandlers.onSoundDelete(id)
					} }
				/>
			</PopupMenu>
			<div className="sound__params">
				<PlayButton
					isPlaying={ isPlaying }
					onClick={ () => soundHandlers.onSoundPlay(id) }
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
						value={ intervalTypes[intervalType] !== `disabled` ? interval[1] : 0 }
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
						value={ interval }
						onInput={ handleIntervalChange }
					/>
					: null }
				<PaddedButton
					iconName={ isMuted ? `VolumeDisabled` : `Volume` }
					tooltip={ isMuted ? `Unmute` : `Mute` }
					onClick={ handleMute }
				/>
				<PaddedButton
					iconName={ intervalTypes[intervalType] !== `disabled` ? `Clock` : `ClockDisabled` }
					tooltip={ `Change to ${ intervalTypes[(intervalType + 1) % intervalTypes.length] }` }
					onClick={ handleIntervalType }
				/>
			</div>
			<EffectsList
				show={ effectsShown }
				effects={ effects }
				onClose={ () => setEffectsShown(false) }
				onDelete={ (effectId) => soundHandlers.onEffectDelete(id, effectId) }
				onToggle={ (effectId) => soundHandlers.onEffectToggle(id, effectId) }
				onReorder={ (indices) => soundHandlers.onEffectMove(id, indices) }
			/>
		</div>
	);
}

function PlayButton({ isPlaying, onClick }) {
	return (
		<button
			className={ `play-button${ isPlaying ? ` active` : `` }` }
			onClick={ onClick }
		>
			{ isPlaying
				? <Pause />
				: <Play />
				? <Pause />
				: <Play />
			}
			<svg className="play-button__progress-bar" viewBox="0 0 100 100">
				<circle r="55" cx="50" cy="50" fill="transparent" strokeDasharray="345.575" strokeDashoffset="0" />
				<circle r="55" cx="50" cy="50" fill="transparent" strokeDasharray="345.575" strokeDashoffset="0" />
			</svg>
		</button>
	);
}

export default Sound;