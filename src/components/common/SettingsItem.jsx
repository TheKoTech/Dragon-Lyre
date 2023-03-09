import React, { useState } from 'react'
import './SettingsItem.css'
import InputTypes from './InputTypes'

export default function SettingsItem({ label, value, inputType, name, onInput, ...props }) {

	const Input = InputTypes[inputType]

	const handleInput = (e) => {
		onInput(inputType === `Toggle` ? e.target.checked : e.target.value, name)
	}

	return (
		<div className='settings-item'>
			<label>{ label }</label>
			<Input
				value={ value }
				onInput={ handleInput }
				{ ...props }
			/>
		</div>
	)
}
