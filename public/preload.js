const { contextBridge, ipcRenderer } = require('electron');

process.once('loaded', () => {
	contextBridge.exposeInMainWorld('electronAPI', {
		minimize: () => ipcRenderer.invoke('app:minimize'),
		maximize: () => ipcRenderer.invoke('app:maximize'),
		close: () => ipcRenderer.invoke('app:close'),
	});

	contextBridge.exposeInMainWorld('fileAPI', {

		/** @param {'scenes'} folder
		 *  @returns {Promise<string[]>} */
		getFileNames: (folder) => {
			if (folder === 'scenes') {
				return ipcRenderer.invoke('file:get-file-names', folder);
			}
			return new Promise.resolve(null);
		},

		/** @returns {Promise<string[]>} */
		getSoundNames: () => {
			return ipcRenderer.invoke('file:get-sound-names');
		},

		/** @param {'scenes'|'sounds'} folder
		 *  @param {string} fileName
		 *  @returns {Promise<string[]>} */
		readFile: (folder, fileName) => {
			if (folder === 'scenes') {
				return ipcRenderer.invoke('file:read-file', folder, fileName);
			}
			return new Promise.resolve(null);
		},

		/** @param {string} fileName
		 *  @returns {Promise<string>} */
		readSound: (fileName) => {
			return ipcRenderer.invoke('file:read-sound', fileName);
		},

		/** @returns {Promise<string>} */
		readSettingsFile: () => {
			return ipcRenderer.invoke('file:read-file', '', 'settings.json');
		},

		/** @param {'scenes'} folder
		 *  @param {string} fileName
		 *  @param {string} data */
		writeFile: (folder, fileName, data) => {
			if (folder === 'scenes') {
				return ipcRenderer.invoke('file:write-file', folder, fileName, data);
			}
		},

		/** @param {string} data */
		writeSettingsFile: (data) => {
			return ipcRenderer.invoke('file:write-file', '', 'settings', data);
		},

		/** @param {string} oldName
		 *  @param {string} newName */
		renameFile: (oldName, newName) => {
			return ipcRenderer.invoke('file:rename-file', oldName, newName);
		},
	});
});