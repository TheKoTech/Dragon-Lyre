import React from 'react';
import './CompactWindow.css';
import { Outlet } from 'react-router-dom';

export default function CompactWindow() {
	return (
		<div className="compact">
			<Outlet />
		</div>
	);
}
