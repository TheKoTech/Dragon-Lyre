const {
	COMPACT_WINDOW_PARAMS,
	MAIN_COMPACT_DIMENSIONS,
	SECONDARY_COMPACT_DIMENSIONS,
	DEV_URL,
	PROD_URL,
	ROUTES
} = require("./constants.js");

const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const localShortcut = require("electron-localshortcut");
const { readdir, readFile, writeFile, rename } = require("node:fs/promises");
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require("fs");

const appDataFolder = `${ app.getPath("appData") }\\Dragon Lyre\\`;
let projectFolder = `${ app.getAppPath() }\\`;
const windowConfig = {
	width: undefined,
	height: undefined,
	x: undefined,
	y: undefined,
	isMaximized: false
};

/** @type Electron.CrossProcessExports.BrowserWindow | undefined */
let compactWindow;
/** @type Electron.CrossProcessExports.BrowserWindow | undefined */
let scenesSelectWindow;

/** @type BrowserWindow | undefined */
// let playlistsWindow;

function setupWindow() {
	loadWindowConfig();

	const browserWindow = createMainWindow();
	createDataFolders();
	createEventListeners(browserWindow);
	registerLocalShortcuts(browserWindow);
}

function loadWindowConfig() {
	try {
		const filePath = `${appDataFolder}window-config.json`;
		const windowConfigJson = readFileSync(filePath, { encoding: 'utf-8' });
		Object.assign(windowConfig, JSON.parse(windowConfigJson));
	} catch (error) {
		if (error.code !== 'ENOENT') {
			console.error(error);
		}
	}
}

function createMainWindow() {
	const browserWindow = new BrowserWindow({
		minWidth: 800,
		minHeight: 600,
		width: windowConfig.width,
		height: windowConfig.height,
		x: windowConfig.x,
		y: windowConfig.y,
		frame: false,
		webPreferences: {
			// Set the path of an additional "preload" script that can be used to
			// communicate between node-land and browser-land.
			preload: path.join(__dirname, 'preload.js'),
			nodeIntegration: true,
			spellcheck: false,
			devTools: true // Must be disabled before build the project.
		}
	});
	if (windowConfig.isMaximized) {
		browserWindow.maximize();
	}

	if (app.isPackaged) {
		browserWindow.loadFile(path.resolve(__dirname, PROD_URL), { hash: ROUTES.APP }).then();
		projectFolder = path.join(projectFolder, '..', '..', '\\');
	} else {
		browserWindow.loadURL(`${ DEV_URL }${ ROUTES.APP }`).then();
		browserWindow.webContents.openDevTools();
	}
	return browserWindow;
}

function createCompactWindow() {
	const browserWindow = new BrowserWindow({
		...MAIN_COMPACT_DIMENSIONS,
		...COMPACT_WINDOW_PARAMS
	});

	if (app.isPackaged) {
		browserWindow.loadFile(path.resolve(__dirname, PROD_URL), { hash: ROUTES.COMPACT }).then();
	} else {
		browserWindow.loadURL(`${ DEV_URL }${ ROUTES.COMPACT }`).then();
	}

	browserWindow.on(`closed`, () => (compactWindow = undefined));

	return browserWindow;
}

function createSceneSelectWindow() {
	const win = new BrowserWindow({
		...COMPACT_WINDOW_PARAMS,
		...SECONDARY_COMPACT_DIMENSIONS
	});

	if (app.isPackaged) {
		win.loadFile(path.resolve(__dirname, PROD_URL), { hash: ROUTES.SCENES_MODAL }).then();
	} else {
		win.loadURL(DEV_URL + ROUTES.SCENES_MODAL).then();
	}

	win.on(`closed`, () => (scenesSelectWindow = undefined));

	return win;
}

function createDataFolders() {
	if (!existsSync(appDataFolder)) {
		mkdirSync(appDataFolder);
	}
	if (!existsSync(`${projectFolder}sounds`)) {
		mkdirSync(`${projectFolder}sounds`);
	}
	if (!existsSync(`${appDataFolder}scenes`)) {
		mkdirSync(`${appDataFolder}scenes`);
	}
}

