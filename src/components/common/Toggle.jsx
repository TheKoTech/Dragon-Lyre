import React from 'react'
import './Toggle.css'

export default function Toggle() {
	return (
		<div className='toggle'>
			<input
				type='checkbox'
				onChange={ (e) => console.log(e.target.checked) }
			/>
			<span className='slider' />
		</div>
	)
}
