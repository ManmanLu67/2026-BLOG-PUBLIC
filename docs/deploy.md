# Deploy & GitHub App

基于 [2025-blog-public](https://github.com/YYsuni/2025-blog-public) 的 serverless 博客。内容在仓库 `public/blogs/`，写作经 GitHub App 提交。

## 环境变量

| 变量 | 说明 |
|------|------|
| `NEXT_PUBLIC_GITHUB_OWNER` | GitHub 用户名 |
| `NEXT_PUBLIC_GITHUB_REPO` | 仓库名 |
| `NEXT_PUBLIC_GITHUB_BRANCH` | 默认 `main` |
| `NEXT_PUBLIC_GITHUB_APP_ID` | GitHub App ID |
| `NEXT_PUBLIC_GITHUB_ENCRYPT_KEY` | 浏览器内加密 PEM 用 |
| `BLOG_SLUG_KEY` | 点赞 slug 前缀（可选） |
| `NEXT_PUBLIC_LIKE_API_URL` | 点赞 API，默认仍指向参考仓 Worker；**请换成自建** |

站点内贴 GitHub App **Private Key**（勿提交进 git）。流程见 [`README.md`](../README.md) 与上游说明。

## Vercel

1. Import 本仓库 → Deploy  
2. 填环境变量 → 再部署一次  
3. 创建 GitHub App：仓库 Contents write，安装到本仓，下载 Private Key  

## 首页交互

- **中心叶**：问候 + 可选头像，点击 `/about`
- **四近导航叶**：近期文章 / 我的项目 / 关于网站 / 推荐分享 → 进栏目列表
- **导航旁空白叶**：点击生成装饰空白叶（舞台有上限）
- **时间 / 日期**：左上相邻两叶，实时刷新
- **GitHub / 邮箱**：右下相邻两叶，读站点配置社交链接
- **外圈叶**：最新文章入口
- **太阳**：全站点赞（`SunLike`）
- **水滴**：可拖，点击进 `/write`
- **燕子**：有曲目且开启音乐时，点击播放 / 再点暂停
- **背景**：首页白底；内页可选背景图（`enableBackgroundImage`）+ `BlurredBubblesBackground`
- **配置**：锄头 overlay，或 `Ctrl/Cmd + L` / `,`

## 设计

见 [docs/design.md](./design.md)。
