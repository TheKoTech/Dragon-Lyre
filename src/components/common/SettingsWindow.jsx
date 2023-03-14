import React, { useState, useEffect } from 'react'
import SettingsItem from './SettingsItem'
import './SettingsWindow.css'


export default function SettingsWindow({ initialSettings, onSaveQueued }) {

	/** This stores input values, not actual settings. This additional layer of state is requried to avoid rapid write file requests. */
	const [settings, setSettings] = useState([]);

	const [isMouseDown, setIsMouseDown] = useState(false);
	const [isSaveQueued, setIsSaveQueued] = useState(false);
	const [isFocusedOnInput, setIsFocusedOnInput] = useState(false);

	/**
	 * Saves the value in the settings file as `settingName`.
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

		setIsSaveQueued(true);
	}

	useEffect(() => {
		if (isSaveQueued && !isMouseDown && !isFocusedOnInput) {
			onSaveQueued(settings);
			setIsSaveQueued(false);
		}
	}, [isMouseDown, isFocusedOnInput, settings]);

	useEffect(() => {
		setSettings(initialSettings);
	}, []);

	useEffect(() => {
		return () => {
			if (isSaveQueued) {
				onSaveQueued(settings);
			}
		}
	}, [isSaveQueued, settings]);

	return (
		<div className="settings scrollable-y">
			{ settings.map((props, i) => {
				return (
					<SettingsItem
						key={ i }
						{ ...props }
						onInput={ handleInput }
						onMouseUp={ () => {
							if (props.inputType !== `Text` && props.inputType !== `Number`) {
								setIsMouseDown(false)
							}
						} }
						onMouseDown={ () => {
							if (props.inputType !== `Text` && props.inputType !== `Number`) {
								setIsMouseDown(true)
							}
						} }
						onBlur={ () => {
							if (props.inputType === `Text` || props.inputType === `Number`) {
								setIsFocusedOnInput(false)
							}
						} }
						onFocus={ () => {
							if (props.inputType === `Text` || props.inputType === `Number`) {
								setIsFocusedOnInput(true)
							}
						} }
					/>)
			}
			) }
		</div>
	)
}