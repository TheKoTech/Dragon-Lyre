import React, { useEffect, useRef } from 'react'
import IconButton from '../common/IconButton'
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
export default function EffectsList({ effectsList = [], show, onClose, onToggle, onDelete }) {
	/** used to autofocus on component render */
	const ref = useRef();
	useEffect(() => {
		ref.current && ref.current.focus()
	}, [show]);
	
	return show ? (
		<div className='sound-effects' tabIndex={ 0 } ref={ ref }>
			<span className="sound-effects__title">
				<h4>Title</h4>
				<IconButton iconName={ `Cross` } onClick={ onClose } />
			</span>
			<div className='sound-effects__list scrollable-y'>
				{ effectsList.map(effect =>
					<EffectsListItem
						key={ effect.id }
						name={ effect.name }
						onDelete={ () => onDelete(effect.id) }
						onToggle={ () => onToggle(effect.id) }
					/>
				) }
			</div>
		</div>
	) : null;
}