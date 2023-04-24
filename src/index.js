import React from 'react';
import ReactDOM from 'react-dom/client';
import { createHashRouter, RouterProvider } from "react-router-dom";
import './index.css';

import App from './App';
import CompactWindow from './components/compactWindow/CompactWindow.tsx';
import { ScenesModal } from './components/compactWindow/scenesModal/ScenesModal.tsx';
import { CompactMain } from './components/compactWindow/main/CompactMain.tsx';

const router = createHashRouter([
	{
		path: `/`,
		element: null,
	},
	{
		path: `app`,
		element: <App />
	},
	{
		path: `compact`,
		element: <CompactWindow />,
		children: [
			{
				path: `main`,
				element: <CompactMain />
			},
			{
				path: `scenes-modal`,
				element: <ScenesModal />
			},
		]
	},
]);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
	<RouterProvider router={ router } />
);
