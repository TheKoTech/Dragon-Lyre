import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import './index.css';

import App from './App';
import CompactWindow from './components/compactWindow/CompactWindow.tsx';
import { ScenesSelect } from './components/scenesSelect/ScenesSelect.tsx';
import { CompactMain } from './components/compactWindow/mainPage/CompactMain.tsx';

const router = createBrowserRouter([
	{
		path: `/`,
		element: null,
		children: [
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
						path: `scenes-select`,
						element: <ScenesSelect />,
					},
				]
			},
		]
	},
]);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
	<RouterProvider router={ router } fallbackElement={ <h1> loading... </h1> } />
);
