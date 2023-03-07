import React from 'react'
import SettingsItem from './SettingsItem'
import './SettingsWindow.css'

export default function SettingsWindow() {
	return (
		<div className="settings scrollable-y">
			<SettingsItem label={ 'Autosave by default' } />
			<SettingsItem label={ 'Setting 2' } />
			<SettingsItem label={ 'Setting 3' } />
		</div>
	)
}