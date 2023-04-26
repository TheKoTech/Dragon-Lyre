const path = require('path');

/** Defines the default constructor options for all compact mode windows
 * @type Electron.BrowserWindowConstructorOptions */
const COMPACT_WINDOW_PARAMS = {
	alwaysOnTop: true,
	frame: false,
	transparent: true,
	skipTaskbar: true,
	webPreferences: {
		preload: path.join(__dirname, 'preload.js'),
		nodeIntegration: true,
		spellcheck: false
	}
};

/** @type Electron.BrowserWindowConstructorOptions */
const MAIN_COMPACT_DIMENSIONS = {
	width: 250,
	height: 112,
	minWidth: 170,
	minHeight: 112,
	maxWidth: 300,
	maxHeight: 112
};

/** @type Electron.BrowserWindowConstructorOptions */
const MODAL_COMPACT_DIMENSIONS = {
	width: 440,
	height: 320,
	minWidth: 200,
	minHeight: 100,
	maxWidth: 800,
	maxHeight: 500
};

/** The base app URL for the production build */
const PROD_URL = `index.html`;

/** The base app URL for the development build */
const DEV_URL = `http://localhost:3000/`;

/** App routes to add to `loadFile()` and `loadUrl()` */
const ROUTES = {
	APP: '#/app',
	COMPACT: '#/compact/main',
	SCENES_MODAL: '#/compact/scenes-modal',
	PLAYLISTS_MODAL: '#/compact/playlists-modal'
};

module.exports = {
	MAIN_COMPACT_DIMENSIONS,
	COMPACT_WINDOW_PARAMS,
	SECONDARY_COMPACT_DIMENSIONS: MODAL_COMPACT_DIMENSIONS,
	DEV_URL,
	PROD_URL,
	ROUTES
};