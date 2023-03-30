import React, { useState } from 'react';
import { useDrag } from 'react-dnd';
import './SidebarSound.css';

import { ddTypes } from './constants.js';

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
function SidebarSound({
	                      name,
	                      extension,
	                      tags,
	                      sidebarSoundHandlers
                      }) {

	const [isPlaying, setIsPlaying] = useState(false);

	const [{ isDragging }, dragRef] = useDrag(() => ({
		type: ddTypes.SIDEBAR_SOUND,
		item: {
			name: name,
			extension: extension
		},
		collect: (monitor) => ({
			isDragging: monitor.isDragging(),
		})
	}));

	const handlePlay = () => {
		if (isPlaying) {
			sidebarSoundHandlers.onOnetimeSoundStop();
		} else {
			sidebarSoundHandlers.onOnetimeSoundStart(`${name}.${extension}`);
		}
		setIsPlaying(ip => !ip);
	};

	return (
		<div
			className={ `sidebar-sound` }
			ref={ dragRef }
			style={ { opacity: isDragging ? 0 : 1, outline: isPlaying ? `3px solid var(--clr-blue)` : `` } }
			onClick={ handlePlay }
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
