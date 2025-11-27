# 云梦镜像客户服务系统桌面版（Client Edition）

基于 Electron 的 CSA（Customer Service Application）桌面应用程序。

## 开发环境

```bash
# 安装依赖
npm install

# 开发模式运行
npm run dev
```

## 配置

创建 `.env` 文件设置 API 地址：

```env
VITE_API_BASE_URL=https://api.yourdomain.com/api
```

修改后需要重新构建应用。

## 构建 Windows 应用

```bash
npm run package:win
```

构建完成后，安装程序会生成在 `release/` 目录。
