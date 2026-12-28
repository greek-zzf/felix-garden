import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'publish.config.json');
const CONTENT_DIR = path.join(ROOT, 'src', 'content');
const MEDIA_DIR = path.join(ROOT, 'public', 'media');

const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
const vaultDir = process.env.VAULT_DIR || config.vaultDir;

if (!fs.existsSync(vaultDir)) {
  console.error(`[sync] 找不到 Obsidian 源目录: ${vaultDir}`);
  console.error(`[sync] 请检查 publish.config.json 或设置环境变量 VAULT_DIR`);
  process.exit(1);
}

function walkFiles(dir, baseDir = dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, baseDir));
    } else if (entry.isFile()) {
      results.push({
        fullPath,
        relPath: path.relative(baseDir, fullPath).split(path.sep).join('/'),
        name: entry.name,
      });
    }
  }
  return results;
}

function slugifySegment(seg) {
  return seg
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[?#%:"<>|*\\]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function toSlug(relPath) {
  const withoutExt = relPath.replace(/\.md$/i, '');
  return withoutExt
    .split('/')
    .map(slugifySegment)
    .filter(Boolean)
    .join('/');
}

function parseOptionalDate(raw) {
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return raw.toISOString().slice(0, 10);
  }
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = new Date(raw.trim().replace(' ', 'T'));
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  }
  return null;
}

function normalizeDate(data, filePath) {
  const raw = data.date ?? data['date created'] ?? data.created ?? data.updated;
  const parsed = parseOptionalDate(raw);
  if (parsed) return parsed;
  const stat = fs.statSync(filePath);
  return stat.mtime.toISOString().slice(0, 10);
}

function normalizeTags(data) {
  const raw = data.tags ?? data.tag ?? [];
  const list = Array.isArray(raw) ? raw : typeof raw === 'string' ? raw.split(/[,，]/) : [];
  return [...new Set(list.map((t) => String(t).trim()).filter(Boolean))];
}

function extractDescription(content, existing) {
  if (typeof existing === 'string' && existing.trim()) {
    return existing.trim();
  }
  const lines = content
    .replace(/```[\s\S]*?```/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('!') && !l.startsWith('>') && !l.startsWith('---'));
  const first = (lines[0] || '')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .trim();
  return first.slice(0, 160);
}

// 1. 建立本地资源索引
const assetByRel = new Map();
const assetByName = new Map();

for (const dirName of config.assetSearchDirs || []) {
  const dirPath = path.join(vaultDir, dirName);
  for (const file of walkFiles(dirPath, vaultDir)) {
    const keyRel = file.relPath.toLowerCase();
    assetByRel.set(keyRel, file);
    const keyName = file.name.toLowerCase();
    if (!assetByName.has(keyName)) {
      assetByName.set(keyName, file);
    }
  }
}

