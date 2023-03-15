import React from 'react';

import IconButton from '../common/IconButton';
import WindowControls from '../common/WindowControls';

function EditorTitlebar({ onBack, onForward, onSave, onSettings, onNewScene }) {
	return (
		<div className='editor-titlebar'>
			<div className='editor-tools'>
				<IconButton iconName='Arrow' onClick={ onBack } />
				<IconButton iconName='Arrow' onClick={ onForward } />
				<IconButton iconName='Save' onClick={ onSave } />
				<IconButton iconName='Settings' onClick={ onSettings } />
				<IconButton iconName='Temp' onClick={ onNewScene } label={ `New scene` } />
			</div>
			<WindowControls />
		</div>
	);
}

export default EditorTitlebar;