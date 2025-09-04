const { app, BrowserWindow, Menu, shell, dialog } = require('electron');

// Check if electron is properly loaded
if (!app) {
  console.error('Electron app not found. Make sure Electron is installed.');
  process.exit(1);
}
const path = require('path');

let mainWindow;

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    icon: path.join(__dirname, 'assets', 'icon.png'),
    titleBarStyle: 'default',
    show: false, // Don't show until ready
    backgroundColor: '#0f0f23' // Match app background
  });

  // Load the app
  mainWindow.loadFile('index.html');

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    
    // Focus the window
    if (process.platform === 'darwin') {
      app.dock.show();
    }
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Create application menu
  createMenu();
}

function createMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'New Entry',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            mainWindow.webContents.executeJavaScript(`
              switchTab('journal');
              document.getElementById('journalText').focus();
            `);
          }
        },
        {
          label: 'Export Data',
          accelerator: 'CmdOrCtrl+E',
          click: () => {
            mainWindow.webContents.executeJavaScript('exportData()');
          }
        },
        { type: 'separator' },
        {
          label: 'Quit',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Calendar',
          accelerator: 'CmdOrCtrl+1',
          click: () => {
            mainWindow.webContents.executeJavaScript(`switchTab('calendar')`);
          }
        },
        {
          label: 'Journal',
          accelerator: 'CmdOrCtrl+2',
          click: () => {
            mainWindow.webContents.executeJavaScript(`switchTab('journal')`);
          }
        },
        {
          label: 'Meditation',
          accelerator: 'CmdOrCtrl+3',
          click: () => {
            mainWindow.webContents.executeJavaScript(`switchTab('meditation')`);
          }
        },
        {
          label: 'Analytics',
          accelerator: 'CmdOrCtrl+4',
          click: () => {
            mainWindow.webContents.executeJavaScript(`switchTab('analytics')`);
          }
        },
        {
          label: 'Goals',
          accelerator: 'CmdOrCtrl+5',
          click: () => {
            mainWindow.webContents.executeJavaScript(`switchTab('goals')`);
          }
        },
        { type: 'separator' },
        {
          label: 'Toggle Fullscreen',
          accelerator: process.platform === 'darwin' ? 'Ctrl+Cmd+F' : 'F11',
          click: () => {
            mainWindow.setFullScreen(!mainWindow.isFullScreen());
          }
        },
        {
          label: 'Reload',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            mainWindow.reload();
          }
        },
        {
          label: 'Toggle Developer Tools',
          accelerator: process.platform === 'darwin' ? 'Alt+Cmd+I' : 'Ctrl+Shift+I',
          click: () => {
            mainWindow.webContents.toggleDevTools();
          }
        }
      ]
    },
    {
      label: 'Wellness',
      submenu: [
        {
          label: 'Quick Meditation (2min)',
          accelerator: 'CmdOrCtrl+M',
          click: () => {
            mainWindow.webContents.executeJavaScript('quickMeditation()');
          }
        },
        {
          label: 'Breathing Exercise',
          accelerator: 'CmdOrCtrl+B',
          click: () => {
            mainWindow.webContents.executeJavaScript('breathingExercise()');
          }
        },
        {
          label: 'Gratitude Practice',
          accelerator: 'CmdOrCtrl+G',
          click: () => {
            mainWindow.webContents.executeJavaScript('gratitudePractice()');
          }
        },
        {
          label: 'Positive Affirmation',
          accelerator: 'CmdOrCtrl+P',
          click: () => {
            mainWindow.webContents.executeJavaScript('positiveAffirmation()');
          }
        }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About Owlain',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About Owlain',
              message: 'Owlain - Your Emotional Wellness Companion',
              detail: 'Version 1.0.0\\n\\nOwlain is your adorable owl companion designed to help you track your moods, practice mindfulness, and maintain emotional wellness.\\n\\nFeatures:\\n��� Mood tracking with visual calendar\\n• Guided meditation and breathing exercises\\n• Daily journaling with prompts\\n• Sleep and wellness analytics\\n• Personalized insights and goals\\n\\nTake care of your mental health with Owlain! 🦉💙',
              buttons: ['OK']
            });
          }
        },
        {
          label: 'Keyboard Shortcuts',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'Keyboard Shortcuts',
              message: 'Owlain Keyboard Shortcuts',
              detail: 'Navigation:\\nCtrl+1 - Calendar\\nCtrl+2 - Journal\\nCtrl+3 - Meditation\\nCtrl+4 - Analytics\\nCtrl+5 - Goals\\n\\nActions:\\nCtrl+N - New Journal Entry\\nCtrl+E - Export Data\\nCtrl+M - Quick Meditation\\nCtrl+B - Breathing Exercise\\nCtrl+G - Gratitude Practice\\nCtrl+P - Positive Affirmation\\n\\nGeneral:\\nF11 - Toggle Fullscreen\\nCtrl+R - Reload\\nCtrl+Q - Quit',
              buttons: ['OK']
            });
          }
        }
      ]
    }
  ];

  // macOS specific menu adjustments
  if (process.platform === 'darwin') {
    template.unshift({
      label: app.getName(),
      submenu: [
        {
          label: 'About ' + app.getName(),
          role: 'about'
        },
        { type: 'separator' },
        {
          label: 'Services',
          role: 'services',
          submenu: []
        },
        { type: 'separator' },
        {
          label: 'Hide ' + app.getName(),
          accelerator: 'Command+H',
          role: 'hide'
        },
        {
          label: 'Hide Others',
          accelerator: 'Command+Shift+H',
          role: 'hideothers'
        },
        {
          label: 'Show All',
          role: 'unhide'
        },
        { type: 'separator' },
        {
          label: 'Quit',
          accelerator: 'Command+Q',
          click: () => app.quit()
        }
      ]
    });
  }

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// App event handlers
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Security: Prevent new window creation
app.on('web-contents-created', (event, contents) => {
  contents.on('new-window', (event, navigationUrl) => {
    event.preventDefault();
    shell.openExternal(navigationUrl);
  });
});

// Handle certificate errors
app.on('certificate-error', (event, webContents, url, error, certificate, callback) => {
  event.preventDefault();
  callback(true);
});

// Auto-updater events (for future updates)
app.on('ready', () => {
  // Auto-updater logic can be added here
});