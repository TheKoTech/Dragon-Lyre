import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useDrop } from 'react-dnd';
import IconButton from '../common/IconButton'
import { ddTypes } from './constants';
import './EffectsList.css'
import EffectsListItem from './EffectsListItem'

/**
 * The window containing all the effects of a Sound.
 * @param {Object} EffectsList
 * @param {CardEffectParameters[] | undefined} EffectsList.effectsList effects to render
 * @param {function()} EffectsList.onClose 
 * @param {function(number)} EffectsList.onToggle
 * @param {function(number)} EffectsList.onDelete
 */
export default function EffectsList({ effectsList: effects = [], show, onClose, onToggle, onDelete }) {

	const [renderedEffects, setRenderedEffects] = useState(effects);

	useEffect(() => {
		setRenderedEffects(effects)
	}, [effects]);

	const [, dropRef] = useDrop({
		accept: ddTypes.SOUND_EFFECT
	})

	/** Used to autofocus on component render */
	const focusRef = useRef();
	useEffect(() => {
		focusRef.current && focusRef.current.focus()
	}, [show]);


	const handleReorder = useCallback((dragIndex, hoverIndex) => {
		setRenderedEffects(re => {
			
		})
	})


	return show ? (
		<div
			className='sound-effects'
			tabIndex={ 0 }
			ref={ el => {
				focusRef.current = el;
				dropRef(el)
			} }
		>
			<span className="sound-effects__title">
				<h4>Title</h4>
				<IconButton iconName={ `Cross` } onClick={ onClose } />
			</span>
			<div className='sound-effects__list scrollable-y'>
				{ renderedEffects.map((effect, index) =>
					<EffectsListItem
						key={ effect.id }
						id={ effect.id }
						index={ index }
						name={ effect.name }
						onDelete={ () => onDelete(effect.id) }
						onToggle={ () => onToggle(effect.id) }
						moveEffect={ handleReorder }
					/>
				) }
			</div>
		</div>
	) : null;
}