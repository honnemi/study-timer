const { app, BrowserWindow, ipcMain } = require('electron/main')

const path = require('path');

app.setAppUserModelId('com.honnemi.studytimerv2');

const createWindow = () => {
  const win = new BrowserWindow({
    width: 400,
    height: 575,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    autoHideMenuBar: true,
    transparent: false,
    frame: false,
    icon: path.join(__dirname, 'images/icon.png'), 
    webPreferences: {
      nodeIntegration: true
    }
  })

  win.loadFile('home.html')
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})