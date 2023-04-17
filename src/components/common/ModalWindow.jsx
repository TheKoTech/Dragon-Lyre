import React, { useEffect, useRef } from 'react';
import PaddedButton from './PaddedButton';
import './ModalWindow.css';

export default function ModalWindow({ onClose, width, title, children }) {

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

	const handleKeyDown = (e) => {
		if (e.altKey) return;
		if (e.ctrlKey) return;
		if (e.shiftKey) return;

		if (e.code === 'Escape') {
			onClose(e);
		}
	};

	useEffect(() => {
		document.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('keydown', handleKeyDown);
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [onClose]);

	return (
		<div className="modal">
			<div className="modal__overlay" />
			<div
				className="modal__content"
				ref={ wrapperRef }
				style={ { width: width ? width : 1400 } }
			>
				<PaddedButton onClick={ onClose } iconName="Cross" />
				<h1>{ title }</h1>
				{ children }
			</div>
		</div>
	);
}
