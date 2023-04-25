import React, { useEffect, useMemo, useRef, useState } from 'react';
import './Tooltip.css';

/**
 * Renders a tooltip at the specified position
 * @param {object} Tooltip
 * @param {string} Tooltip.tooltip - the text of the tooltip
 * @param {string} Tooltip.tooltipDirection - one of: `top`, `right`, `bottom`, `left`
 */
export const Tooltip = ({
	                        tooltip,
	                        tooltipDirection = `top`,
	                        show,
	                        children,
	                        ...props
                        }) => {

	const containerRef = useRef();
	const tooltipRef = useRef();
	/** @type {{current: number}} */
	const timeoutId = useRef();
	const [showTooltip, setShowTooltip] = useState(false);
	const [mouseOver, setMouseOver] = useState(false);

	useEffect(() => {
		if (mouseOver) {
			timeoutId.current = setTimeout(
				() => setShowTooltip(true), 300
			);
		} else {
			setShowTooltip(false);
		}

		return () => clearTimeout(timeoutId.current);
	}, [mouseOver, setShowTooltip]);

	const tooltipPosition = useMemo(() => {
		if (!containerRef.current) return;

		const containerRect = containerRef.current.getBoundingClientRect();
		const offset = { left: containerRef.current.offsetLeft, top: containerRef.current.offsetTop };
		const shift = 9;

		if (tooltipDirection === `top`) {
			return {
				top: -shift,
				left: containerRect.width / 2
			};
		}

		if (tooltipDirection === `right`) {
			return {
				top: containerRect.height / 2,
				left: containerRect.width + shift
			};
		}

		if (tooltipDirection === `bottom`) {
			return {
				top: containerRect.height + shift,
				left: containerRect.width / 2,
			};
		}

		if (tooltipDirection === `left`) {
			return {
				top: containerRect.height / 2,
				left: -shift
			};
		}

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [tooltipDirection, containerRef.current]);

	return (
		<div
			ref={ containerRef }
			{ ...props }
			onMouseEnter={ () => setMouseOver(true) }
			onMouseLeave={ () => setMouseOver(false) }
		>
			{ (showTooltip && tooltip) || show
				?
				<div ref={ tooltipRef } className={ `tooltip ${ tooltipDirection }` }>
					<div className={ `tooltip__content ${ tooltipDirection }` } style={ tooltipPosition }>
						{ tooltip }
					</div>
				</div>
				: null
			}
			{ children }

		</div>
	);
};