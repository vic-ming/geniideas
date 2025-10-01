# FlowChart Studio - 圖表繪製軟體

一個基於 React Flow + Electron + SQLite 的專業圖表繪製桌面應用程式。

## 功能特色

- 🎨 **圖表繪製**: 使用 React Flow 創建專業的流程圖、組織架構圖等
- 🔗 **拖拽連接**: 直觀的拖拽操作，輕鬆連接節點
- 📝 **節點管理**: 添加、編輯、刪除圖表節點
- 💾 **本地存儲**: 使用 SQLite 數據庫保存圖表數據
- 🖥️ **桌面應用**: 基於 Electron 的跨平台桌面應用
- 🎯 **響應式設計**: 適配不同屏幕尺寸的現代 UI

## 技術棧

- **前端**: React 18 + React Flow
- **路由**: React Router DOM
- **桌面框架**: Electron 27
- **數據庫**: SQLite (better-sqlite3)
- **樣式**: CSS3 (自定義樣式)
- **構建工具**: Create React App

## 安裝和運行

### 1. 安裝依賴

```bash
npm install
```

### 2. 開發模式運行

```bash
# 同時啟動 React 開發服務器和 Electron
npm run electron-dev
```

### 3. 僅運行 React 開發服務器

```bash
npm start
```

### 4. 僅運行 Electron

```bash
npm run electron
```

### 5. 構建生產版本

```bash
# 構建 React 應用
npm run build

# 構建 Electron 應用
npm run electron-pack
```

## 專案結構

```
geniideas/
├── public/
│   ├── electron.js          # Electron 主進程
│   ├── preload.js           # 預載入腳本
│   └── index.html           # HTML 模板
├── src/
│   ├── components/
│   │   ├── IdeaCard.js      # 想法卡片組件
│   │   └── AddIdeaForm.js   # 添加想法表單組件
│   ├── App.js               # 主應用組件
│   ├── App.css              # 應用樣式
│   ├── index.js             # React 入口點
│   └── index.css            # 全局樣式
├── package.json             # 專案配置
└── README.md               # 說明文檔
```

## 使用說明

### 起始畫面
1. **新建圖表**: 點擊「新建圖表」按鈕進入圖表編輯器
2. **打開圖表**: 點擊「打開圖表」按鈕載入已保存的圖表

### 圖表編輯器
1. **添加節點**: 在輸入框中輸入節點名稱，點擊「添加節點」按鈕
2. **連接節點**: 拖拽節點上的連接點來創建連接線
3. **編輯節點**: 點擊節點進行選擇，然後點擊「編輯」按鈕
4. **刪除節點**: 選中節點後點擊「刪除節點」按鈕
5. **保存圖表**: 點擊「保存」按鈕將圖表保存到本地數據庫
6. **載入圖表**: 點擊「載入」按鈕從數據庫載入已保存的圖表

## 數據庫

應用使用 SQLite 數據庫存儲圖表數據，數據庫文件位於 `public/database.sqlite`。

數據庫表結構：
```sql
-- 圖表表
CREATE TABLE charts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  data TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 想法表（保留原有功能）
CREATE TABLE ideas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 開發說明

- 在開發模式下，如果 Electron API 不可用，應用會使用模擬數據
- 所有數據庫操作都通過 IPC 在主進程中執行
- 渲染進程通過 preload.js 安全地與主進程通信

## 構建和分發

使用 `npm run electron-pack` 可以構建可分發的應用程序包：

- **macOS**: 生成 .dmg 文件
- **Windows**: 生成 .exe 安裝程序
- **Linux**: 生成 AppImage 文件

## 許可證

MIT License
