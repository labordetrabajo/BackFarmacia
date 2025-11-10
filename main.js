const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1024,
    height: 768,
    fullscreen: false,
    resizable: true,
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  win.loadURL(`file://${path.join(__dirname, 'build', 'index.html')}`);
  // win.webContents.openDevTools(); // opcional
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// Escucha mensajes de React para imprimir solo el turno
ipcMain.on('imprimir-turno', (event, turno) => {
  if (!win) return;

  // Crear ventana invisible para imprimir solo el ticket
  const printWin = new BrowserWindow({
    width: 300,
    height: 400,
    show: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  // Contenido HTML del ticket
  const html = `
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; text-align: center; margin: 20px; }
          h2 { margin: 0; font-size: 18px; }
          h3 { margin: 10px 0; font-size: 32px; }
          p { margin-top: 20px; font-size: 14px; }
        </style>
      </head>
      <body>
        <h2>Su número es:</h2>
        <h3>${turno}</h3>
        <p>Gracias por su paciencia</p>
      </body>
    </html>
  `;

  printWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));

  printWin.webContents.on('did-finish-load', () => {
    printWin.webContents.print({ silent: true, printBackground: false }, () => {
      printWin.close();
    });
  });
});
