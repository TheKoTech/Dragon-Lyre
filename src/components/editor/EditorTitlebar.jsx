import React from 'react';

import IconButton from '../common/IconButton';
import WindowControls from '../common/WindowControls';

function EditorTitlebar({
	                        tab,
	                        showSidebar,
	                        onTabClick,
	                        onToggleSidebar,
	                        onBack,
	                        onForward,
	                        onSave,
	                        onSettings,
	                        onNewScene
                        }) {
	return (
		<div className="editor-titlebar">
			<div className="editor-titlebar__tabs">
				<IconButton
					iconName="HideSidebar"
					onClick={ onToggleSidebar }
					tooltip={ showSidebar ? `Collapse` : `Show` }
					tooltipDirection={ `right` }
					active={ !showSidebar }
				/>
				<IconButton
					iconName="Sound"
					onClick={ () => { onTabClick('sounds'); } }
					tooltip={ `Sounds` }
					tooltipDirection={ `bottom` }
					active={ tab === `sounds` }
				/>
				<IconButton
					iconName="EffectsFrameless"
					onClick={ () => { onTabClick('effects'); } }
					tooltip={ `Effects` }
					tooltipDirection={ `bottom` }
					active={ tab === `effects` }
				/>
				<IconButton
					iconName="Template"
					onClick={ () => { onTabClick('templates'); } }
					tooltip={ `Templates` }
					tooltipDirection={ `bottom` }
					active={ tab === `templates` }
				/>
			</div>
			<div className='editor-titlebar__tools'>
				<IconButton
					iconName='Arrow'
					onClick={ onBack }
					tooltip={ `Undo` }
					tooltipDirection={ `bottom` }
				/>
				<IconButton
					iconName='Arrow'
					onClick={ onForward }
					tooltip={ `Redo` }
					tooltipDirection={ `bottom` }
				/>
				<IconButton
					iconName='Save'
					onClick={ onSave }
					tooltip={ `Save` }
					tooltipDirection={ `bottom` }
				/>
				<IconButton
					iconName='Settings'
					onClick={ onSettings }
					tooltip={ `Settings` }
					tooltipDirection={ `bottom` }
				/>
				<IconButton
					iconName='Temp'
					onClick={ onNewScene }
					tooltip={ `New scene` }
					tooltipDirection={ `bottom` }
					label={ `New scene` }
				/>
			</div>
			<WindowControls/>
		</div>
	);
}

export default EditorTitlebar;