import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import './index.css';

import App from './App';
import CompactWindow from './components/compactWindow/CompactWindow.tsx';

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
				element: <CompactWindow />
			},
		],
		// errorElement: <div style={ { textAlign: `center`, marginTop: `calc(50vh - 25px)` } }>
		// 	<h1>Error</h1>
		// 	<a href={ `/` } style={ { color: `#ffff88` } }> Go bacc </a>
		// </div>
	},
])

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
	<RouterProvider router={ router } fallbackElement={ <h1> loading... </h1> } />
);
