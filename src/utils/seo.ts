import { SITE } from '../data/site';
import type { WorkItem } from '../data/works';

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return new URL(normalized, SITE.url).toString();
}

/**
 * 规范化文章 frontmatter 中的 cover 路径：
 * - 完整 URL 直接返回
 * - 已是 /media/... 或 /images/... 转为绝对 URL
 * - 相对路径（如 images/my-skills-20260803/01-cover.png）映射到 /media/...
 */
export function resolveOgImage(cover?: string): string {
  if (!cover || !cover.trim()) {
    return toAbsoluteUrl(SITE.defaultOgImage);
  }
  const trimmed = cover.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return toAbsoluteUrl(trimmed);
  }
  const cleaned = trimmed.replace(/^\.\//, '');
  const mediaPath = `/media/${cleaned.split('/').map(encodeURIComponent).join('/')}`;
  return toAbsoluteUrl(mediaPath);
}

export function cleanDescription(text: string | undefined, fallback = SITE.defaultDescription): string {
  const value = (text || '').replace(/\s+/g, ' ').trim();
  if (!value) return fallback;
  return value.length > 160 ? `${value.slice(0, 157)}...` : value;
}

export function buildPersonSchema() {
  return {
    '@type': 'Person',
    '@id': `${SITE.url}/#person`,
    name: SITE.author.name,
    alternateName: SITE.author.alternateName,
    url: SITE.url,
    description: SITE.author.description,
    jobTitle: SITE.author.jobTitle,
    image: `${SITE.url}/images/salon/felix-illustration.jpg`,
    homeLocation: {
      '@type': 'Place',
      name: SITE.author.location,
    },
    knowsAbout: [...SITE.author.knowsAbout],
    ...(SITE.author.sameAs.length > 0 ? { sameAs: [...SITE.author.sameAs] } : {}),
  };
}

export function buildWebSiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE.url}/#website`,
    url: SITE.url,
    name: SITE.siteName,
    alternateName: 'felix.garden',
    description: SITE.defaultDescription,
    inLanguage: SITE.lang,
    author: { '@id': `${SITE.url}/#person` },
    publisher: { '@id': `${SITE.url}/#person` },
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.url),
    })),
  };
}

export interface ArticleSchemaInput {
  type?: 'BlogPosting' | 'Article';
  title: string;
  description: string;
  url: string;
  datePublished: Date;
  dateModified?: Date;
  image?: string;
  tags?: string[];
  section?: string;
  inLanguage?: string;
}

export function buildArticleSchema(input: ArticleSchemaInput) {
  const canonicalUrl = toAbsoluteUrl(input.url);
  const published = input.datePublished.toISOString();
  const modified = (input.dateModified ?? input.datePublished).toISOString();

  return {
    '@type': input.type ?? 'BlogPosting',
    '@id': `${canonicalUrl}#article`,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    headline: input.title,
    description: cleanDescription(input.description),
    image: resolveOgImage(input.image),
    datePublished: published,
    dateModified: modified,
    inLanguage: input.inLanguage ?? SITE.lang,
    author: { '@id': `${SITE.url}/#person` },
    publisher: { '@id': `${SITE.url}/#person` },
    isPartOf: { '@id': `${SITE.url}/#website` },
    ...(input.section ? { articleSection: input.section } : {}),
    ...(input.tags && input.tags.length > 0 ? { keywords: input.tags.join(', ') } : {}),
  };
}

export function buildWorksItemListSchema(works: WorkItem[]) {
  return {
    '@type': 'ItemList',
    name: 'Felix 独立开发作品目录',
    description: 'Felix 独立设计并发布的在线网站、工具与 iOS 应用作品。',
    numberOfItems: works.length,
    itemListElement: works.map((work, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'SoftwareApplication',
        name: work.name,
        url: work.url,
        applicationCategory: work.category,
        description: work.note,
        operatingSystem: work.category === 'IOS APP' ? 'iOS' : 'Web',
        author: { '@id': `${SITE.url}/#person` },
      },
    })),
  };
}

export function buildGraph(nodes: Record<string, unknown>[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': [buildWebSiteSchema(), buildPersonSchema(), ...nodes],
  };
}
