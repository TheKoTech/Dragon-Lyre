import React from 'react'
import IconButton from '../common/IconButton'

/**
 * A single item of the EffectsList
 * @param {Object} EffectsListItem
 * @param {number} EffectsListItem.name - displayed name
 * @param {function(number)} EffectsListItem.onToggle - called on effect Toggle
 * @param {function(number)} EffectsListItem.onDelete - called on effect Delete
 */
export default function EffectsListItem({ name, onToggle, onDelete, ...props }) {

	function handleDelete(e) {
		e.stopPropagation();
		onDelete();
	}

	return (
		<a className='sound-effects-item' { ...props } onClick={ onToggle }>
			<span>
				{ name }
			</span>
			<IconButton iconName={ `Close` } onClick={ handleDelete } />
		</a>
	)
}
