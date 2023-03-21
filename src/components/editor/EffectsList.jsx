import React, { useEffect, useRef } from 'react'
import IconButton from '../common/IconButton'
import './EffectsList.css'
import EffectsListItem from './EffectsListItem'

export default function EffectsList({ effectsList = [], show, onClick, onClose }) {
	const ref = useRef();
	useEffect(() => {
		ref.current && ref.current.focus()
	}, [show]);
	return show ? (
		<div className='sound-effects' tabIndex={ 0 } ref={ref}>
			<span className="sound-effects__title">
				<h4>Title</h4>
				{/* <IconButton iconName={ `Options` } onClick={ () => { } } /> */}
				<IconButton iconName={ `Close` } onClick={ onClose } />
			</span>
			<div className='sound-effects__list scrollable-y'>
				{ effectsList.map(effect =>
					<EffectsListItem
						key={ effect.id }
						name={ effect.name }
						onClick={ () => onClick(effect.id) }
					/>
				) }
			</div>
		</div>
	) : null;
}