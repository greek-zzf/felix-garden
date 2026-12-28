# felix-garden

![手绘示意图：左侧一叠本地笔记经过白名单漏斗筛选，被排除的笔记落在下方，通过的笔记生成右侧网页并打勾](docs/images/readme/01-cover.png)

基于 Astro 的极简个人博客底座，从本地 Obsidian Vault 按白名单同步内容并部署到 Vercel。

## 日常更新与部署

```bash
# 1. 从 Obsidian 同步白名单文件夹和本地图片
pnpm sync

# 2. 本地预览
pnpm dev

# 3. 本地验证生产构建
pnpm build
```

> 同步产物 `src/content/` 和 `public/media/` 均由 Git 跟踪（Vercel 构建时无法访问本地 Obsidian Vault）。每次 `pnpm sync` 都会**清空并重建**这两个目录，请勿直接手改其中的文章，所有文章修改都在 Obsidian 源目录完成，然后重新运行 `pnpm sync` 并提交推送到 `main`。

![日常更新与部署流程图：写作（Obsidian 编辑）、同步（pnpm sync）、检查（pnpm dev 与 pnpm build，按需）、上线（推送到 main 并由 Vercel 自动构建）](docs/images/readme/02-workflow.png)

## 内容源头与同步配置

内容同步配置集中在 [`publish.config.json`](publish.config.json)，执行逻辑见 [`scripts/sync.mjs`](scripts/sync.mjs)。

![内容同步架构图：Obsidian 库经过 sync.mjs 清洗转换为 Astro 产物并提交到 Git，再由 Vercel 构建上线；publish.config 决定白名单的 3 个目录](docs/images/readme/03-architecture.png)

### 源目录与栏目映射

| 配置项 | 当前值 | 说明 |
| --- | --- | --- |
| `vaultDir` | `/Users/felix/Documents/obsidian/digital-garden` | 本地 Obsidian Vault 根目录；运行时可用环境变量 `VAULT_DIR=/path/to/vault pnpm sync` 临时覆盖 |
| `assetSearchDirs` | `["images", "附件", "Extras"]` | 本地图片/附件兜底搜索目录 |
| `collections` | 见下表 | 白名单栏目与站内路由映射 |

当前 `collections`：

| `id` | Obsidian 源目录 (`source`) | 输出目录 | 站内路由 (`routeBase`) |
| --- | --- | --- | --- |
| `wechat` | `🫧  Wechat`（注意 emoji 后有两个空格） | `src/content/wechat/` | `/wechat/` |
| `blog` | `📒 Blog` | `src/content/blog/` | `/blog/` |
| `shenzhen` | `🌆 Shenzhen` | `src/content/shenzhen/` | `/shenzhen/` |

> 若要新增或重命名 collection，除修改 `publish.config.json` 外，还需同步更新 [`src/content.config.ts`](src/content.config.ts) 并添加/调整 `src/pages/<id>/` 路由。

### 同步时的自动处理

- **Frontmatter 规范化**：
  - `title`：缺省取文件名。
  - `date`：按 `date` → `date created` → `created` → `updated` 顺序解析，都没有时取文件修改时间。
  - `updated`：读取 `updated` / `date modified` / `modified`（与 `date` 相同时不写入）。
  - `tags`：读取 `tags` / `tag`（支持数组或中英文逗号分隔字符串）。
  - `description`：缺省自动提取首段纯文本（最多 160 字）。
  - `category`、`cover`（兼容 `index_img`）：若为本地相对路径会自动复制到 `public/media/`。
- **本地图片与附件**：支持 `![[...]]` 和相对路径 Markdown 图片，查找顺序为「当前 `.md` 所在目录 → Vault 根目录 → `assetSearchDirs` 相对路径或文件名」；找到后复制到 `public/media/` 并替换为 `/media/...`，未找到时保留 `<!-- missing image: ... -->` 并在终端输出警告。
- **Obsidian 双链**：`[[...]]` 指向已发布文章时自动转为站内链接；指向未公开笔记时自动降级为纯文本，不暴露私密路径也不产生死链。代码块与行内代码内的语法不会被转换。

## 发布控制（哪些可发布 / 哪些不可发布）

![发布边界对比图：会发布（3 个白名单目录、未标草稿的 .md、引用的本地图片、公开双链转站内链接）与不会发布（白名单外目录、draft 或 publish: false、隐藏文件与非 .md、私密双链降级为纯文本）](docs/images/readme/04-publish-rules.png)

- **目录级白名单（主开关）**：只有在 `publish.config.json` 的 `collections[].source` 中列出的目录才会被同步，Vault 中其余所有目录均不会发布。
- **单篇排除（黑名单）**：白名单目录内的 `.md` 文章**默认发布**。单篇不想公开时，在文章 frontmatter 中添加以下任一字段，重新运行 `pnpm sync` 即会自动跳过并移除已同步的副本：
  ```yaml
  draft: true
  # 或
  publish: false
  ```
- **自动忽略项**：以 `.` 开头的隐藏文件/目录、以及非 `.md` 文件不会被同步。
- **引用隔离**：已发布文章内指向未公开笔记的双链会被降级为纯文本。

## 个人信息与站点配置位置

| 要修改的内容 | 文件位置 | 说明 |
| --- | --- | --- |
| 姓名、头衔、简介、地点、社交账号、默认 OG 图 | [`src/data/site.ts`](src/data/site.ts) | 同步影响首页、关于页、JSON-LD（`sameAs`）、`/llms.txt`、`/llms-full.txt` |
| 公众号二维码图片 | [`public/images/salon/wechat-qr.png`](public/images/salon/wechat-qr.png) | 由 `src/data/site.ts` 中的 `qrImage` 字段引用 |
| 作品列表（首页与 `/works/`） | [`src/data/works.ts`](src/data/works.ts) | 维护名称、域名、链接、分类和简介 |
| 首页固定文案 | [`src/pages/index.astro`](src/pages/index.astro) | Hero 介绍、各章节标题与「关于 Felix」摘要 |
| 关于页长文正文 | [`src/pages/about.astro`](src/pages/about.astro) | 个人经历、花园工艺说明 |
| 站点固定插图与照片 | [`public/images/salon/`](public/images/salon/) | `desk-study.jpg`、`shenzhen-coffee.jpg`、`felix-illustration.jpg` 等 |
| 导航、页脚、SEO Meta 与弹窗交互 | [`src/layouts/BaseLayout.astro`](src/layouts/BaseLayout.astro) | 全站共用布局与公众号二维码弹窗脚本 |
| 样式（含二维码弹窗样式） | [`src/styles/base.css`](src/styles/base.css) | 颜色变量、排版与响应式规则 |
| 站点域名与 URL 规范 | [`astro.config.mjs`](astro.config.mjs) | `site`、`trailingSlash` 配置 |
| `llms.txt` 固定简介文案 | [`src/pages/llms.txt.ts`](src/pages/llms.txt.ts)、[`src/pages/llms-full.txt.ts`](src/pages/llms-full.txt.ts) | 自动读取 `SITE`、`WORKS` 与各 collection，顶部中文简介为手写 |

## 部署

站点通过 Vercel 部署：推送到 `main` 后在 Vercel 上自动构建更新。
