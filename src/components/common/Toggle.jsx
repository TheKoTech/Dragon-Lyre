import React from 'react'
import './Toggle.css'

export default function Toggle({ value, onInput, ...props }) {
	return (
		<div className='toggle'>
			<input
				type='checkbox'
				checked={ value }
				onChange={ onInput }
				{ ...props }
			/>
			<span className='slider' />
		</div>
	)
}
