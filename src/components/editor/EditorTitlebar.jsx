import React from 'react';

import IconButton from '../common/IconButton';
import WindowControls from '../common/WindowControls';

function EditorTitlebar({ sidebarTab, sidebarShown, titlebarHandlers }) {
	return (
		<div className="editor-titlebar">
			<div className="editor-titlebar__tabs">
				<IconButton
					iconName="HideSidebar"
					onClick={ titlebarHandlers.onSidebarToggle }
					tooltip={ sidebarShown ? `Collapse` : `Show` }
					tooltipDirection={ `right` }
				/>
				<IconButton
					iconName="Sound"
					onClick={ () => {
						titlebarHandlers.onTabChoose('sounds');
					} }
					tooltip={ `Sounds` }
					tooltipDirection={ `bottom` }
					active={ sidebarTab === `sounds` }
				/>
				<IconButton
					iconName="EffectsFrameless"
					onClick={ () => {
						titlebarHandlers.onTabChoose('effects');
					} }
					tooltip={ `Effects` }
					tooltipDirection={ `bottom` }
					active={ sidebarTab === `effects` }
				/>
				<IconButton
					iconName="Template"
					onClick={ () => {
						titlebarHandlers.onTabChoose('templates');
					} }
					tooltip={ `Templates` }
					tooltipDirection={ `bottom` }
					active={ sidebarTab === `templates` }
				/>
			</div>
			<div className="editor-titlebar__tools">
				<IconButton
					iconName="Arrow"
					onClick={ null }
					tooltip={ `Undo` }
					tooltipDirection={ `bottom` }
				/>
				<IconButton
					iconName="Arrow"
					onClick={ null }
					tooltip={ `Redo` }
					tooltipDirection={ `bottom` }
				/>
				<IconButton
					iconName="Save"
					onClick={ titlebarHandlers.onSceneSave }
					tooltip={ `Save` }
					tooltipDirection={ `bottom` }
				/>
				<IconButton
					iconName="Settings"
					onClick={ titlebarHandlers.onSettingsShow }
					tooltip={ `Settings` }
					tooltipDirection={ `bottom` }
				/>
				<IconButton
					iconName="Temp"
					onClick={ titlebarHandlers.onNewSceneCreate }
					tooltip={ `New scene` }
					tooltipDirection={ `bottom` }
					label={ `New scene` }
				/>
				<IconButton
					iconName="Temp"
					onClick={ titlebarHandlers.handleEnterGameMode }
					tooltip={ `Enter the game mode` }
					tooltipDirection={ `bottom` }
					label={ `Game mode` }
				/>
			</div>
			<WindowControls />
		</div>
	);
}

export default EditorTitlebar;