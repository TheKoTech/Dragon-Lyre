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
					active={ !showSidebar }
				/>
				<IconButton
					iconName="Sound"
					onClick={ () => {
						onTabClick('sounds');
					} }
					active={ tab === `sounds` }
				/>
				<IconButton
					iconName="EffectsFrameless"
					onClick={ () => {
						onTabClick('effects');
					} }
					active={ tab === `effects` }
				/>
				<IconButton
					iconName="Template"
					onClick={ () => {
						onTabClick('templates');
					} }
					active={ tab === `templates` }
				/>
			</div>
			<div className="editor-titlebar__tools">
				<IconButton iconName="Arrow" onClick={ onBack }/>
				<IconButton iconName="Arrow" onClick={ onForward }/>
				<IconButton iconName="Save" onClick={ onSave }/>
				<IconButton iconName="Settings" onClick={ onSettings }/>
				<IconButton iconName="Temp" onClick={ onNewScene } label={ `New scene` }/>
			</div>
			<WindowControls/>
		</div>
	);
}

export default EditorTitlebar;