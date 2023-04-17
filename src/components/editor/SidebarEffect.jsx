import React from 'react';
import { useDrag } from 'react-dnd';
import './SidebarEffect.css';

import { ddTypes } from './constants.js';

export default function SidebarEffect({ name, effect }) {

	const [{ isDragging }, dragRef] = useDrag(() => ({
		type: ddTypes.SIDEBAR_EFFECT,
		item: effect,
		collect: monitor => ({
			isDragging: monitor.isDragging()
		})
	}), [effect]);

	return (
		<div
			className="sidebar-effect"
			style={ { opacity: isDragging ? .4 : 1 } }
			ref={ dragRef }
		>
			{ name }
		</div>
	);
}
