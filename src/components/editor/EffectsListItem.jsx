import React, { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { ddTypes } from './constants';
import PaddedButton from '../common/PaddedButton';

/**
 * A single item of the EffectsList.
 * @param {Object} EffectsListItem
 * @param {number} EffectsListItem.index
 * @param {string} EffectsListItem.name - displayed name
 * @param {function()} EffectsListItem.onToggle - called on effect Toggle
 * @param {function()} EffectsListItem.onDelete - called on effect Delete
 * @param {function(number, number)} EffectsListItem.onReorder
 */
export default function EffectsListItem({ index, name, onReorder, onToggle, onDelete, ...props }) {

	const ref = useRef(null);

	function handleDelete(e) {
		console.log(e);
		e.stopPropagation();
		onDelete();
	}

	const [, dropRef] = useDrop({
		accept: ddTypes.EDITOR_EFFECT,
		hover: (item, monitor) => {

			if (!ref.current) return;

			const dragIndex = item.currentIndex;
			const hoverIndex = index;

			if (dragIndex === hoverIndex) return;

			// Determine rectangle on screen
			const hoverBoundingRect = ref.current?.getBoundingClientRect();
			// Get vertical middle
			const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
			// Determine mouse position
			const clientOffset = monitor.getClientOffset();
			// Get pixels to the top
			const hoverClientY = clientOffset.y - hoverBoundingRect.top;

			// Only perform the move when the mouse has crossed half of the items height
			// When dragging downwards, only move when the cursor is below 50%
			// When dragging upwards, only move when the cursor is above 50%
			// Dragging downwards.
			if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) return;
			// Dragging upwards
			if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) return;

			// Time to actually perform the action
			onReorder(dragIndex, hoverIndex);

			// Note: we're mutating the monitor item here!
			// Generally it is better to avoid mutations,
			// but it is good here for the sake of performance
			// to avoid expensive index searches.
			item.currentIndex = hoverIndex;
		}
	});

	const [{ isDragging }, dragRef] = useDrag({
		type: ddTypes.EDITOR_EFFECT,
		item: () => ({ currentIndex: index, initialIndex: index }),
		collect: monitor => ({ isDragging: monitor.isDragging() })
	});

	dragRef(dropRef(ref));
	return (
		<a
			className="sound-effects-item"
			onClick={ () => onToggle }
			style={ { opacity: isDragging ? 0 : 1 } }
			ref={ ref }
			{ ...props }
		>
			<span> { name } </span>
			<PaddedButton
				iconName={ `Cross` }
				onClick={ handleDelete }
			/>
		</a>
	);
}