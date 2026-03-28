const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  showWidget:    ()      => ipcRenderer.send('show-widget'),
  hideWidget:    ()      => ipcRenderer.send('hide-widget'),
  sendState:     (data)  => ipcRenderer.send('state-update', data),
  sendTick:      (data)  => ipcRenderer.send('timer-tick', data),
  onStateUpdate: (cb)    => ipcRenderer.on('state-update', (_, d) => cb(d)),
  onTimerTick:   (cb)    => ipcRenderer.on('timer-tick',   (_, d) => cb(d)),
  getMusicList:  ()      => ipcRenderer.invoke('get-music-list'),
});
