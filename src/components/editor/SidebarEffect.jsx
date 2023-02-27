import React from 'react'
import { useDrag } from 'react-dnd';
import { DD_TYPES } from './constants.jsx';
import './SidebarEffect.css'

export default function SidebarEffect({ name, effect, ...props }) {

	const [{ isDragging }, dragRef] = useDrag(() => ({
		type: DD_TYPES.SIDEBAR_EFFECT,
		item: effect,
		collect: monitor => ({
			isDragging: monitor.isDragging()
		})
	}))

	return (
		<div
			className='sidebar-effect' { ...props }
			style={{opacity: isDragging ? .4 : 1}}
			ref={ dragRef }
		>
			{ name }
		</div>
	)
}
