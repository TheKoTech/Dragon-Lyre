const { contextBridge, ipcRenderer } = require('electron');

process.once('loaded', () => {
	contextBridge.exposeInMainWorld('electronAPI', {
		minimize: () => ipcRenderer.invoke('app:minimize'),
		maximize: () => ipcRenderer.invoke('app:maximize'),
		close: () => ipcRenderer.invoke('app:close'),
	});

	contextBridge.exposeInMainWorld('fileAPI', {
		/**
		 * Returns all files contained in a folder.
		 * @param {'sounds'|'scenes'} folder
		 * @returns {Promise<string[]>}
		 */
		getFileNames: (folder) => {
			if (folder === 'sounds' || folder === 'scenes') {
				return ipcRenderer.invoke('save:get-files-from-folder', folder);
			} else {
				return null;
			}
		},
		/**
		 * Reads settings from a file.
		 * @returns {Promise<string>}
		 */
		readSettingsFile: () => {
			return ipcRenderer.invoke('save:read-file', '', 'settings.json');
		},
		/**
		 * Overwrites the file with the given text.
		 * @param {'sounds'|'scenes'} folder
		 * @param {string} fileName
		 * @param {string} data
		 */
		writeFile: (folder, fileName, data) => {
			if (folder === 'sounds' || folder === 'scenes') {
				return ipcRenderer.invoke('save:write-file', folder, fileName, data);
			} else {
				return null;
			}
		},
		/**
		 * Overwrites the setting file.
		 * @param {string} data
		 */
		writeSettingsFile: (data) => {
			return ipcRenderer.invoke('save:write-file', '', 'settings', data);
		},
		/**
		 * Renames a file.
		 * @param {string} oldName
		 * @param {string} newName
		 */
		renameFile: (oldName, newName) => {
			return ipcRenderer.invoke('save:rename-file', oldName, newName);
		},
	});
});