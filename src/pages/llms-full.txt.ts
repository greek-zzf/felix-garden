import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';
import { WORKS } from '../data/works';
import { cleanDescription, toAbsoluteUrl } from '../utils/seo';

function stripMarkdownNoise(body: string, maxChars = 2500): string {
  const cleaned = body
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (cleaned.length <= maxChars) return cleaned;
  return `${cleaned.slice(0, maxChars).trim()}\n\n[... 完整正文请访问原文链接]`;
}

export const GET: APIRoute = async () => {
  const [wechat, blog, cards, shenzhen] = await Promise.all([
    getCollection('wechat'),
    getCollection('blog'),
    getCollection('cards'),
    getCollection('shenzhen'),
  ]);

  const sortByDateDesc = <T extends { data: { date: Date } }>(a: T, b: T) =>
    b.data.date.getTime() - a.data.date.getTime();

  const sortedWechat = [...wechat].sort(sortByDateDesc);
  const sortedBlog = [...blog].sort(sortByDateDesc);
  const sortedCards = [...cards].sort(sortByDateDesc);
  const sortedShenzhen = [...shenzhen].sort((a, b) => a.id.localeCompare(b.id));

  const lines: string[] = [
    `# ${SITE.name} — Full Site Context (${SITE.url})`,
    '',
    `> ${SITE.defaultDescription}`,
    '',
    '## Author Profile',
    '',
    `- Name: ${SITE.author.name} (${SITE.author.alternateName})`,
    `- Role: ${SITE.author.jobTitle}`,
    `- Location: ${SITE.author.location}`,
    `- About URL: ${SITE.author.url}`,
    `- Expertise: ${SITE.author.knowsAbout.join('、')}`,
    `- Profiles: ${SITE.author.socials.map((s) => ('url' in s ? `${s.label} (${s.url})` : `${s.label} (${s.handle})`)).join(' | ')}`,
    `- Summary: ${SITE.author.description}`,
    '',
    '## Live Products',
    '',
    ...WORKS.map(
      (w, idx) =>
        `### ${idx + 1}. ${w.name}\n- URL: ${w.url}\n- Category: ${w.category}\n- Description: ${w.note}\n`
    ),
    '## Featured Recent Essays (Full Text Excerpts)',
    '',
  ];

  for (const post of sortedWechat.slice(0, 15)) {
    const url = toAbsoluteUrl(`/wechat/${post.id}/`);
    const date = post.data.date.toISOString().slice(0, 10);
    lines.push(`### ${post.data.title}`);
    lines.push(`- URL: ${url}`);
    lines.push(`- Published: ${date}`);
    if (post.data.tags.length > 0) {
      lines.push(`- Tags: ${post.data.tags.join(', ')}`);
    }
    lines.push('');
    lines.push(stripMarkdownNoise(post.body || ''));
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  lines.push('## Complete Essay & Note Directory');
  lines.push('');
  lines.push('### WeChat Essays');
  for (const p of sortedWechat) {
    const date = p.data.date.toISOString().slice(0, 10);
    lines.push(`- ${date} | [${p.data.title}](${toAbsoluteUrl(`/wechat/${p.id}/`)}) — ${cleanDescription(p.data.description, '')}`);
  }

  lines.push('');
  lines.push('### Blog Notes');
  for (const p of sortedBlog) {
    const date = p.data.date.toISOString().slice(0, 10);
    lines.push(`- ${date} | [${p.data.title}](${toAbsoluteUrl(`/blog/${p.id}/`)}) — ${cleanDescription(p.data.description, '')}`);
  }

  if (sortedCards.length > 0) {
    lines.push('');
    lines.push('### Visual Notes (Social Cards)');
    for (const c of sortedCards) {
      const date = c.data.date.toISOString().slice(0, 10);
      lines.push(`- ${date} | [${c.data.title}](${toAbsoluteUrl(`/cards/${c.id}/`)}) — ${cleanDescription(c.data.description, '')}`);
    }
  }

  lines.push('');
  lines.push('### Shenzhen City Guide');
  for (const d of sortedShenzhen) {
    lines.push(`- [${d.data.title}](${toAbsoluteUrl(`/shenzhen/${d.id}/`)}) — ${cleanDescription(d.data.description, '')}`);
  }
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
