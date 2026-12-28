import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../data/site';
import { WORKS } from '../data/works';
import { cleanDescription, toAbsoluteUrl } from '../utils/seo';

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
  const topShenzhen = shenzhen
    .filter((d) => !d.id.includes('/'))
    .sort((a, b) => a.id.localeCompare(b.id));

  const lines: string[] = [
    `# ${SITE.name} (${SITE.url})`,
    '',
    `> ${SITE.defaultDescription}`,
    '',
    'Felix 是一名前五年 Java 后端工程师，现居中国深圳，自 2025 年 12 月起全职从事独立开发（Indie Hacking）、AI Agent 工作流实践与公开写作。本站基于 Obsidian 数字花园与 Astro 构建，收录他的线上产品、公众号实操复盘、后端技术笔记与深圳城市生活指南。',
    '',
    '## Core Pages',
    '',
    `- [首页](${SITE.url}/): 个人简介、代表作品与近期写作总览`,
    `- [造物与作品](${SITE.url}/works/): Felix 独立设计并维护的 ${WORKS.length} 个线上产品与 iOS 应用`,
    `- [微信文章](${SITE.url}/wechat/): 独立开发出海、AI 工具与 Agent 工作流的真实复盘（共 ${sortedWechat.length} 篇）`,
    `- [文章档案](${SITE.url}/blog/): Java 后端架构、分布式系统与个人觉察笔记（共 ${sortedBlog.length} 篇）`,
    `- [贴图](${SITE.url}/cards/): 小红书、公众号贴图与 X 图文卡片合集（共 ${sortedCards.length} 组）`,
    `- [深圳生活指南](${SITE.url}/shenzhen/): 深圳手冲咖啡馆、社区餐馆与城市散步记录（共 ${shenzhen.length} 篇）`,
    `- [关于 Felix](${SITE.url}/about/): 个人经历、数字花园构建工艺与写作理念`,
    `- [RSS Feed](${SITE.url}/rss.xml): 最新文章订阅源`,
    `- [Full Context (llms-full.txt)](${SITE.url}/llms-full.txt): 全站结构化知识摘要与代表文章正文`,
    '',
    '## Author Profiles',
    '',
    ...SITE.author.socials.map((s) =>
      'url' in s ? `- [${s.label} (${s.handle})](${s.url})` : `- ${s.label}: ${s.handle}`
    ),
    '',
    '## Products & Tools by Felix',
    '',
    ...WORKS.map((w) => `- [${w.name}](${w.url}) (${w.category}): ${w.note}`),
    '',
    '## WeChat Essays (AI Workflows & Indie Hacking)',
    '',
    ...sortedWechat.map((p) => {
      const date = p.data.date.toISOString().slice(0, 10);
      const desc = cleanDescription(p.data.description, '');
      return `- [${p.data.title}](${toAbsoluteUrl(`/wechat/${p.id}/`)}) (${date})${desc ? `: ${desc}` : ''}`;
    }),
    '',
    '## Selected Blog Notes',
    '',
    ...sortedBlog.slice(0, 25).map((p) => {
      const date = p.data.date.toISOString().slice(0, 10);
      const desc = cleanDescription(p.data.description, '');
      return `- [${p.data.title}](${toAbsoluteUrl(`/blog/${p.id}/`)}) (${date})${desc ? `: ${desc}` : ''}`;
    }),
    '',
    '## Shenzhen City Guide',
    '',
    ...topShenzhen.map((d) => `- [${d.data.title}](${toAbsoluteUrl(`/shenzhen/${d.id}/`)})`),
    '',
  ];

  if (sortedCards.length > 0) {
    lines.push('## Visual Notes (Social Cards)', '');
    for (const c of sortedCards) {
      const date = c.data.date.toISOString().slice(0, 10);
      const desc = cleanDescription(c.data.description, '');
      lines.push(`- [${c.data.title}](${toAbsoluteUrl(`/cards/${c.id}/`)}) (${date})${desc ? `: ${desc}` : ''}`);
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
