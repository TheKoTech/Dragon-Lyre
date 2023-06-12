const { contextBridge, ipcRenderer } = require('electron');

process.once('loaded', () => {
	contextBridge.exposeInMainWorld('electronAPI', {
		minimize: () => ipcRenderer.invoke('app:minimize'),
		maximize: () => ipcRenderer.invoke('app:maximize'),
		close: () => ipcRenderer.invoke('app:close'),

		createCompactWindow: () => ipcRenderer.invoke('compact:create-window'),
		createScenesSelectWindow: () => ipcRenderer.invoke('compact:create-scenes-select-window')
	});

	contextBridge.exposeInMainWorld('fileAPI', {
		/** @param {'scenes'|'sounds'} folder
		 *  @returns {Promise<string[]>} */
		getFileNames: (folder) => {
			if (['sounds', 'scenes'].includes(folder)) {
				return ipcRenderer.invoke('file:get-file-names', folder);
			}
			return new Promise.resolve(null);
		},

		/** @param {'scenes'|'sounds'} folder
		 *  @param {string} fileName
		 *  @returns {Promise<string[]>} */
		readFile: (folder, fileName) => {
			if (['sounds', 'scenes'].includes(folder)) {
				return ipcRenderer.invoke('file:read-file', folder, fileName);
			}
			return new Promise.resolve(null);
		},

		/** @returns {Promise<string>} */
		readSettingsFile: () => {
			return ipcRenderer.invoke('file:read-file', '', 'settings.json');
		},

		readImpulseFile: () => {
			return ipcRenderer.invoke('file:read-impulse-file');
		},

		/** @param {"scenes"} folder
		 *  @param {string} fileName
		 *  @param {string} data */
		writeFile: (folder, fileName, data) => {
			if (folder === 'scenes') {
				return ipcRenderer.invoke('file:write-file', folder, fileName, data);
			}
		},

		/** @param {string} data */
		writeSettingsFile: (data) => {
			return ipcRenderer.invoke('file:write-file', '', 'settings.json', data);
		},

		/** @param {string} oldName
		 *  @param {string} newName */
		renameFile: (oldName, newName) => {
			return ipcRenderer.invoke('file:rename-file', oldName, newName);
		}
	});
});