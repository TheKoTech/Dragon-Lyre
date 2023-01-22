import RangeSlider from 'react-range-slider-input/dist/components/RangeSlider';
import './Slider.css';


export default function DoubleSlider(props) {
	return (
		<RangeSlider className='double-slider' { ...props } />
	);
}
