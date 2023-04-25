import React, { useState } from 'react';
import './Slider.css';
import { Tooltip } from './Tooltip';

/** A slider control
 * @param {Object} Slider
 * @param {number} Slider.value
 * @param {function(number)} Slider.onInput */
export default function Slider({
	value,
	onInput,
	min = 0,
	max = 100,
	disabled = false,
	tooltip,
	tooltipDirection,
	...props
}) {

	const [mouseOver, setMouseOver] = useState(false);

	return (
		<div
			className={ `slider${ disabled ? ` disabled` : `` }` }
			onMouseEnter={ () => setMouseOver(true) }
			onMouseLeave={ () => setMouseOver(false) }
		>
			<span className="slider-track">
				<span className="slider-track-fill"
				      style={ { right: `${ ((max - value) - min) / max * 100 }%` } }></span>
			</span>
			<input
				type="range"
				min={ min }
				max={ max }
				value={ value }
				onChange={ (e) => onInput(+e.target.value) }
				draggable={ false }
				disabled={ disabled }
				{ ...props }
			/>
			<div className="slider-handle-container">
				<Tooltip
					tooltip={ `${ tooltip ?? value }` }
					tooltipDirection={ tooltipDirection }
					show={ mouseOver }
					className="slider-handle"
					style={ { left: `${ (value - min) / max * 100 }%` } }
				/>
			</div>
		</div>
	);
}