function createEventListeners(browserWindow) {
	browserWindow.on('resized', () => {
		windowConfig.width = browserWindow.getSize()[0];
		windowConfig.height = browserWindow.getSize()[1];
		rewriteWindowConfigFile();
	});

	browserWindow.on('moved', () => {
		windowConfig.x = browserWindow.getPosition()[0];
		windowConfig.y = browserWindow.getPosition()[1];
		rewriteWindowConfigFile();
	});

	browserWindow.on('maximize', () => {
		windowConfig.isMaximized = true;
		rewriteWindowConfigFile();
	});

	browserWindow.on('unmaximize', () => {
		windowConfig.isMaximized = false;
		rewriteWindowConfigFile();
	});
}

function rewriteWindowConfigFile() {
	const filePath = `${ appDataFolder }window-config.json`;
	const configJson = JSON.stringify(windowConfig);
	writeFileSync(filePath, configJson, { encoding: 'utf-8' });
}

function registerLocalShortcuts(browserWindow) {
	localShortcut.register(browserWindow, ['CommandOrControl+R', 'F5'], () => {
		browserWindow.reload();
	});
}

// ========================================
// Events
// ========================================

// This method will be called when Electron has finished its initialization and
// is ready to create the browser windows.
// Some APIs can only be used after this event occurs.
app.on('ready', () => {
	setupWindow();
});

app.on('activate', () => {
	// On macOS, it is common to re-create a window in the app when the
	// dock icon is clicked and there no other windows open.
	if (BrowserWindow.getAllWindows().length === 0) {
		setupWindow();
	}
});

// Quit when all windows are closed, except on macOS.
// There, it is common for applications, and their menu bar to stay active until
// the user quits explicitly with Cmd + Q.
app.on('window-all-closed', () => {
	if (process.platform !== 'darwin') {
		app.quit();
	}
});

// ========================================
// Handlers: App
// ========================================

ipcMain.handle('app:minimize', () => {
	BrowserWindow.getFocusedWindow().minimize();
});

ipcMain.handle('app:maximize', () => {
	const win = BrowserWindow.getFocusedWindow();
	if (win.isMaximized()) {
		win.unmaximize();
	} else {
		win.maximize();
	}
});

ipcMain.handle('app:close', () => {
	BrowserWindow.getFocusedWindow().close();
});

// ========================================
// Handlers: File
// ========================================

ipcMain.handle('file:get-file-names', (event, folderName) => {
	const filePath = `${folderName === 'sounds' ? projectFolder : appDataFolder}${folderName}`;

	return readdir(filePath);
});

ipcMain.handle('file:read-file', (event, folderName, fileName) => {
	const encoding = folderName === 'sounds' ? 'base64' : 'utf8';
	const filePath = `${folderName === 'sounds' ? projectFolder : appDataFolder}${folderName}\\${fileName}`;

	return readFile(filePath, { encoding: encoding }).catch((error) => {
		if (error.code === 'ENOENT') {
			return null;
		}
		console.error(error);
	});
});

ipcMain.handle('file:read-impulse-file', () => {
	const filePath = `${projectFolder}src/model/effects/ir_rev_short.wav`;

	return readFile(filePath, { encoding: 'base64' }).catch((error) => {
		console.error(error);
	});
});

ipcMain.handle('file:write-file', (event, folderName, fileName, data) => {
	const filePath = `${appDataFolder}${folderName}\\${fileName}`;
	return writeFile(filePath, data, { encoding: 'utf-8' }).catch((error) => {
		console.error(error);
	});
});

ipcMain.handle("file:rename-file", (event, oldName, newName) => {
	return rename(oldName, newName).catch((error) => {
		if (error.code === "ENOENT") {
			return null;
		}
		console.error(error);
	});
});

// ========================================
// Handlers: Compact Mode
// ========================================

ipcMain.handle(`compact:create-window`, () => {
	if (!compactWindow) {
		compactWindow = createCompactWindow();
	} else {
		compactWindow.focus();
	}
});

ipcMain.handle(`compact:create-scenes-select-window`, () => {
	if (!scenesSelectWindow) {
		scenesSelectWindow = createSceneSelectWindow();
	} else {
		scenesSelectWindow.focus();
	}
});