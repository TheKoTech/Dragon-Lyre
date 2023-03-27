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
		 * @param {string} folderName
		 * @returns {Promise<string[]>}
		 */
		getFilesFromFolder: (folderName) => {
			return ipcRenderer.invoke('save:get-files-from-folder', folderName);
		},
		/**
		 * Reads text from a file.
		 * @param {string} fileName
		 * @returns {Promise<string>}
		 */
		readFile: (fileName) => {
			return ipcRenderer.invoke('save:read-file', fileName);
		},
		/**
		 * Overwrites the file with the given text. If the file does not exist, it creates a new one.
		 * @param {string} folderName
		 * @param {string} fileName
		 * @param {string} data
		 */
		writeFile: (folderName, fileName, data) => {
			return ipcRenderer.invoke('save:write-file', folderName, fileName, data);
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