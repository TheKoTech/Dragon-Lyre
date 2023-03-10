import React from 'react'
import './SettingsItem.css'
import InputTypes from './InputTypes'

export default function SettingsItem({ label, value, inputType, name, onInput, onFocus, onBlur, ...props }) {

	const handleInput = (e) => {
		onInput(inputType === `Toggle` ? e.target.checked : e.target.value, name)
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
						onChange={ handleInput }
						onBlur={ onBlur }
						onFocus={ onFocus }
						{ ...props }
					/>
				)
			}
		</div>
	)
}