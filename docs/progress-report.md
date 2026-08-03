# personalblog 项目进度报告

**日期：** 2026-08-03  
**范围：** Stitch 设计对齐 → 内页壳 → Shell / cards / Write / brand → Write / Config / Projects → Cluster / Hover / Write → 默认 meta + 结构清理  
**结论：** 聚拢可读、旧卡牌/帽子已清；音乐鸟 + Art/背景/音乐自动门禁 + README/reference ignore 已落地；`pnpm build` 见阶段 K 验证。

---

## 1. 摘要

本仓库是基于 [YYsuni/2025-blog-public](https://github.com/YYsuni/2025-blog-public) 的 serverless 博客，叠加 **Ecosystem Lab** 首页，并用 Google Stitch 项目 `10632787925745097851` 做内页 chrome 对照。

| 层 | 状态 |
|----|------|
| 首页生态舞台 + 色板 | 已稳定；色 token 为内页唯一真相源 |
| 内页壳（FixedRail / Detail / Write） | 已落地；Blog 与其它列表页共用 FixedSiteRail |
| Shell polish（CTA / 卡形 / Lila / Write leaf） | **已落地**（2026-08-03） |
| Write / Config / Projects 重构 | **已落地**（2026-08-03） |
| Config / Projects / Write 第二轮 | **已落地**（2026-08-03） |
| Cluster / Hover / Write 修正 | **已落地**（2026-08-03） |
| 四项 polish（养分条位/聚拢/Projects sticky/Write 气泡） | **已落地**（2026-08-03） |
| Write 安全圆角壳 + 养分条默认开 / 清 art 残留 | **已落地**（2026-08-03） |
| 首图门禁 + Write 叶形不裁切（overflow visible） | **已落地**（2026-08-03） |
| About 重写 + 音乐/备案等资源门禁 | **已落地**（2026-08-03） |
| 默认 meta + 旧卡牌/帽子/布局 tab 清理 | **已落地**（2026-08-03） |
| 像素 diff 流水线 | 可用；最新 mismatch 见下文 |
| 文档 / 死代码清理 | **部分欠缺**（卡牌/帽子已清；死 CSS 仍欠） |

设计 tokens：[`docs/design.md`](./design.md)  
部署清单：[`docs/deploy.md`](./deploy.md)  
侧栏类型：[`design-archive/stitch-10632787925745097851/SIDEBARS.md`](../design-archive/stitch-10632787925745097851/SIDEBARS.md)  
像素表：[`design-archive/stitch-10632787925745097851/diff/METRICS.md`](../design-archive/stitch-10632787925745097851/diff/METRICS.md)

---

## 2. 技术栈与关键路径

- **Stack：** Next.js 16 + React 19 + Tailwind CSS v4  
- **内容：** `public/blogs/{slug}/` + `index.json`  
- **CMS：** GitHub App（浏览器 JWT → Installation Token）  
- **托管：** Vercel（或 OpenNext → Cloudflare）

| 路径 | 用途 |
|------|------|
| `src/app/(home)/ecosystem-home.tsx` | 首页内容地图 |
| `src/styles/ecosystem.css` | 叶 / 太阳 / 水滴样式 |
| `src/styles/inner-shell.css` | 内页壳、blob、Write zen |
| `src/components/site-nav/` | FixedSiteRail、PageWithRail、DetailTopChrome、nav-items |
| `design-archive/stitch-10632787925745097851/` | Stitch HTML + visual-diff |
| `scripts/visual-diff.mjs` | `pnpm visual-diff` |

---

## 3. 工作时间线（约 2026-08-03 本会话）

### 阶段 A — Stitch MCP / 设计归档

- 排查 Stitch MCP 鉴权（Bearer / API Key）与工具可见性。
- HTML 蓝图落入 `design-archive/stitch-10632787925745097851/html/`（blog-v4、about、share、projects、detail、write）。
- 约定：**布局可学 Stitch，颜色必须用首页 token**（禁止产品色回写成 Stitch Material）。

### 阶段 B — 内页壳拆分

| 类型 | 组件 | 路由 |
|------|------|------|
| A FixedRail | `FixedSiteRail` | `/blog`、`/about`、`/share`、`/projects` |
| C Detail | `DetailTopChrome` | `/blog/[id]`（无站点侧栏） |
| D MetaRail | `WriteSidebar` | `/write`、`/write/[slug]` |

- 删除：`InnerShell`、`SiteNavSidebar`、`BlogInFlowRail`、`WriteBackLink` 等重复壳。
- 导航五链：HOMEPAGE / ARCHIVES / PROJECTS / ABOUT / SHARE（无 Settings）。
- 邮箱 CTA：复制 `siteContent.socialButtons` 中 email（后改为文案 GET IN TOUCH）。

### 阶段 C — 视觉 diff

- 脚本：`scripts/visual-diff.mjs`（Stitch HTML 重着色基线 vs 本地路由，1440×900）。
- 产出：`diff/{slug}/`、`METRICS.md`、`REPORT.md`。
- 原则：低 % 不等于完美；优先看 heatmap 的 chrome，内容漂移（CMS vs Stitch 文案）可接受。

### 阶段 D — Chrome 对齐（HOLD 入壳）

- Blog：FixedSiteRail；日/周/月（+分类）筛选条保留并重肤。
- Projects：浮动节点 + 呼吸动画。
- Share：筛选弱化入壳。
- About：GitHub + Like 区保留。
- 列表/详情右上角「编辑」保留。
- 首页叶中文：近期文章 / 我的项目 / 关于网站 / 推荐分享。

### 阶段 E — Shell / cards / Write / brand（本轮计划）

拍板：1A 删顶英；2A Write 取消/删除进顶栏；3A 仅 Projects/Share 用更方 blob。

| 项 | 结果 |
|----|------|
| 侧栏 `Email` → `GET IN TOUCH` | 完成 |
| 删 Archives/Projects/Share 桌面顶栏英文字块 | 完成 |
| `blob-shape-1--squarish`（Projects/Share） | 完成 |
| Archives 右侧卡镜像 radius + 光晕左上 | 完成（**不用** squarish，符合 3A） |
| About 心形 → 内联水滴点赞 | 完成（`WaterDropLikeButton`） |
| 展示品牌 Suni → Lila / Lila.Zen | 完成（不动 URL/域名） |
| Write：`.write-zen-shell` leaf morph、Actions 进顶栏、pebble | 完成（无独立 `zen-leaf` 资源名） |
| `pnpm build` + `pnpm visual-diff` | 完成 |

### 阶段 F — Write / Config / Projects 重构

| 项 | 结果 |
|----|------|
| Write shell 尺寸 / flex 高度链 / MetaRail `<1024` 堆叠 | 完成 |
| Cover / Meta / Images / Tag mint 云形；fullscreen preview | 完成 |
| 配置仍仅首页入口（锄头 / ⋯ / `Ctrl+,`） | 完成（无全局挂载、无侧栏齿轮） |
| 色彩页 → `ecosystemPalette` 语义色；去掉气泡增删/随机/旧 preset | 完成 |
| 配置弹窗 glass / hold-segment / pebble | 完成 |
| Projects 8 槽星座 + `shapeClassFor` + 连接线；Share 仍 squarish | 完成 |
| 浮动卡最多 3 tags + Open / GitHub / NPM；featured = 数组第一项 | 完成 |
| `pnpm build` + fresh `BASE_URL=:3026 pnpm visual-diff` | 完成 |

### 阶段 G — Config / Projects / Write 第二轮

| 项 | 结果 |
|----|------|
| 配置 tabs 白字（portal 补 `--inner-*`） | 完成 |
| 绿色鸟 favicon；`avatarUrl` 空/有图驱动中心叶+侧栏 | 完成 |
| `showNutrientLines` + 花朵聚拢；`enableHomeArtCard` + artImages 轮播 | 完成 |
| 时间叶挪太阳右上方；`lab→flow` 直连 | 完成 |
| 去帽子配置 UI；默认删掘金 | 完成 |
| Projects：去常驻连线、聚拢、hover 外展生枝 | 完成 |
| Write：壳缩小首屏、Lila、去顶线、软方角 MetaRail、单层封面；字号不缩 | 完成 |
| `pnpm build` | 通过 |

### 阶段 H — Cluster / Hover / Write 修正

| 项 | 结果 |
|----|------|
| 「养分条」挪首页布局；默认 `showNutrientLines: false` | 完成 |
| 圣诞节全删（配置/分支/`snowfall`/`public/images/christmas`） | 完成 |
| 首页聚拢 `factor≈0.72`；Projects rest 间距放宽 | 完成 |
| Projects：外层只移位；drift 关不停帧；内层 `blob-shape-1`+scale；生枝保留 | 完成 |
| About GitHub → `github-ink.svg` 墨色实心无滤镜 | 完成 |
| Write：气泡 `bottomBandStart=0.92`；`WriteZenShell` 1200×860 等比 scale；页零滚动 | 完成 |
| `pnpm build` | 通过 |

### 阶段 I — 四项 polish

| 项 | 结果 |
|----|------|
| 养分条回网站设置 | 完成 |
| 聚拢 factor `0.88` + lab `z-index: 12` | 完成 |
| Projects hit/visual 兄弟层 + sticky hover | 完成 |
| Write 气泡 deps 修复 + clip + 壳 78% 白 | 完成 |
| `pnpm build` | 通过 |

### 阶段 J — 默认 meta + 结构清理

| 项 | 结果 |
|----|------|
| meta → Growth Log / Lila / 截图描述 | 完成 |
| 删旧卡牌栈、music-card、nav-card、`card.tsx`、死文件；`public/music/.gitkeep` 保留 | 完成 |
| 整套帽子（组件/字段/`public/images/hats`）删除 | 完成 |
| 配置去「首页布局」tab；停推 `card-styles`；gates/鸟常量合并 | 完成 |
| `pnpm build` | 通过 |


### 阶段 K — 音乐鸟 + 资源门禁 + 文档整理

| 项 | 结果 |
|----|------|
| site-content：musicTracks / enableMusic / enableBackgroundImage + 自动门禁 | 完成 |
| 配置：音乐区 + Art/背景/音乐 enable 同步；push 音频 | 完成 |
| SwallowPerch 点击播/停；layout 尊重背景开关 | 完成 |
| README/deploy/AGENTS 重写；reference gitignore；docs/assets；去 music-tracks.ts / CARD_SPACING | 完成 |

---

## 4. 已完成清单（按面）

### 4.1 首页 `/`

- 生态叶舞台、太阳点赞（`SunLike` + `useSiteLike('home')`）。
- 可拖水滴：视觉同源，**点击进 `/write`**（非点赞）— 与 About 水滴职责不同。
- 锄头 overlay：开配置。
- 邮箱叶：复制剪贴板。

### 4.2 导航壳

- `FixedSiteRail`：头像、username（默认 Lila）、五链、`GET IN TOUCH`。
- `PageWithRail`：桌面侧栏 + 移动抽屉；移动顶栏仍显示页名（Archives / Projects / Share）。

### 4.3 Archives `/blog`

- 中央时间轴 + `blob-shape-1`；右侧 `.is-right` 镜像 border-radius 与光晕。
- 无桌面 English hero。
- HOLD：日周月（年/分类）分段控件。

### 4.4 Projects / Share

- **Projects：** 花朵聚拢槽 + hover 外展生枝；内层 `blob-shape-1` morph/scale（外层只动 top/left）；无常驻连线。
- 浮动卡：最多 3 tags + Open / GitHub / NPM；CMS 编辑保留。
- **Share：** 仍 `blob-shape-1--squarish` 网格。
- 无桌面 English hero。

### 4.5 About `/about`

- Glass blob 内容区 + 墨色实心 GitHub（`github-ink.svg`）。
- `WaterDropLikeButton`（`useSiteLike('open-source')`），约 52px 点击区，不拖、不跳写。

### 4.6 Write `/write`、`/write/[slug]`

- `.write-zen-shell`：设计脚 1200×860；`WriteZenShell` 等比 `scale` 锁一屏；页 `overflow: hidden`。
- `/write` 气泡带下移（`bottomBandStart: 0.92`）。
- `>=1024` 编辑区 + MetaRail；更窄时 MetaRail 堆在编辑器下。
- 顶栏：Lila + Actions；封面/元信息/图片/标签 mint 云形；预览 `fixed inset-0`。

### 4.6b 配置弹窗（仅首页）

- Tabs：网站设置 / 色彩配置（「首页布局」已删；不再推送 `card-styles`）。
- 色彩：`--ink / --muted-ink / --mint / --mint-deep / --mint-soft / --sun / --drop` + 卡片玻璃透明度；`theme`/`backgroundColors` 兼容保留。
- 壳：`min(760px,92vw)`、`90dvh`、hold-segment + pebble。
- meta 默认：Growth Log / Lila；鸟头像常量 `DEFAULT_BIRD_AVATAR`。
- Art / 背景 / 音乐：有资源默认开、删光关；`enableHomeArtCard` / `enableBackgroundImage` / `enableMusic`；曲目在 `site-content.musicTracks`，燕子点击播停。

### 4.7 品牌

| 改 | 不改 |
|----|------|
| 侧栏名、username、`Lila.Zen`、preview 作者 fallback | `yysuni.com`、GitHub `YYsuni`、邮箱、博文外链 demo、Stitch 基线 HTML |

### 4.8 验证（最近一次 visual-diff，fresh build `:3026`）

| Screen | Mismatch % |
|--------|------------|
| blog-v4 | **4.63%** |
| detail | **7.26%** |
| about | **2.10%** |
| share | **6.10%** |
| projects | **3.82%** |
| write | **1.77%** |

注：全局 `ecosystemPalette` → legacy theme 映射会抬高非本轮页面的 tint drift；优先看 heatmap chrome。详见 [`METRICS.md`](../design-archive/stitch-10632787925745097851/diff/METRICS.md)、[`REPORT.md`](../design-archive/stitch-10632787925745097851/diff/REPORT.md)。

---

## 5. 当前欠缺

### 5.1 非欠缺（易误判）

- Archives **故意**不用 `--squarish`（计划 3A）。
- Write「zen-leaf」实现为 **CSS**（`.write-zen-shell`），不是名为 `zen-leaf` 的资源文件。

### 5.2 真实欠账

1. **人工目视未勾选**  
   375 / 768 / 1024 / 1440：Write MetaRail 堆叠、配置仅首页、Projects 无重叠/连线、编辑态；侧栏 `GET IN TOUCH` 换行。

2. **死 CSS（已确认 TSX 未引用）**  
   - `.projects-float__node--square`、`.inner-page-header`（及 h1/p）  
   - `inner-shell.css` 中仍残留 Type B / `BlogInFlowRail` / Legacy InnerShell 注释与选择器块（页面已用 `fixed-rail-page`）

3. **疑似孤儿组件**  
   - ~~`blog-sidebar` / `like-position` / 旧卡牌栈 / 帽子~~ → **已删**（2026-08-03 清理）。  
   - `PageWithRail` 的 `variant?: 'fixed' | 'blog'` 已 `@deprecated` / 忽略，属残留 API。

4. **文档漂移（已部分修正）**  
   - `REPORT.md` / `SIDEBARS.md` / `METRICS` blog 备注 / `AGENTS` 水滴描述：本报告任务已对齐。  
   - `docs/design.md`：曾写已删的 `SiteNavSidebar` → **已改为 FixedSiteRail**。  
   - `scripts/visual-diff.mjs`：`classifyDrift` 曾硬编码 BlogInFlowRail → **已改为 FixedSiteRail**（下次跑 diff 不再回写旧注）。  
   - **指标约定：** 每次 `pnpm visual-diff` 以自动生成的 `METRICS.md` 为准；`REPORT.md` 为 curated 摘要，需与 METRICS 同步（避免再出现「两表打架」）。

5. **内容漂移（预期）**  
   visual-diff 像素差大量来自 CMS 真文案 vs Stitch lorem，不应按 0% 像素目标追。

6. **运维（[`deploy.md`](./deploy.md)，未在本轮核验）**  
   Like API 默认仍指向 upstream Worker — 是否已自托管 → **不确定**。

---

## 6. 不确定项

| 项 | 说明 |
|----|------|
| 会话外改动 | 本报告主要依据 2026-08-03 本会话 + 仓库现状；更早/其它 chat 是否还有未归档工作 → **不完全确定** |
| Git / PR | 是否已 commit、是否推远程 → **本任务未核实** |
| mismatch「够不够」 | write 1.31%、blog 2.98% 是否达标取决于审美，**无客观完成线** |
| 首页水滴语义 | 实现为进写作；文档/命名仍像 like → **产品是否长期如此不确定** |
| Stitch 基线文案 | 基线 HTML 可能仍显示 Suni / Email；未要求同步更新基线 → **不确定是否要改** |
| 孤儿组件安全性 | 旧卡牌/帽子已删；剩死 CSS / deprecated API → 低风险 |
| `LikeButton` 默认 slug | 随旧卡牌一并删除 → **已关闭** |

---

## 7. 建议下一刀（附录，非阻塞）

1. 按目视清单过一遍桌面 + 窄屏。  
2. 删除死 CSS / Type B 残留块；收掉 `PageWithRail` deprecated `variant`。  
3. 必要时刷新 Stitch 基线品牌文案（Suni → Lila）；核验 like Worker 是否自托管。  
4. 仅当 heatmap 显示 chrome 问题时再抠 Write/Archives。

---

## 8. 相关链接

- 设计 tokens：[`docs/design.md`](./design.md)  
- 部署：[`docs/deploy.md`](./deploy.md)  
- 侧栏类型：[`SIDEBARS.md`](../design-archive/stitch-10632787925745097851/SIDEBARS.md)  
- 像素指标：[`METRICS.md`](../design-archive/stitch-10632787925745097851/diff/METRICS.md)  
- 对照笔记：[`REPORT.md`](../design-archive/stitch-10632787925745097851/diff/REPORT.md)  
- 仓库说明：[`AGENTS.md`](../AGENTS.md)
