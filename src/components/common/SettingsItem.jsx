import React from 'react'
// import Slider from './Slider'
import Toggle from './Toggle'
import './SettingsItem.css'

export default function SettingsItem({ label, inputType }) {
	return (
		<div className='settings-item'>
			<label>{ label }</label>
			<Toggle />
		</div>
	)
}
