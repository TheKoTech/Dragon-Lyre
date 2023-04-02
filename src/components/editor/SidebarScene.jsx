import React from 'react';
import { useDrag } from 'react-dnd';
import './SidebarEffect.css';

import { ddTypes } from './constants.js';

export default function SidebarScene({ name }) {

	const [{ isDragging }, dragRef] = useDrag(() => ({
		type: ddTypes.SIDEBAR_SCENE,
		item: { name: name },
		collect: monitor => ({
			isDragging: monitor.isDragging()
		})
	}));

	return (
		<div
			className="sidebar-scene"
			style={ { opacity: isDragging ? .4 : 1 } }
			ref={ dragRef }
		>
			{ name }
		</div>
	);
}
