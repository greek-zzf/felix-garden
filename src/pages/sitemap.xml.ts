import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { toAbsoluteUrl } from '../utils/seo';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export const GET: APIRoute = async () => {
  const [wechat, blog, cards, shenzhen] = await Promise.all([
    getCollection('wechat'),
    getCollection('blog'),
    getCollection('cards'),
    getCollection('shenzhen'),
  ]);

  const latestDate = (items: { data: { date: Date; updated?: Date } }[]) => {
    const timestamps = items.map((item) => (item.data.updated ?? item.data.date).getTime());
    return timestamps.length > 0 ? new Date(Math.max(...timestamps)) : new Date();
  };

  const allLatest = latestDate([...wechat, ...blog, ...cards, ...shenzhen]);

  const urls: { loc: string; lastmod: string; changefreq: string; priority: string }[] = [
    { loc: toAbsoluteUrl('/'), lastmod: formatDate(allLatest), changefreq: 'weekly', priority: '1.0' },
    { loc: toAbsoluteUrl('/works/'), lastmod: formatDate(allLatest), changefreq: 'monthly', priority: '0.9' },
    { loc: toAbsoluteUrl('/wechat/'), lastmod: formatDate(latestDate(wechat)), changefreq: 'weekly', priority: '0.9' },
    { loc: toAbsoluteUrl('/blog/'), lastmod: formatDate(latestDate(blog)), changefreq: 'monthly', priority: '0.8' },
    { loc: toAbsoluteUrl('/cards/'), lastmod: formatDate(latestDate(cards.length > 0 ? cards : [...wechat, ...blog])), changefreq: 'weekly', priority: '0.8' },
    { loc: toAbsoluteUrl('/shenzhen/'), lastmod: formatDate(latestDate(shenzhen)), changefreq: 'monthly', priority: '0.8' },
    { loc: toAbsoluteUrl('/about/'), lastmod: formatDate(allLatest), changefreq: 'monthly', priority: '0.8' },
  ];

  for (const post of wechat) {
    urls.push({
      loc: toAbsoluteUrl(`/wechat/${post.id}/`),
      lastmod: formatDate(post.data.updated ?? post.data.date),
      changefreq: 'monthly',
      priority: '0.8',
    });
  }

  for (const post of blog) {
    urls.push({
      loc: toAbsoluteUrl(`/blog/${post.id}/`),
      lastmod: formatDate(post.data.updated ?? post.data.date),
      changefreq: 'yearly',
      priority: '0.7',
    });
  }

  for (const card of cards) {
    urls.push({
      loc: toAbsoluteUrl(`/cards/${card.id}/`),
      lastmod: formatDate(card.data.updated ?? card.data.date),
      changefreq: 'monthly',
      priority: '0.7',
    });
  }

  for (const doc of shenzhen) {
    urls.push({
      loc: toAbsoluteUrl(`/shenzhen/${doc.id}/`),
      lastmod: formatDate(doc.data.updated ?? doc.data.date),
      changefreq: 'monthly',
      priority: '0.7',
    });
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
