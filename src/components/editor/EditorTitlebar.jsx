import React from 'react';

import PaddedButton from '../common/PaddedButton';
import WindowControls from '../common/WindowControls';
import './EditorTitlebar.css';

function EditorTitlebar({ sidebarTab, sidebarWidth, sidebarShown, titlebarHandlers }) {
	return (
		<div className="editor-titlebar">
			<div className="editor-titlebar__tabs" style={{ width: sidebarWidth ? sidebarWidth - 1 : 0 }}>
				<PaddedButton
					iconName={sidebarShown ? `HideSidebar` : `ShowSidebar`}
					onClick={titlebarHandlers.onSidebarToggle}
					active={!sidebarShown}
					tooltip={sidebarShown ? `Collapse` : `Show`}
					tooltipDirection={`right`}
				/>
				<PaddedButton
					iconName="Sound"
					onClick={() => {
						titlebarHandlers.onTabChoose('sounds');
					}}
					tooltip={`Sounds (Alt + 1)`}
					tooltipDirection={`bottom`}
					active={sidebarTab === `sounds` && sidebarShown}
				/>
				<PaddedButton
					iconName="EffectsFrameless"
					onClick={() => {
						titlebarHandlers.onTabChoose('effects');
					}}
					tooltip={`Effects (Alt + 2)`}
					tooltipDirection={`bottom`}
					active={sidebarTab === `effects` && sidebarShown}
				/>
				<PaddedButton
					iconName="Template"
					onClick={() => {
						titlebarHandlers.onTabChoose('templates');
					}}
					tooltip={`Templates (Alt + 3)`}
					tooltipDirection={`bottom`}
					active={sidebarTab === `templates` && sidebarShown}
				/>
			</div>
			<div className="editor-titlebar__divider"></div>
			<div className="editor-titlebar__tools">
				<PaddedButton iconName="Arrow" onClick={null} tooltip={`Undo`} tooltipDirection={`bottom`} />
				<PaddedButton iconName="Arrow" onClick={null} tooltip={`Redo`} tooltipDirection={`bottom`} />
				<PaddedButton
					iconName="Save"
					onClick={titlebarHandlers.onSceneSave}
					tooltip={`Save (Ctrl + S)`}
					tooltipDirection={`bottom`}
				/>
				<PaddedButton
					iconName="Settings"
					onClick={titlebarHandlers.onSettingsShow}
					tooltip={`Settings (Ctrl + ,)`}
					tooltipDirection={`bottom`}
				/>
				<PaddedButton
					iconName="Share"
					tooltip={`Share scene`}
					tooltipDirection={`bottom`}
				/>
				<PaddedButton
					iconName="EnterCompact"
					onClick={titlebarHandlers.handleCreateCompactWindow}
					tooltip={`Enter compact mode`}
					tooltipDirection={`bottom`}
				/>
			</div>
			<WindowControls />
		</div>
	);
}

export default EditorTitlebar;
