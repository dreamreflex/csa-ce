# 云梦镜像客户服务系统桌面版（Client Edition）

该仓库是云梦镜像客户服务系统（CSA）的桌面端，您可以随时使用该桌面端进行和网页端相同的功能。

我们利用客户服务系统向客户提供符合SLA协议的持续服务，同时也是沟通平台，允许用户在平台上反馈任何信息。

- 了解更多功能，请查看我们的[帮助文档](https://doc.dreamreflex.com/%E5%AE%A2%E6%88%B7%E6%96%87%E6%A1%A3/%E5%B8%AE%E5%8A%A9%E4%B8%AD%E5%BF%83)

- 如果您想自行开发或接入您的业务系统，您可以参考[OpenAPI文档](https://doc.dreamreflex.com/%E5%BC%80%E5%8F%91%E8%BF%90%E7%BB%B4/%E7%AC%AC%E4%B8%89%E6%96%B9%E6%8E%A5%E5%85%A5)

- 您使用我们的软件即代表您同意了[服务条款](https://doc.dreamreflex.com/%E6%B3%95%E5%BE%8B%E6%96%87%E6%A1%A3/%E6%9C%8D%E5%8A%A1%E6%9D%A1%E6%AC%BE)

## 开发者支持

若您想再此软件的基础上进行开发或调试，请保障

1. 您的系统为x86或arm架构
2. 支持Node环境

### 安装

```bash
# 安装依赖
npm install

# 开发模式运行
npm run dev
```

### 配置

创建 `.env` 文件设置 API 地址：

```env
VITE_API_BASE_URL=https://api.yourdomain.com/api
```

我们建议您参考[OpenAPI文档](https://doc.dreamreflex.com/%E5%BC%80%E5%8F%91%E8%BF%90%E7%BB%B4/%E7%AC%AC%E4%B8%89%E6%96%B9%E6%8E%A5%E5%85%A5)

### 构建 Windows 应用

```bash
npm run package:win
```

构建完成后，安装程序会生成在 `release/` 目录。

## 滥用举报

若您发现了CDN滥用情况，请向 abuse@dreamreflex.com 进行举报。
