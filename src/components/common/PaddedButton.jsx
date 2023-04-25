import React, { useRef } from 'react';
import * as Icons from '../../assets/icons';
import './PaddedButton.css';
import { Tooltip } from './Tooltip';
import { useHotkey } from '../../hooks/useHotkey.tsx'

/**
 * 
 * @param {object} IconButton
 * @param {string} [IconButton.iconName] - name of the icon from the icons.js file
 * @param {string} [IconButton.label] - visible label for the icon
 * @param {string} [IconButton.tooltip] - the text of the tooltip
 * @param {string} [IconButton.tooltipDirection] - one of: `top`, `right`, `bottom`, `left`
 * @param {boolean} [IconButton.active]
 * @param {React.MouseEventHandler} [IconButton.onClick]
 * @param {string} [IconButton.className]
 * @returns 
 */
function PaddedButton({ iconName, label, active, tooltip, tooltipDirection, onClick, className }) {
	const Icon = Icons[iconName] || undefined;

	const ref = useRef(null);
	useHotkey(
		[{ key: `Space` }, { key: `Enter` }],
		() => document.activeElement === ref?.current && onClick()
	)

	return (
		<Tooltip
			tooltip={ tooltip }
			tooltipDirection={ tooltipDirection }
			onClick={ onClick }
			className={ `padded-button ${ className ?? `` }${ active ? ` active` : `` }` }
		>
			<div
				ref={ ref }
				className="padded-button__content"
				tabIndex={ 0 }
			>
				{ Icon ? <Icon /> : null }
				{ label ? <label>{ label }</label> : '' }
			</div>
		</Tooltip>
	);
}

export default PaddedButton;