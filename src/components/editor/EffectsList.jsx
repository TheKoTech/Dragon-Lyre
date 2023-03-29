import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useDrop } from 'react-dnd';
import IconButton from '../common/IconButton';
import { ddTypes } from './constants';
import './EffectsList.css';
import EffectsListItem from './EffectsListItem';

/**
 * The window containing all the effects of a Sound.
 * @param {Object} EffectsList
 * @param {CardEffectParameters[] | undefined} EffectsList.effects effects to render
 * @param {function()} EffectsList.onClose
 * @param {function(number)} EffectsList.onToggle
 * @param {function(number)} EffectsList.onDelete
 * @param {function({source: number, destination: number})} EffectsList.onReorder
 */
export default function EffectsList({ effects = [], show, onClose, onToggle, onDelete, onReorder }) {

	const [renderedEffects, setRenderedEffects] = useState(effects);

	useEffect(() => {
		setRenderedEffects(effects);
	}, [effects]);

	/** Only call onReorder on drop */
	const [, dropRef] = useDrop({
		accept: ddTypes.SOUND_EFFECT,
		drop: (item) => {
			if (item.initialIndex !== item.currentIndex) {
				onReorder({ source: item.initialIndex, destination: item.currentIndex });
			}
		}
	});

	/** Used to autofocus on component render
	 * @type {{current: HTMLDivElement | null}} */
	const focusRef = useRef();
	useEffect(() => {
		focusRef.current && focusRef.current.focus();
	}, [show]);


	const handleReorder = useCallback((dragIndex, hoverIndex) => {
		setRenderedEffects(re => {
			const newRe = [...re];
			newRe.splice(dragIndex, 1);
			newRe.splice(hoverIndex, 0, re[dragIndex]);
			return newRe;
		});
	}, []);


	return show ? (
		<div
			className="sound-effects"
			tabIndex={ 0 }
			ref={ el => {
				focusRef.current = el;
				dropRef(el);
			} }
		>
			<span className="sound-effects__title">
				<h4>Effects</h4>
				<IconButton iconName={ `Cross` } onClick={ onClose }/>
			</span>
			<div className="sound-effects__list scrollable-y">
				{ renderedEffects.map((effect, index) =>
					<EffectsListItem
						key={ effect.id }
						index={ index }
						name={ effect.name }
						onDelete={ () => onDelete(effect.id) }
						onToggle={ () => onToggle(effect.id) }
						onReorder={ handleReorder }
					/>
				) }
			</div>
		</div>
	) : null;
}