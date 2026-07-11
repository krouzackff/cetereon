const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  storeGet: (key) => ipcRenderer.sendSync('store:get', key),
  storeGetArray: (key) => ipcRenderer.sendSync('store:getArray', key),
  storeSet: (key, value) => ipcRenderer.sendSync('store:set', key, value),
  storeHas: (key) => ipcRenderer.sendSync('store:has', key),
  storeDelete: (key) => ipcRenderer.sendSync('store:delete', key),
  storeClear: () => ipcRenderer.sendSync('store:clear'),
  storeKeys: () => ipcRenderer.sendSync('store:keys'),
  storeSize: () => ipcRenderer.sendSync('store:size'),
  getDeviceId: () => ipcRenderer.sendSync('device:getId'),
  isElectron: true
});