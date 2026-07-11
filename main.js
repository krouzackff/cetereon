const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const Store = require('electron-store');

const store = new Store({
  name: 'mi-app-data',
  fileExtension: 'json',
  clearInvalidConfig: true
});

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'dist/cetereon/browser/index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// ============================================
// Handlers de IPC SÍNCRONOS - devuelven el valor inmediatamente
// para que datos.service.ts pueda seguir siendo síncrono
// ============================================

ipcMain.on('store:get', (event, key) => {
  event.returnValue = store.get(key);
});

ipcMain.on('store:getArray', (event, key) => {
  event.returnValue = store.get(key, []);
});

ipcMain.on('store:set', (event, key, value) => {
  store.set(key, value);
  event.returnValue = true;
});

ipcMain.on('store:has', (event, key) => {
  event.returnValue = store.has(key);
});

ipcMain.on('store:delete', (event, key) => {
  store.delete(key);
  event.returnValue = true;
});

ipcMain.on('store:clear', (event) => {
  store.clear();
  event.returnValue = true;
});

ipcMain.on('store:keys', (event) => {
  event.returnValue = Object.keys(store.store || {});
});

ipcMain.on('store:size', (event) => {
  try {
    const fs = require('fs');
    const stats = fs.statSync(store.path);
    event.returnValue = stats.size / (1024 * 1024);
  } catch (error) {
    event.returnValue = 0;
  }
});

// ============================================
// Fingerprint estable del dispositivo (antipirateo)
// Usa datos de HARDWARE real, no de pantalla/navegador,
// para que no cambie por resets de driver, resolución, etc.
// ============================================

function obtenerDeviceIdEstable() {
  const interfaces = os.networkInterfaces();
  let mac = '';

  for (const nombre of Object.keys(interfaces)) {
    for (const iface of interfaces[nombre]) {
      if (!iface.internal && iface.mac && iface.mac !== '00:00:00:00:00:00') {
        mac = iface.mac;
        break;
      }
    }
    if (mac) break;
  }

  const cpuModel = (os.cpus()[0] && os.cpus()[0].model) || '';
  const hostname = os.hostname();

  const uniqueString = `${mac}|${cpuModel}|${hostname}`;
  const hash = crypto.createHash('sha256').update(uniqueString).digest('hex');
  return 'DEV-' + hash.substring(0, 16);
}

ipcMain.on('device:getId', (event) => {
  event.returnValue = obtenerDeviceIdEstable();
});