import React, { useRef } from 'react'
import { useDrag, useDrop } from 'react-dnd';
import { ddTypes } from './constants'
import IconButton from '../common/IconButton'

/**
 * A single item of the EffectsList
 * @param {Object} EffectsListItem
 * @param {number} EffectsListItem.id
 * @param {number} EffectsListItem.index
 * @param {number} EffectsListItem.name - displayed name
 * @param {function(number)} EffectsListItem.moveEffect
 * @param {function(number)} EffectsListItem.onToggle - called on effect Toggle
 * @param {function(number)} EffectsListItem.onDelete - called on effect Delete
 */
export default function EffectsListItem({ id, index, name, moveEffect, onToggle, onDelete, ...props }) {

	const ref = useRef(null)

	function handleDelete(e) {
		e.stopPropagation();
		onDelete();
	}

	const [, dropRef] = useDrop({
		accept: ddTypes.SOUND_EFFECT,
		collect: monitor => ({
			handlerId: monitor.getHandlerId()
		}),
		hover: (item, monitor) => {
			if (!ref.current) return
			const dragIndex = item.index
			const hoverIndex = index
			// Don't replace items with themselves
			if (dragIndex === hoverIndex) {
				return
			}
			// Determine rectangle on screen
			const hoverBoundingRect = ref.current?.getBoundingClientRect()
			// Get vertical middle
			const hoverMiddleY =
				(hoverBoundingRect.bottom - hoverBoundingRect.top) / 2
			// Determine mouse position
			const clientOffset = monitor.getClientOffset()
			// Get pixels to the top
			const hoverClientY = clientOffset.y - hoverBoundingRect.top
			// Only perform the move when the mouse has crossed half of the items height
			// When dragging downwards, only move when the cursor is below 50%
			// When dragging upwards, only move when the cursor is above 50%
			// Dragging downwards
			if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
				return
			}
			// Dragging upwards
			if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
				return
			}
			// Time to actually perform the action
			moveEffect(dragIndex, hoverIndex)
			// Note: we're mutating the monitor item here!
			// Generally it's better to avoid mutations,
			// but it's good here for the sake of performance
			// to avoid expensive index searches.
			item.index = hoverIndex
		}
	})

	const [{ isDragging }, dragRef] = useDrag({
		type: ddTypes.SOUND_EFFECT,
		item: () => ({ id, index }),
		collect: monitor => ({ isDragging: monitor.isDragging() })
	})

	dragRef(dropRef(ref))
	return (
		<a
			className='sound-effects-item'
			onClick={ onToggle }
			style={ { opacity: isDragging ? 0 : 1 } }
			ref={ ref }
			{ ...props }
		>
			<span>
				{ name }
			</span>
			<IconButton iconName={ `Cross` } onClick={ handleDelete } />
		</a>
	)
}