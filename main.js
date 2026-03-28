const { app, BrowserWindow, ipcMain, systemPreferences, screen, session } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let widgetWindow = null;

app.commandLine.appendSwitch('use-fake-ui-for-media-stream');

function setupPermissions() {
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    if (permission === 'media' || permission === 'camera' || permission === 'microphone') callback(true);
    else callback(false);
  });
  session.defaultSession.setPermissionCheckHandler((webContents, permission) => {
    return permission === 'media' || permission === 'camera' || permission === 'microphone';
  });
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 580, height: 680, minWidth: 520, minHeight: 600,
    backgroundColor: '#0d0d0f',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    frame: process.platform !== 'darwin',
    webPreferences: {
      nodeIntegration: false, contextIsolation: true,
      preload: path.join(__dirname, 'src', 'preload.js'),
    },
    show: false,
    icon: path.join(__dirname, 'src', 'icon.png'),
  });
  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { if (widgetWindow) widgetWindow.close(); app.quit(); });
}

function createWidgetWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  widgetWindow = new BrowserWindow({
    width: 320, height: 480,
    x: 24, y: height - 504,
    resizable: false, frame: false, transparent: true,
    alwaysOnTop: true, skipTaskbar: true, hasShadow: true,
    webPreferences: {
      nodeIntegration: false, contextIsolation: true,
      preload: path.join(__dirname, 'src', 'preload.js'),
    },
    show: false,
    icon: path.join(__dirname, 'src', 'icon.png'),
  });
  widgetWindow.loadFile(path.join(__dirname, 'src', 'widget.html'));
  widgetWindow.on('closed', () => { widgetWindow = null; });
}

ipcMain.on('show-widget', () => { if (!widgetWindow) createWidgetWindow(); widgetWindow.show(); });
ipcMain.on('hide-widget', () => { if (widgetWindow) widgetWindow.hide(); });
ipcMain.on('state-update', (e, data) => { if (widgetWindow) widgetWindow.webContents.send('state-update', data); });
ipcMain.on('timer-tick',   (e, data) => { if (widgetWindow) widgetWindow.webContents.send('timer-tick', data); });

// Return list of songs from src/music/
ipcMain.handle('get-music-list', () => {
  const musicDir = path.join(__dirname, 'src', 'music');
  if (!fs.existsSync(musicDir)) { fs.mkdirSync(musicDir, { recursive: true }); return []; }
  const exts = ['.mp3', '.wav', '.ogg', '.flac', '.m4a', '.aac'];
  try {
    return fs.readdirSync(musicDir)
      .filter(f => exts.includes(path.extname(f).toLowerCase()))
      .map(f => ({ name: path.basename(f, path.extname(f)), file: f }));
  } catch(e) { return []; }
});

app.whenReady().then(async () => {
  setupPermissions();
  if (process.platform === 'darwin') {
    const s = systemPreferences.getMediaAccessStatus('camera');
    if (s !== 'granted') await systemPreferences.askForMediaAccess('camera');
  }
  createMainWindow();
  createWidgetWindow();
});

app.on('window-all-closed', () => app.quit());
