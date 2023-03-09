import React, { useState, useEffect } from 'react'
import SettingsItem from './SettingsItem'
import './SettingsWindow.css'


export default function SettingsWindow({ onSaveQueued }) {

	/** A temporary object to render the settings list 
	 * // todo: load from a file
	*/
	const [settings, setSettings] = useState([
		{
			name: `autosaveByDefault`,
			label: `Autosave by default`,
			value: true,
			inputType: `Toggle`,
		},
		{
			name: `rememberPosition`,
			label: `Remember window position`,
			value: false,
			inputType: `Toggle`,
		},
		{
			name: `sliderSetting`,
			label: `A slider setting`,
			value: 61,
			inputType: `Slider`,
		},
		// {
		// 	name: `numberSetting`,
		// 	label: `A number setting`,
		// 	value: 66,
		// 	inputType: `Number`,
		// },
		// {
		// 	name: `textSetting`,
		// 	label: `A text setting`,
		// 	value: `Haha this is a setting LOL`,
		// 	inputType: `Text`,
		// },
	]);



	// const [saveTimeout, setSaveTimeout] = useState();
	const [isMouseDown, setIsMouseDown] = useState(false);
	const [isSaveQueued, setIsSaveQueued] = useState(false);

	/**
	 * Saves the `value` in the settings file as `settingName`.
	 * todo: write into a file
	 * @param {any} newValue the value of the 
	 * @param {string} settingName the name by which the value will be saved
	 */
	const handleInput = (newValue, settingName) => {

		setSettings(prevSettings =>
			prevSettings.map((setting) =>
				setting.name === settingName
					? ({ ...setting, value: newValue })
					: setting
			)
		);

		setIsSaveQueued(true)
	}

	useEffect(() => {
		if (isSaveQueued && !isMouseDown) {
			onSaveQueued(settings)
			setIsSaveQueued(false)
		}
	}, [isMouseDown, settings]);

	return (
		<div className="settings scrollable-y">
			{ settings.map((props, i) => {
				return (
					<SettingsItem
						key={ i }
						{ ...props }
						onInput={ handleInput }
						onMouseUp={ () => setIsMouseDown(false) }
						onMouseDown={ () => setIsMouseDown(true) }
					/>)
			}
			) }
		</div>
	)
}