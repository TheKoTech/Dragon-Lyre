import React, { useState } from 'react'
import './Slider.css'

/**
 * A slider control
 * @param {Object} Slider
 * @param {number} Slider.value
 * @param {function(number)} Slider.onInput
 */
export default function Slider({ value, onInput, min = 0, max = 100, ...props }) {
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
					onChange={ (e) => onInput(+e.target.value) }
					draggable={ false }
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
