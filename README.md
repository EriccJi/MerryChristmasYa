# CHRISTMAS AFTERGLOW V1.2 — Standalone Edition

A little Christmas surprise for a good friend.

这是一个完全独立的静态互动圣诞网站，不依赖 Muse、账号系统、数据库或服务端 API。它包含六大场景、五份礼物与解锁逻辑、SECRET MESSAGE 隐藏彩蛋、圣诞信、星空许愿、最终惊喜、合成音乐与音效。

## 本地运行

直接用浏览器打开 `index.html`，或在项目目录启动任意静态文件服务器后访问。

进度、愿望、照片与定制内容只保存在当前浏览器的 `localStorage` 中，不会云端同步。换设备或清除浏览器数据后，进度不会跟随。

## GitHub Pages 部署

1. 将本目录文件推送到 GitHub 仓库的 `main` 分支。
2. 打开仓库 **Settings → Pages**。
3. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。
4. 推送到 `main` 后，`.github/workflows/deploy.yml` 会自动发布网站。

本仓库的预期地址：

https://ericcji.github.io/MerryChristmasYa/

## 个性化

独立版默认不包含私人照片、真实共同回忆或服务端数据。称呼、署名和信件等内容应只填写你确认可以公开的内容，因为 GitHub Pages 公开仓库中的文件任何人都可以下载。

编辑入口使用 `?edit=1` 软门控；它不是安全权限控制。不要把私人信息放进公开仓库。

## 技术说明

- 纯静态 HTML/CSS/JavaScript
- 状态驱动的场景切换，不依赖服务器路由
- 相对路径，兼容 GitHub Pages 项目子目录
- `localStorage` 保存进度，存储不可用时仍可运行
- 音乐在用户主动交互后启动
- 支持桌面与移动端触摸操作

详细迁移说明见 `MIGRATION-REPORT.md`。
