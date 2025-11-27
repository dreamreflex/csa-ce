"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
/**
 * 暴露安全的 API 给渲染进程
 * 在上下文隔离模式下，这是唯一的安全方式
 */
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    // 检查 Git 是否安装
    checkGitInstalled: () => {
        return electron_1.ipcRenderer.invoke('check-git-installed');
    },
    // 选择目录
    selectDirectory: () => {
        return electron_1.ipcRenderer.invoke('select-directory');
    },
    // 获取上次选择的目录
    getLastDirectory: () => {
        return electron_1.ipcRenderer.invoke('get-last-directory');
    },
    // 检查仓库状态
    checkRepoStatus: (targetDir) => {
        return electron_1.ipcRenderer.invoke('check-repo-status', targetDir);
    },
    // 执行同步
    syncRepo: (targetDir) => {
        return electron_1.ipcRenderer.invoke('sync-repo', targetDir);
    },
    // 获取仓库配置
    getRepoConfig: () => {
        return electron_1.ipcRenderer.invoke('get-repo-config');
    },
    // 打开文件夹
    openFolder: (folderPath) => {
        return electron_1.ipcRenderer.invoke('open-folder', folderPath);
    }
});
//# sourceMappingURL=preload.js.map