const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("mv", {
  source: () => ipcRenderer.invoke("source"),
  qr: (url) => ipcRenderer.invoke("qr", url),
  approve: (device) => ipcRenderer.invoke("approve", device),
});