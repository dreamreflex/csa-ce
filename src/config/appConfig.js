"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLastSelectedDirectory = getLastSelectedDirectory;
exports.setLastSelectedDirectory = setLastSelectedDirectory;
exports.clearConfig = clearConfig;
const electron_store_1 = __importDefault(require("electron-store"));
// 创建配置存储实例
const store = new electron_store_1.default({
    name: 'app-config',
    defaults: {
        lastSelectedDirectory: ''
    }
});
/**
 * 获取最近选择的目录
 */
function getLastSelectedDirectory() {
    return store.get('lastSelectedDirectory', '');
}
/**
 * 保存最近选择的目录
 */
function setLastSelectedDirectory(dirPath) {
    store.set('lastSelectedDirectory', dirPath);
}
/**
 * 清除所有配置（可选功能）
 */
function clearConfig() {
    store.clear();
}
//# sourceMappingURL=appConfig.js.map