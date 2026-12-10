# felix-garden

基于 Astro 的极简个人博客底座，从本地 Obsidian Vault 按白名单同步内容并部署到 Vercel。

## 日常使用

```bash
# 1. 从 Obsidian 同步白名单文件夹和本地图片
pnpm sync

# 2. 本地预览
pnpm dev

# 3. 本地验证生产构建
pnpm build
```

## 内容控制规则

- 白名单配置在 `publish.config.json`：
  - `🫧  Wechat` → `/wechat/`
  - `📒 Blog` → `/blog/`
  - `🌆 Shenzhen` → `/shenzhen/`
- 白名单目录内的文章**默认发布**；单篇不想公开时，在文章 frontmatter 中添加 `draft: true`（或 `publish: false`），重新运行 `pnpm sync` 即会自动移除。
- Obsidian 双链 `[[...]]` 会自动转换：指向已发布文章的转为站内链接，指向未公开笔记的降级为纯文本。

## 部署

站点通过 Vercel 部署：推送到 `main` 后在 Vercel 上更新即可。
