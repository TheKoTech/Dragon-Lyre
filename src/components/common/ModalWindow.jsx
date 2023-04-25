import React, { useEffect, useRef } from 'react';
import PaddedButton from './PaddedButton';
import './ModalWindow.css';
import { useHotkey } from '../../hooks/useHotkey.tsx';

export default function ModalWindow({ onClose, width, title, children }) {

	/** @type React.MutableRefObject<HTMLDivElement> */
	const wrapperRef = useRef(null);

	useEffect(() => {
		function handleClickOutside(e) {
			if (wrapperRef.current && !wrapperRef.current.contains(e.target) && onClose) {
				onClose(e);
			}
		}

		document.addEventListener('mouseup', handleClickOutside);

		return () => {
			document.removeEventListener('mouseup', handleClickOutside);
		};
	}, [onClose]);

	useEffect(() => {
		wrapperRef.current && wrapperRef.current.focus();
	}, []);

	useHotkey({ key: `Escape` }, onClose);

	return (
		<div className="modal">
			<div className="modal__overlay" />
			<div
				className="modal__content"
				ref={ wrapperRef }
				style={ { width: width ? width : 1400 } }
				tabIndex={ 0 }
			>
				<PaddedButton onClick={ onClose } iconName="Cross" />
				<h1>{ title }</h1>
				{ children }
			</div>
		</div>
	);
}
