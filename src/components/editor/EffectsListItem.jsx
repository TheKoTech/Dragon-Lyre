import React from 'react'
import IconButton from '../common/IconButton'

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
