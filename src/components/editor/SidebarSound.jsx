import React from 'react';
import { useDrag } from 'react-dnd';
import { ddTypes } from './constants.jsx';
import './SidebarSound.css';

function Tag({ label, color }) {
	return (
		<div className={ `tag tag--${ color }` }>
			{ label }
		</div>
	);
}

/**
 * This is the SceneSidebar's list item the user can drag onto the scene.
 */
function SidebarSound({ name, extension, tags }) {

	const [{ isDragging }, dragRef] = useDrag(() => ({
		type: ddTypes.SIDEBAR_SOUND,
		item: {
			name: name,
			extension: extension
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
			<h3>{ name }</h3>
			{
				tags ? (
					<div className="sidebar-sound__tags">
						{ tags.map((tag, i) =>
							<Tag key={ i } { ...tag } />)
						}
					</div>
				) : null
			}
		</div>
	);
}

export default SidebarSound;
