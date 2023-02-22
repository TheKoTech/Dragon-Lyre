import React from 'react';
import { useDrag } from 'react-dnd';
import './SidebarSound.css';
import { DD_TYPES } from './constants.jsx';

/**
 * The SidebarSound is the SceneSidebar's list item that the user should be able to drag into the scene.
 */
function SidebarSound({ title}) {

	const [{ isDragging }, dragRef] = useDrag(() => ({
		type: DD_TYPES.SIDEBAR_SOUND,
		collect: (monitor) => ({
			isDragging: !!monitor.isDragging()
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
