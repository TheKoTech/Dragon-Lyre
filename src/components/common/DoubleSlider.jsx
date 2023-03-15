import RangeSlider from 'react-range-slider-input/dist/components/RangeSlider';
import './Slider.css';

/**
 * @param {Object} DoubleSlider
 * @param {number[]} DoubleSlider.value
 * @param {function(number[])} DoubleSlider.onInput
 */
export default function DoubleSlider({ value, onInput, ...props }) {
	return (
		<RangeSlider className='double-slider' value={ value } onInput={ onInput } { ...props } />
	);
}
