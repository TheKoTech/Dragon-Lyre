import React from 'react'
import './SettingsItem.css'
import InputTypes from './InputTypes'

export default function SettingsItem({ label, value, inputType, name, onInput, onFocus, onBlur, ...props }) {

	const handleInput = (value) => {
		onInput(inputType === `Toggle` ? value : value, name)
	}

	const Input = InputTypes[inputType]

	return (
		<div className='settings-item'>
			<label>{ label }</label>
			{ Input !== undefined ? (
				<Input
					value={ value }
					onInput={ handleInput }
					{ ...props }
				/>)
				: (
					<input
						type={ `${ inputType.toLowerCase() }` }
						value={ value }
						onChange={ (e) => handleInput(e.target.value) }
						onBlur={ onBlur }
						onFocus={ onFocus }
						{ ...props }
					/>
				)
			}
		</div>
	)
}