const { app, BrowserWindow, ipcMain, desktopCapturer, screen, dialog } = require("electron");
const path = require("path");
const QRCode = require("qrcode");

let win;

app.whenReady().then(() => {
  win = new BrowserWindow({
    width: 420,
    height: 620,
    title: "LinkScreen",
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, "preload.js"), backgroundThrottling: false },
  });
  win.loadFile("index.html");
});

ipcMain.handle("source", async () => {
  const sources = await desktopCapturer.getSources({ types: ["screen"] });
  const main = String(screen.getPrimaryDisplay().id);
  return (sources.find((s) => s.display_id === main) || sources[0]).id;
});

ipcMain.handle("qr", (_e, url) => QRCode.toDataURL(url, { width: 240, margin: 1 }));

ipcMain.handle("approve", async (_e, device) => {
  const { response } = await dialog.showMessageBox(win, {
    type: "question",
    title: "LinkScreen",
    message: `Allow "${String(device).slice(0, 20)}" to view your screen?`,
    buttons: ["Decline", "Allow"],
    defaultId: 0,
    cancelId: 0,
  });
  return response === 1;
});

app.on("window-all-closed", () => app.quit());