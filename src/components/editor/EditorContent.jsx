import React from 'react';

export default function EditorContent({ children, dropRef, ...props }) {

	return (
		<div className='editor-content scrollable-y' ref={dropRef} { ...props }>
			<div className='editor-content__wrapper'>
				{ children }
			</div>
		</div>
	)
}
