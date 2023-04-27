import React, { useRef } from 'react';
import * as Icons from '../../assets/icons';
import './PaddedButton.css';
import { Tooltip } from './Tooltip';
import { useLocalHotkey } from '../../hooks/useLocalHotkey.tsx';

/**
 * @param {object} IconButton
 * @param {string} [IconButton.iconName] - name of the icon from the icons.js file
 * @param {string} [IconButton.label] - visible label for the icon
 * @param {string} [IconButton.tooltip] - the text of the tooltip
 * @param {string} [IconButton.tooltipDirection] - one of: `top`, `right`, `bottom`, `left`
 * @param {boolean} [IconButton.active]
 * @param {React.MouseEventHandler} [IconButton.onClick]
 * @param {string} [IconButton.className]
 * @returns  */
function PaddedButton({
	iconName,
	label,
	active,
	tooltip,
	tooltipDirection,
	onClick,
	className
}) {
	const Icon = Icons[iconName] || undefined;

	const ref = useRef(null);
	const handler = useLocalHotkey(
		[{ key: `Space` }, { key: `Enter` }],
		() => ref?.current && onClick()
	);

	return (
		<Tooltip
			tooltip={tooltip}
			tooltipDirection={tooltipDirection}
			onClick={onClick}
			onKeyDown={handler}
			className={`padded-button ${className ?? ``}${active ? ` active` : ``}`}
			tabIndex={0}
		>
			<div ref={ref} className="padded-button__content">
				{Icon ? <Icon /> : null}
				{label ? <label>{label}</label> : ''}
			</div>
		</Tooltip>
	);
}

export default PaddedButton;
