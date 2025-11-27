import { contextBridge, ipcRenderer } from 'electron';

/**
 * 暴露安全的 API 给渲染进程
 * 在上下文隔离模式下，这是唯一的安全方式
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // 打开文件夹（可能用于文件下载等功能）
  openFolder: (folderPath: string): Promise<{ success: boolean; message?: string }> => {
    return ipcRenderer.invoke('open-folder', folderPath);
  }
});

// 类型声明（用于 TypeScript 类型提示）
declare global {
  interface Window {
    electronAPI: {
      openFolder: (folderPath: string) => Promise<{ success: boolean; message?: string }>;
    };
  }
}

