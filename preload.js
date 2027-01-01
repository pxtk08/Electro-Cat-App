const { contextBridge, ipcRenderer, webUtils } = require('electron');
contextBridge.exposeInMainWorld('api', {
  dataBase: ipcRenderer.sendSync('get-data-base'),
  collabInfo: ipcRenderer.sendSync('get-collab-info'), // { base, name }: gốc cây Data-Collab (nằm ngoài data/)
  appVersion: ipcRenderer.sendSync('get-app-version'),
  channel: ipcRenderer.sendSync('channel:get'),
  channelSet: (ch) => ipcRenderer.invoke('channel:set', ch),
  bgData: ipcRenderer.sendSync('bg:get'), // ảnh nền (data URL) hoặc ''
  bgSet: (url) => ipcRenderer.invoke('bg:set', url),
  bgClear: () => ipcRenderer.invoke('bg:clear'),
  uniGet: (t) => ipcRenderer.invoke('uni:get', t),
  uniDetect: (t) => ipcRenderer.invoke('uni:detect', t),
  uniBrowse: (t) => ipcRenderer.invoke('uni:browse', t),
  uniSet: (dir, t) => ipcRenderer.invoke('uni:set', dir, t),
  uniClear: (t) => ipcRenderer.invoke('uni:clear', t),
  uniUse: (r, l, k, f, t) => ipcRenderer.invoke('uni:use', r, l, k, f, t),
  aaUse: (r, l, k, f, n) => ipcRenderer.invoke('aa:use', r, l, k, f, n),
  aaBundle: (r, l, k, items, g) => ipcRenderer.invoke('aa:bundle', r, l, k, items, g),
  uniUndo: () => ipcRenderer.invoke('uni:undo'),
  uniOpen: (t) => ipcRenderer.invoke('uni:open', t),
  scan: () => ipcRenderer.invoke('data:scan'),
  importFiles: (region, lang, kind, paths) => ipcRenderer.invoke('data:import', region, lang, kind, paths),
  importGacha: (region, paths) => ipcRenderer.invoke('gacha:ingest', region, paths),
  openData: (collab) => ipcRenderer.invoke('data:open', !!collab),
  namesGet: () => ipcRenderer.invoke('names:get'),
  namesSet: (key, name) => ipcRenderer.invoke('names:set', key, name),
  readText: (region, lang, kind, file) => ipcRenderer.invoke('data:read', region, lang, kind, file),
  move: (fromKind, toKind, files, region) => ipcRenderer.invoke('data:move', fromKind, toKind, files, region),
  remove: (region, lang, kind, files) => ipcRenderer.invoke('data:delete', region, lang, kind, files),
  syncCheck: (mode, collab) => ipcRenderer.invoke('sync:check', mode, !!collab), // 'update' | 'missing' | 'all' | [paths]; collab = luồng Data-Collab
  syncList: (collab) => ipcRenderer.invoke('sync:list', !!collab),
  syncConfigGet: () => ipcRenderer.invoke('sync:config:get'),
  syncConfigSet: (patch) => ipcRenderer.invoke('sync:config:set', patch),
  onSync: (cb) => {
    const h = (_e, ev) => cb(ev);
    ipcRenderer.on('sync:event', h);
    return () => ipcRenderer.removeListener('sync:event', h);
  },
  onAppUpdate: (cb) => {
    const h = (_e, ev) => cb(ev);
    ipcRenderer.on('appupdate:event', h);
    return () => ipcRenderer.removeListener('appupdate:event', h);
  },
  appUpdateState: () => ipcRenderer.invoke('appupdate:state'),
  appUpdateInstall: () => ipcRenderer.invoke('appupdate:install'),
  uiBeat: () => ipcRenderer.send('ui:beat'),
  pathOf: (file) => { try { return webUtils.getPathForFile(file); } catch { return ''; } }
});
