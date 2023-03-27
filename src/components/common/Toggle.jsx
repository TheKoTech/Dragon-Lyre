import React from 'react'
import './Toggle.css'

/**
 * A toggle control
 * @param {Object} Toggle
 * @param {boolean} Toggle.value
 * @param {function(boolean)} Toggle.onInput
 */
export default function Toggle({ value, onInput, ...props }) {
	return (
		<div className='toggle'>
			<input
				type='checkbox'
				checked={ value }
				onChange={ (e) => onInput(e.target.checked) }
				onKeyDown={ (e) => e.key === `Enter` ? onInput(!value) : undefined }
				{ ...props }
			/>
			<span className='toggle__slider' />
		</div>
	)
}
