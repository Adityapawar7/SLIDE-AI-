const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object to the web page
contextBridge.exposeInMainWorld('electronAPI', {
    // Provide an example ping method if we need to expand desktop functionality later
    ping: () => ipcRenderer.invoke('ping')
});
