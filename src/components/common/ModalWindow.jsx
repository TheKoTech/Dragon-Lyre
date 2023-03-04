import React, { useEffect, useRef } from 'react'
import IconButton from './IconButton';
import './ModalWindow.css'

export default function ModalWindow({ onClose, children }) {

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
		if (e.altKey) return
		if (e.ctrlKey) return
		if (e.shiftKey) return

		if (e.code === 'Escape') {
			onClose(e)
		};
	}

	useEffect(() => {
		document.addEventListener('keydown', handleKeyDown)
		return () => {
			document.removeEventListener('keydown', handleKeyDown)
		}
	}, [onClose]);

	return (
		<div className='modal'>
			<div className="modal__overlay" />
			<div className="modal__content" ref={ wrapperRef }>
				<IconButton onClick={ onClose } iconName='Close' />
				{ children }
			</div>
		</div>
	)
}
