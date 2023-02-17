import React from 'react';
import './SidebarSound.css';

/**
 * The SidebarSound is the SceneSidebar's list item that the user should be able to drag into the scene.
 */
function SidebarSound({ title }) {
	return (
		<div className="sidebar-sound">
			<h3>{ title }</h3>
		</div>
	);
}

export default SidebarSound;
