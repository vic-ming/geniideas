const { contextBridge, ipcRenderer } = require('electron');

// 暴露安全的 API 給渲染進程
contextBridge.exposeInMainWorld('electronAPI', {
  // 圖表相關 API
  getCharts: () => ipcRenderer.invoke('get-charts'),
  saveChart: (chart) => ipcRenderer.invoke('save-chart', chart),
  updateChart: (chart) => ipcRenderer.invoke('update-chart', chart),
  deleteChart: (id) => ipcRenderer.invoke('delete-chart', id),
  getChart: (id) => ipcRenderer.invoke('get-chart', id),
  
  // 想法相關 API（保留原有功能）
  getIdeas: () => ipcRenderer.invoke('get-ideas'),
  addIdea: (idea) => ipcRenderer.invoke('add-idea', idea),
  updateIdea: (idea) => ipcRenderer.invoke('update-idea', idea),
  deleteIdea: (id) => ipcRenderer.invoke('delete-idea', id)
});
