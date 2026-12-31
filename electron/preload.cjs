const { contextBridge, ipcRenderer, webFrame } = require('electron');

const on = (channel) => (fn) => {
  const handler = (_, value) => fn(value);
  ipcRenderer.on(channel, handler);
  return () => ipcRenderer.removeListener(channel, handler);
};

contextBridge.exposeInMainWorld('desk', {
  platform: process.platform,
  version: () => ipcRenderer.invoke('version'),
  onCmd: on('cmd'),
  onQuick: on('quick'),
  onWord: on('word'),
  onLink: on('link'),
  onSyncExternal: on('sync-external'),
  links: () => ipcRenderer.invoke('links'),
  hideQuick: () => ipcRenderer.send('hide-quick'),
  pinQuick: (value) => ipcRenderer.send('pin-quick', value),
  openMain: (word) => ipcRenderer.send('open-main', word),
  newWindow: (word) => ipcRenderer.send('new-window', word),
  capture: () => ipcRenderer.send('capture'),
  zoom: (factor) => {
    webFrame.setZoomFactor(factor);
    ipcRenderer.send('zoom', factor);
  },
  theme: (theme) => ipcRenderer.send('theme', theme),
  shortcuts: (next) => ipcRenderer.invoke('shortcuts', next),
  anki: (action, params) => ipcRenderer.invoke('anki', action, params),
  checkUpdate: () => ipcRenderer.invoke('check-update'),
  syncGet: () => ipcRenderer.invoke('sync-get'),
  syncChoose: () => ipcRenderer.invoke('sync-choose'),
  syncClear: () => ipcRenderer.invoke('sync-clear'),
  syncRead: () => ipcRenderer.invoke('sync-read'),
  syncWrite: (data) => ipcRenderer.invoke('sync-write', data),
});
