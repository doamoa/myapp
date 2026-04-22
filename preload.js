const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // 데이터
  loadData: () => ipcRenderer.invoke('data:load'),
  saveItem: (type, item) => ipcRenderer.invoke('data:save-item', { type, item }),
  deleteItem: (type, id) => ipcRenderer.invoke('data:delete-item', { type, id }),
  addCategory: (type, name) => ipcRenderer.invoke('data:add-category', { type, name }),
  removeCategory: (type, name) => ipcRenderer.invoke('data:remove-category', { type, name }),
  renameCategory: (type, oldName, newName) => ipcRenderer.invoke('data:rename-category', { type, oldName, newName }),
  reorderCategories: (type, categories) => ipcRenderer.invoke('data:reorder-categories', { type, categories }),
  exportData: (type, items) => ipcRenderer.invoke('data:export', { type, items }),

  // 작업지시서
  saveWorkOrder: (workOrder) => ipcRenderer.invoke('data:save-work-order', { workOrder }),
  deleteWorkOrder: (id) => ipcRenderer.invoke('data:delete-work-order', { id }),

  // 이미지
  openImageDialog: () => ipcRenderer.invoke('dialog:open-image'),

  // AI
  analyzeImage: (payload) => ipcRenderer.invoke('ai:analyze-image', payload),
  testAiConnection: (apiKey) => ipcRenderer.invoke('ai:test-connection', { apiKey }),
  loadAiConfig: () => ipcRenderer.invoke('config:load-ai'),
  saveAiConfig: (config) => ipcRenderer.invoke('config:save-ai', config),

  // 창 컨트롤
  windowMinimize: () => ipcRenderer.send('window:minimize'),
  windowMaximize: () => ipcRenderer.send('window:maximize'),
  windowClose: () => ipcRenderer.send('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:is-maximized'),
});

