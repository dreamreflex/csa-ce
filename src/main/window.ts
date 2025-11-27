import { BrowserWindow, app, shell } from 'electron';
import * as path from 'path';

/**
 * 创建主窗口
 */
export function createMainWindow(): BrowserWindow {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1000,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, '../preload/preload.js'),
      webSecurity: true
    },
    icon: path.join(__dirname, '../../build/icon.ico'), // 应用图标
    show: false // 先不显示，等加载完成后再显示
  });

  // 加载 HTML 文件
  // 检测开发模式：检查环境变量或文件是否存在
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  const rendererPath = path.join(__dirname, '../renderer/index.html');
  
  if (isDev) {
    // 开发模式：从 Vite 开发服务器加载
    mainWindow.loadURL('http://localhost:5173').catch((err) => {
      console.error('Failed to load Vite dev server, falling back to file:', err);
      // 如果开发服务器不可用，尝试加载文件（如果存在）
      const fs = require('fs');
      if (fs.existsSync(rendererPath)) {
        mainWindow.loadFile(rendererPath);
      }
    });
    // 开发时自动打开开发者工具
    mainWindow.webContents.openDevTools();
  } else {
    // 生产模式：从打包后的文件加载
    mainWindow.loadFile(rendererPath);
  }

  // 处理外部链接：在浏览器中打开，而不是在应用内打开
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // 检查是否是外部链接（http:// 或 https://）
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
      return { action: 'deny' }; // 阻止在应用内打开
    }
    return { action: 'allow' }; // 允许应用内路由
  });

  // 监听导航事件，阻止外部链接在应用内打开
  mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
    const parsedUrl = new URL(navigationUrl);
    
    // 如果导航到外部 URL（不是 localhost 或 file://），在浏览器中打开
    if (parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:') {
      // 检查是否是本地开发服务器
      if (parsedUrl.hostname === 'localhost' || parsedUrl.hostname === '127.0.0.1') {
        // 允许 localhost 导航（开发服务器）
        return;
      }
      
      // 外部链接，在浏览器中打开并阻止导航
      event.preventDefault();
      shell.openExternal(navigationUrl);
    }
  });

  // 窗口准备好后显示
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // 处理窗口关闭
  mainWindow.on('closed', () => {
    // 在 Windows 和 Linux 上，关闭窗口通常意味着退出应用
    // 如果需要保持后台运行，可以在这里做处理
  });

  return mainWindow;
}

