import { app, BrowserWindow, Menu } from 'electron';
import { createMainWindow } from './window';
import { registerIpcHandlers } from './ipc-handlers';

// 保持对窗口对象的全局引用，避免被垃圾回收
let mainWindow: BrowserWindow | null = null;

/**
 * 应用初始化
 */
function initializeApp(): void {
  // 注册 IPC 处理器
  registerIpcHandlers();

  // 移除原生菜单栏（File 和 Help 等菜单）
  app.whenReady().then(() => {
    // 创建空菜单栏，移除所有默认菜单
    Menu.setApplicationMenu(null);
    
    mainWindow = createMainWindow();

    app.on('activate', () => {
      // 在 macOS 上，当点击 dock 图标且没有其他窗口打开时
      // 通常会重新创建一个窗口
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindow = createMainWindow();
      }
    });
  });

  // 当所有窗口都被关闭时退出应用
  // 在 macOS 上，除非用户明确用 Cmd + Q 退出
  // 否则应用及其菜单栏会保持激活状态
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  // 在应用退出前清理
  app.on('before-quit', () => {
    // 可以在这里做一些清理工作
  });
}

// 启动应用
initializeApp();

