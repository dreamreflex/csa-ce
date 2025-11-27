import { ipcMain, dialog, IpcMainInvokeEvent, shell } from 'electron';
import * as path from 'path';
import * as fs from 'fs';

/**
 * 注册所有 IPC 处理器
 */
/**
 * 注册所有 IPC 处理器
 * 目前仅保留基本的 IPC 功能
 */
export function registerIpcHandlers(): void {
  // 打开文件夹（保留，可能用于文件下载等）
  ipcMain.handle('open-folder', async (event: IpcMainInvokeEvent, folderPath: string): Promise<{ success: boolean; message?: string }> => {
    try {
      // 检查路径是否存在
      if (!fs.existsSync(folderPath)) {
        return {
          success: false,
          message: '文件夹不存在'
        };
      }

      // 使用系统的默认方式打开文件夹
      await shell.openPath(folderPath);

      return {
        success: true
      };
    } catch (error: any) {
      console.error('打开文件夹失败:', error);
      return {
        success: false,
        message: error?.message || '打开文件夹失败'
      };
    }
  });

  // 可以在这里添加其他 Electron 特定的 IPC 处理器
}

