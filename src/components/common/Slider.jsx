import React, { useState } from 'react'
import './Slider.css'


export default function Slider({ value, onInput, min = 0, max = 100, lazyUpdate = false, ...props }) {

	const [isSliding, setIsSliding] = useState(false);

	// todo: fix the lazyUpdate prop. Currently it prevents the component from updating.
	const handleInput = (e) => !lazyUpdate ? onInput(e) : null;
	const handleMouseUp = (e) => lazyUpdate ? onInput(e) : null;

	return (
		<div className='slider-container'>
			<span className='slider-track'>
				<span className='slider-track-fill' style={ { right: `${ ((max - value) - min) / max * 100 }%` } }></span>
			</span>
			<div className='slider-input-container'>
				<input
					className='slider'
					type='range'
					min={ min }
					max={ max }
					value={ value }
					onChange={ handleInput }
					draggable={ false }
					onMouseUp={ handleMouseUp }
					{ ...props }
				/>
			</div>
			<div className='slider-handle-container'>
				<span
					className='slider-handle'
					style={ { left: `${ (value - min) / max * 100 }%` } }
				/>
			</div>
		</div>
	);
}