function resolveAsset(target, sourceFileDir) {
  const cleaned = decodeURIComponent(target.trim().replace(/^\.\//, ''));
  // 优先相对当前 md 所在目录查找
  const localCandidate = path.resolve(sourceFileDir, cleaned);
  if (fs.existsSync(localCandidate) && fs.statSync(localCandidate).isFile()) {
    return {
      fullPath: localCandidate,
      relPath: path.relative(vaultDir, localCandidate).split(path.sep).join('/'),
    };
  }
  // 其次相对 vault 根目录查找
  const vaultCandidate = path.resolve(vaultDir, cleaned);
  if (fs.existsSync(vaultCandidate) && fs.statSync(vaultCandidate).isFile()) {
    return {
      fullPath: vaultCandidate,
      relPath: path.relative(vaultDir, vaultCandidate).split(path.sep).join('/'),
    };
  }
  // 再次从索引按相对路径或文件名查找
  const byRel = assetByRel.get(cleaned.toLowerCase());
  if (byRel) return byRel;

  const baseName = path.basename(cleaned).toLowerCase();
  const byName = assetByName.get(baseName);
  if (byName) return byName;

  return null;
}

// 2. 第一遍扫描：收集所有要发布的文章并建立双链索引
const entries = [];
const linkIndex = new Map();
const stats = {
  collections: {},
  copiedAssets: new Set(),
  missingAssets: [],
};

for (const col of config.collections) {
  const sourceDir = path.join(vaultDir, col.source);
  stats.collections[col.id] = { synced: 0, skippedDraft: 0 };
  if (!fs.existsSync(sourceDir)) {
    console.warn(`[sync] 警告: 白名单目录不存在，已跳过: ${sourceDir}`);
    continue;
  }

  for (const file of walkFiles(sourceDir, sourceDir)) {
    if (!file.name.endsWith('.md')) continue;
    const raw = fs.readFileSync(file.fullPath, 'utf-8');
    const parsed = matter(raw);
    const data = parsed.data || {};

    // 默认发布；draft: true 或 publish: false 时跳过
    if (data.draft === true || data.publish === false) {
      stats.collections[col.id].skippedDraft += 1;
      continue;
    }

    const slug = toSlug(file.relPath);
    const url = `${col.routeBase.replace(/\/$/, '')}/${slug}/`;
    const stem = path.basename(file.relPath, '.md');
    const relNoExt = file.relPath.replace(/\.md$/i, '');

    const entry = {
      collection: col,
      file,
      slug,
      url,
      stem,
      data,
      content: parsed.content,
    };
    entries.push(entry);

    // 建立 wikilink 索引（支持 [[文件名]]、[[子目录/文件名]]、[[collection/文件名]]）
    const keys = [
      stem.toLowerCase(),
      relNoExt.toLowerCase(),
      `${col.id}/${relNoExt}`.toLowerCase(),
      `${col.source}/${relNoExt}`.toLowerCase(),
    ];
    for (const k of keys) {
      if (!linkIndex.has(k)) {
        linkIndex.set(k, url);
      }
    }
  }
}

function copyAsset(asset) {
  const destRel = asset.relPath
    .split('/')
    .map((s) => s.replace(/\s+/g, '-'))
    .join('/');
  const destPath = path.join(MEDIA_DIR, destRel);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  if (!stats.copiedAssets.has(destRel)) {
    fs.copyFileSync(asset.fullPath, destPath);
    stats.copiedAssets.add(destRel);
  }
  return `/media/${destRel.split('/').map(encodeURIComponent).join('/')}`;
}

function transformLine(line, sourceFileDir, sourceRel) {
  // 跳过行内代码 `...`，只转换普通文本段落
  const parts = line.split(/(`[^`]*`)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part;

      // 1) Obsidian 图片/附件嵌入 ![[target|alt]]
      let out = part.replace(/!\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_match, target, alt) => {
        const asset = resolveAsset(target, sourceFileDir);
        if (!asset) {
          stats.missingAssets.push({ file: sourceRel, target });
          return `<!-- missing image: ${target} -->`;
        }
        const mediaUrl = copyAsset(asset);
        const altText = (alt || path.basename(target, path.extname(target))).trim();
        return `![${altText}](${mediaUrl})`;
      });

      // 2) 标准 Markdown 相对路径图片 ![alt](path)
      out = out.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (match, alt, target) => {
        const trimmed = target.trim().replace(/^<|>$/g, '');
        if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('/') || trimmed.startsWith('data:')) {
          return match;
        }
        const asset = resolveAsset(trimmed, sourceFileDir);
        if (!asset) {
          stats.missingAssets.push({ file: sourceRel, target: trimmed });
          return `<!-- missing image: ${trimmed} -->`;
        }
        const mediaUrl = copyAsset(asset);
        return `![${alt}](${mediaUrl})`;
      });

      // 3) Obsidian 双链 [[target|alias]] 或 [[target#heading|alias]]
      out = out.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_match, rawTarget, alias) => {
        const [targetPage, heading] = rawTarget.split('#');
        const cleanedTarget = targetPage.trim().replace(/\.md$/i, '');
        const label = (alias || path.basename(cleanedTarget)).trim();

        const targetUrl =
          linkIndex.get(cleanedTarget.toLowerCase()) ||
          linkIndex.get(path.basename(cleanedTarget).toLowerCase());

        if (targetUrl) {
          const encodedUrl = encodeURI(targetUrl);
          const hash = heading ? `#${encodeURIComponent(heading.trim())}` : '';
          return `[${label}](${encodedUrl}${hash})`;
        }
        // 指向未公开笔记时，降级为纯文本，不暴露私密路径也不出死链
        return label;
      });

      return out;
    })
    .join('');
}

function transformMarkdown(content, sourceFileDir, sourceRel) {
  const lines = content.split('\n');
  let inFence = false;
  let fenceMarker = '';

  return lines
    .map((line) => {
      const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
      if (fenceMatch) {
        if (!inFence) {
          inFence = true;
          fenceMarker = fenceMatch[1][0];
        } else if (fenceMatch[1][0] === fenceMarker) {
          inFence = false;
          fenceMarker = '';
        }
        return line;
      }
      if (inFence) return line;
      return transformLine(line, sourceFileDir, sourceRel);
    })
    .join('\n');
}

