export const SITE = {
  name: 'Felix',
  siteName: 'Felix — 个人网站与数字花园',
  url: 'https://felix.garden',
  locale: 'zh_CN',
  lang: 'zh-CN',
  defaultTitle: 'Felix — 个人网站与数字花园',
  defaultDescription:
    'Felix 的个人网站与数字花园：前五年 Java 后端工程师，现居深圳全职做独立开发、AI 工作流、公开写作与深圳城市生活指南。',
  defaultOgImage: '/images/salon/desk-study.jpg',
  author: {
    name: 'Felix',
    alternateName: 'Felix in Shenzhen',
    jobTitle: '独立开发者 / AI 工作流实践者',
    location: 'Shenzhen, China',
    url: 'https://felix.garden/about/',
    description:
      '前五年 Java 后端工程师，现居深圳的全职独立开发者、AI 工具创造者与写作者，维护 8 个独立线上产品与 Obsidian 数字花园。',
    knowsAbout: [
      '独立开发',
      'AI Agent 工作流',
      'Claude Code',
      'Codex',
      '出海产品',
      'Java 后端架构',
      'Obsidian 数字花园',
      '深圳咖啡与城市生活',
    ],
    twitterHandle: '@zhouzhaofeng5',
    socials: [
      { label: 'GitHub', handle: '@greek-zzf', url: 'https://github.com/greek-zzf' },
      { label: 'X (Twitter)', handle: '@zhouzhaofeng5', url: 'https://x.com/zhouzhaofeng5' },
      {
        label: '即刻',
        handle: 'Felix',
        url: 'https://web.okjike.com/u/FAA0D1D9-7C81-4D88-B4C2-2978D66B2720',
      },
      {
        label: 'LinkedIn',
        handle: 'felixzhou-dev',
        url: 'https://www.linkedin.com/in/felixzhou-dev/',
      },
      {
        label: '公众号',
        handle: 'Felix的AI笔记',
        qrImage: '/images/salon/wechat-qr.png',
      },
    ],
    sameAs: [
      'https://github.com/greek-zzf',
      'https://x.com/zhouzhaofeng5',
      'https://web.okjike.com/u/FAA0D1D9-7C81-4D88-B4C2-2978D66B2720',
      'https://www.linkedin.com/in/felixzhou-dev/',
    ],
  },
} as const;
