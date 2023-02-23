import React from 'react';

export default function EditorContent({ children, ...props }) {

	return (
		<div className='editor-content'>
			{ children }
		</div>
	)
}
