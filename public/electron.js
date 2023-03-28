const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const localShortcut = require('electron-localshortcut');
const { readdir, readFile, writeFile, rename } = require('node:fs/promises');
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('fs');

const windowConfig = {
	width: undefined,
	height: undefined,
	x: undefined,
	y: undefined,
	isMaximized: false
};

function createWindow() {
	try {
		const filePath = `${ app.getPath('appData') }\\Dragon Lyre\\window-config.json }`;
		const windowConfigJson = readFileSync(filePath, { encoding: 'utf-8' });
		Object.assign(windowConfig, JSON.parse(windowConfigJson));
	} catch (error) {
		if (error.code !== 'ENOENT') {
			console.error(error);
		}
	}

	console.log();

	const win = new BrowserWindow({
		minWidth: 600,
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
		win.maximize();
	}

	registerLocalShortcuts(win);

	if (app.isPackaged) {
		win.loadFile(path.resolve(__dirname, 'index.html')).then();
	} else {
		win.loadURL('http://localhost:3000').then();
		win.webContents.openDevTools();
	}

	win.on('resized', () => {
		windowConfig.width = win.getSize()[0];
		windowConfig.height = win.getSize()[1];
		rewriteWindowConfigFile();
	});

	win.on('moved', () => {
		windowConfig.x = win.getPosition()[0];
		windowConfig.y = win.getPosition()[1];
		rewriteWindowConfigFile();
	});
}

function rewriteWindowConfigFile() {
	const fileFolder = `${ app.getPath('appData') }\\Dragon Lyre`;
	if (!existsSync(fileFolder)) {
		mkdirSync(fileFolder);
	}
	const filePath = `${ fileFolder }\\window-config.json`;
	const configJson = JSON.stringify(windowConfig);
	writeFileSync(filePath, configJson, { encoding: 'utf-8' });
}

function registerLocalShortcuts(win) {
	localShortcut.register(win, ['CommandOrControl+R', 'F5'], () => {
		win.reload();
	});
}


// ========================================
// Events
// ========================================


// This method will be called when Electron has finished its initialization and
// is ready to create the browser windows.
// Some APIs can only be used after this event occurs.
app.on('ready', () => {
	createWindow();
});

app.on('activate', () => {
	// On macOS, it is common to re-create a window in the app when the
	// dock icon is clicked and there no other windows open.
	if (BrowserWindow.getAllWindows().length === 0) {
		createWindow();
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
// Handlers
// ========================================


ipcMain.handle('save:get-files-from-folder', (event, folderName) => {
	if (existsSync(folderName))
		return readdir(folderName);
	else
		return null;
});

ipcMain.handle('save:read-file', (event, fileName) => {
	return readFile(fileName, { encoding: 'utf-8' }).catch(error => {
		if (error.code === 'ENOENT') {
			return null;
		}
		console.error(error);
	});
});

ipcMain.handle('save:write-file', (event, folderName, fileName, data) => {
	if (!existsSync(folderName)) {
		mkdirSync(folderName);
	}
	return writeFile(folderName + fileName, data, { encoding: 'utf-8' }).catch(error => {
		if (error.code === '') {
			return null;
		}
		console.error(error);
	});
});

ipcMain.handle('save:rename-file', (event, oldName, newName) => {
	return rename(oldName, newName).catch(error => {
		if (error.code === 'ENOENT') {
			return null;
		}
		console.error(error);
	});
});

ipcMain.handle('app:minimize', () => {
	BrowserWindow.getFocusedWindow().minimize();
});

ipcMain.handle('app:maximize', () => {
	const win = BrowserWindow.getFocusedWindow();
	if (win.isMaximized()) {
		win.unmaximize();
		windowConfig.isMaximized = false;
		rewriteWindowConfigFile();
	} else {
		win.maximize();
		windowConfig.isMaximized = true;
		rewriteWindowConfigFile();
	}
});

ipcMain.handle('app:close', () => {
	BrowserWindow.getFocusedWindow().close();
});