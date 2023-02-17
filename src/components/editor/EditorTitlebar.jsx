import React from 'react';
import IconButton from '../common/IconButton';
import WindowControls from '../common/WindowControls';

function EditorTitlebar({ onSave }) {
	return (
		<div className='editor-titlebar'>
			<div className='editor-tools'>
				<IconButton iconName='Arrow' />
				<IconButton iconName='Arrow' />
				<IconButton iconName='Save' onClick={ onSave } />
			</div>
			<WindowControls />
		</div>
	);
}

export default EditorTitlebar;