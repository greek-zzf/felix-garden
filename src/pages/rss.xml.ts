import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';
import { cleanDescription, toAbsoluteUrl } from '../utils/seo';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async () => {
  const [wechat, blog, cards] = await Promise.all([
    getCollection('wechat'),
    getCollection('blog'),
    getCollection('cards'),
  ]);

  const items = [
    ...wechat.map((p) => ({
      title: p.data.title,
      link: toAbsoluteUrl(`/wechat/${p.id}/`),
      date: p.data.date,
      description: cleanDescription(p.data.description, p.data.title),
      category: '微信文章',
      tags: p.data.tags,
    })),
    ...blog.map((p) => ({
      title: p.data.title,
      link: toAbsoluteUrl(`/blog/${p.id}/`),
      date: p.data.date,
      description: cleanDescription(p.data.description, p.data.title),
      category: p.data.category || '文章',
      tags: p.data.tags,
    })),
    ...cards.map((p) => ({
      title: p.data.title,
      link: toAbsoluteUrl(`/cards/${p.id}/`),
      date: p.data.date,
      description: cleanDescription(p.data.description, p.data.title),
      category: '贴图',
      tags: p.data.tags,
    })),
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 40);

  const lastBuildDate = (items[0]?.date ?? new Date()).toUTCString();

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE.siteName)}</title>
    <link>${SITE.url}/</link>
    <description>${escapeXml(SITE.defaultDescription)}</description>
    <language>${SITE.lang}</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml" />
${items
  .map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid isPermaLink="true">${escapeXml(item.link)}</guid>
      <pubDate>${item.date.toUTCString()}</pubDate>
      <description>${escapeXml(item.description)}</description>
      <category>${escapeXml(item.category)}</category>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>
`;

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
};