// 3. 清空目标目录并写入规范化后的文章
fs.rmSync(MEDIA_DIR, { recursive: true, force: true });
fs.mkdirSync(MEDIA_DIR, { recursive: true });

for (const col of config.collections) {
  const destColDir = path.join(CONTENT_DIR, col.id);
  fs.rmSync(destColDir, { recursive: true, force: true });
  fs.mkdirSync(destColDir, { recursive: true });
}

for (const entry of entries) {
  const { collection, file, slug, stem, data, content } = entry;
  const sourceFileDir = path.dirname(file.fullPath);
  const transformedBody = transformMarkdown(content, sourceFileDir, `${collection.id}/${file.relPath}`);

  const frontmatter = {
    title: typeof data.title === 'string' && data.title.trim() ? data.title.trim() : stem,
    date: normalizeDate(data, file.fullPath),
    tags: normalizeTags(data),
    description: extractDescription(transformedBody, data.description),
  };

  const updatedDate = parseOptionalDate(data.updated ?? data['date modified'] ?? data.modified);
  if (updatedDate && updatedDate !== frontmatter.date) {
    frontmatter.updated = updatedDate;
  }

  if (typeof data.category === 'string' && data.category.trim()) {
    frontmatter.category = data.category.trim();
  }

  const rawChannels = data.channels ?? data.channel;
  const channelList = Array.isArray(rawChannels)
    ? rawChannels
    : typeof rawChannels === 'string'
      ? rawChannels.split(/[,，、·]/)
      : [];
  const channels = [...new Set(channelList.map((c) => String(c).trim()).filter(Boolean))];
  if (channels.length > 0) {
    frontmatter.channels = channels;
  }

  if (typeof data.quote === 'string' && data.quote.trim()) {
    frontmatter.quote = data.quote.trim();
  }

  if (typeof data.related === 'string' && data.related.trim()) {
    const rawRelated = data.related.trim();
    const wikiMatch = rawRelated.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/);
    if (wikiMatch) {
      const cleanedTarget = wikiMatch[1].split('#')[0].trim().replace(/\.md$/i, '');
      const label = (wikiMatch[2] || path.basename(cleanedTarget)).trim();
      const targetUrl =
        linkIndex.get(cleanedTarget.toLowerCase()) ||
        linkIndex.get(path.basename(cleanedTarget).toLowerCase());
      if (targetUrl) {
        frontmatter.related = { title: label, url: encodeURI(targetUrl) };
      }
    } else if (/^(https?:\/\/|\/)/i.test(rawRelated)) {
      frontmatter.related = {
        title: typeof data.relatedTitle === 'string' && data.relatedTitle.trim() ? data.relatedTitle.trim() : rawRelated,
        url: rawRelated,
      };
    }
  }

  const cover = data.cover || data.index_img;
  if (typeof cover === 'string' && cover.trim()) {
    const trimmedCover = cover.trim();
    if (/^(https?:)?\/\//i.test(trimmedCover) || trimmedCover.startsWith('/')) {
      frontmatter.cover = trimmedCover;
    } else {
      const asset = resolveAsset(trimmedCover, sourceFileDir);
      frontmatter.cover = asset ? copyAsset(asset) : trimmedCover;
    }
  }

  const output = matter.stringify(transformedBody.trimStart(), frontmatter);
  const destFile = path.join(CONTENT_DIR, collection.id, `${slug}.md`);
  fs.mkdirSync(path.dirname(destFile), { recursive: true });
  fs.writeFileSync(destFile, output, 'utf-8');
  stats.collections[collection.id].synced += 1;
}

// 4. 打印同步摘要
console.log('[sync] 同步完成：');
for (const col of config.collections) {
  const s = stats.collections[col.id];
  console.log(`  - ${col.id} (${col.source}): 同步 ${s.synced} 篇，跳过草稿 ${s.skippedDraft} 篇`);
}
console.log(`  - 复制本地图片/附件: ${stats.copiedAssets.size} 个`);
if (stats.missingAssets.length > 0) {
  console.warn(`[sync] 有 ${stats.missingAssets.length} 个本地资源未找到：`);
  for (const m of stats.missingAssets.slice(0, 10)) {
    console.warn(`    ${m.file} -> ${m.target}`);
  }
}
