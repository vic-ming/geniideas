const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');
const Database = require('better-sqlite3');

let mainWindow;
let db;

// 初始化 SQLite 數據庫
function initDatabase() {
  const dbPath = path.join(__dirname, 'database.sqlite');
  db = new Database(dbPath);
  
  // 創建圖表表
  db.exec(`
    CREATE TABLE IF NOT EXISTS charts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      data TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // 創建示例表（保留原有功能）
  db.exec(`
    CREATE TABLE IF NOT EXISTS ideas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      category TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // 插入一些示例圖表數據
  const insertChart = db.prepare('INSERT INTO charts (name, description, data) VALUES (?, ?, ?)');
  const chartCount = db.prepare('SELECT COUNT(*) as count FROM charts').get();
  
  if (chartCount.count === 0) {
    const sampleChart = {
      nodes: [
        { id: '1', type: 'input', data: { label: '開始' }, position: { x: 250, y: 25 } },
      ],
      edges: [
        { id: 'e1-2', source: '1', target: '2' },
        { id: 'e1-3', source: '1', target: '3' }
      ]
    };
    
    insertChart.run('示例流程圖', '這是一個示例流程圖', JSON.stringify(sampleChart));
  }
}

// 創建主窗口
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, 'icon.png'),
    titleBarStyle: 'default',
    show: false
  });

  const startUrl = isDev 
    ? 'http://localhost:3000' 
    : `file://${path.join(__dirname, '../build/index.html')}`;
  
  mainWindow.loadURL(startUrl);

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// 應用程式事件
app.whenReady().then(() => {
  initDatabase();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC 處理器 - 圖表相關
ipcMain.handle('get-charts', async () => {
  try {
    const charts = db.prepare('SELECT * FROM charts ORDER BY created_at DESC').all();
    return { success: true, data: charts };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('save-chart', async (event, chart) => {
  try {
    const insertChart = db.prepare('INSERT INTO charts (name, description, data) VALUES (?, ?, ?)');
    const result = insertChart.run(chart.name, chart.description, JSON.stringify(chart.data));
    return { success: true, id: result.lastInsertRowid };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('update-chart', async (event, chart) => {
  try {
    const updateChart = db.prepare('UPDATE charts SET name = ?, description = ?, data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    updateChart.run(chart.name, chart.description, JSON.stringify(chart.data), chart.id);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-chart', async (event, id) => {
  try {
    const deleteChart = db.prepare('DELETE FROM charts WHERE id = ?');
    deleteChart.run(id);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-chart', async (event, id) => {
  try {
    const chart = db.prepare('SELECT * FROM charts WHERE id = ?').get(id);
    if (chart) {
      chart.data = JSON.parse(chart.data);
      return { success: true, data: chart };
    } else {
      return { success: false, error: '圖表不存在' };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// IPC 處理器 - 想法相關（保留原有功能）
ipcMain.handle('get-ideas', async () => {
  try {
    const ideas = db.prepare('SELECT * FROM ideas ORDER BY created_at DESC').all();
    return { success: true, data: ideas };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('add-idea', async (event, idea) => {
  try {
    const insertIdea = db.prepare('INSERT INTO ideas (title, description, category) VALUES (?, ?, ?)');
    const result = insertIdea.run(idea.title, idea.description, idea.category);
    return { success: true, id: result.lastInsertRowid };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('update-idea', async (event, idea) => {
  try {
    const updateIdea = db.prepare('UPDATE ideas SET title = ?, description = ?, category = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?');
    updateIdea.run(idea.title, idea.description, idea.category, idea.id);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-idea', async (event, id) => {
  try {
    const deleteIdea = db.prepare('DELETE FROM ideas WHERE id = ?');
    deleteIdea.run(id);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 應用程式退出時關閉數據庫連接
app.on('before-quit', () => {
  if (db) {
    db.close();
  }
});
