import React from 'react';
import { useDrag } from 'react-dnd';
import { DD_TYPES } from './constants.jsx';
import './SidebarSound.css';

/**
 * This is the SceneSidebar's list item that the user can drag onto the scene.
 */
function SidebarSound({ title, path }) {

	const [{ isDragging }, dragRef] = useDrag(() => ({
		type: DD_TYPES.SIDEBAR_SOUND,
		item: {
			title: title,
			path: path
		},
		collect: (monitor) => ({
			isDragging: !!monitor.isDragging(),
		})
	}));

	return (
		<div
			className="sidebar-sound"
			ref={ dragRef }
			style={ { opacity: isDragging ? 0 : 1 } }
		>
			<h3>{ title }</h3>
		</div>
	);
}

export default SidebarSound;
