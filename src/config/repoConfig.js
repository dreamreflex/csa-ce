"use strict";
/**
 * 仓库配置
 * 后续可以改为从 UI 界面配置，目前先写死在代码中
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultRepoConfig = void 0;
exports.getRepoConfig = getRepoConfig;
exports.buildAuthenticatedUrl = buildAuthenticatedUrl;
/**
 * 默认仓库配置
 * 请根据实际情况修改这里的值
 *
 * 注意：
 * - 如果是公开仓库，可以不填写 username 和 token
 * - 如果是私有仓库，必须填写 username 和 token
 * - token 可以是个人访问令牌（Personal Access Token）或密码
 */
exports.defaultRepoConfig = {
    repoUrl: 'https://cnb.cool/dreamreflex/ce-demo',
    branch: 'main',
    username: 'cnb',
    token: 'avB4WM1u4Wu1566wBHD3H5fgrHC'
};
/**
 * 获取仓库配置
 * 目前返回默认配置，后续可以从 UI 或配置文件读取
 */
function getRepoConfig() {
    return exports.defaultRepoConfig;
}
/**
 * 构建带认证信息的仓库 URL
 * 如果提供了用户名和令牌，会将其嵌入到 URL 中
 */
function buildAuthenticatedUrl(config) {
    const { repoUrl, username, token } = config;
    // 如果没有提供认证信息，直接返回原始 URL
    if (!username || !token) {
        return repoUrl;
    }
    try {
        const url = new URL(repoUrl);
        // 将用户名和令牌编码后嵌入 URL
        url.username = encodeURIComponent(username);
        url.password = encodeURIComponent(token);
        return url.toString();
    }
    catch (error) {
        // 如果 URL 解析失败，尝试简单的字符串替换
        // 处理形如 https://hostname/path/repo.git 的 URL
        if (repoUrl.startsWith('https://')) {
            const withoutProtocol = repoUrl.substring(8);
            const firstSlash = withoutProtocol.indexOf('/');
            if (firstSlash > 0) {
                const host = withoutProtocol.substring(0, firstSlash);
                const path = withoutProtocol.substring(firstSlash);
                return `https://${encodeURIComponent(username)}:${encodeURIComponent(token)}@${host}${path}`;
            }
        }
        // 如果无法解析，返回原始 URL（可能会失败，但至少不会崩溃）
        console.warn('无法解析仓库 URL，将使用原始 URL（可能无法认证）:', repoUrl);
        return repoUrl;
    }
}
//# sourceMappingURL=repoConfig.js.map