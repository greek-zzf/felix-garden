export interface WorkItem {
  id: string;
  name: string;
  domain: string;
  url: string;
  category: string;
  note: string;
}

export const WORKS: WorkItem[] = [
  {
    id: 'passport-size-photo',
    name: 'Passport Size Photo',
    domain: 'PASSPORTSIZEPHOTO.NET',
    url: 'https://passportsizephoto.net',
    category: 'WEB TOOL',
    note: '在线制作合规证件照，支持裁剪、换背景和 4×6 打印版下载。',
  },
  {
    id: 'songless',
    name: 'Songless',
    domain: 'SONGLESS.PRO',
    url: 'https://songless.pro',
    category: 'MUSIC GAME',
    note: '基于短音频片段的猜歌游戏，按歌手、年代和风格扩展日常挑战。',
  },
  {
    id: 'longxiabot',
    name: '龙虾俱乐部',
    domain: 'LONGXIABOT.CLUB',
    url: 'https://longxiabot.club',
    category: 'OPENCLAW CN',
    note: '面向中文用户的 OpenClaw 上手站，整理安装、模型配置、Skills 和生态更新。',
  },
  {
    id: 'bubble-letters',
    name: 'Bubble Letters',
    domain: 'BUBBLELETTERS.APP',
    url: 'https://bubbleletters.app',
    category: 'CREATIVE TOOL',
    note: '免费生成可打印泡泡字，支持 PNG、SVG 和 PDF 下载，用于课堂、手工和海报。',
  },
  {
    id: 'claude-installer',
    name: 'Claude Code 安装器',
    domain: 'CLAUDE.FELIX.GARDEN',
    url: 'https://claude.felix.garden',
    category: 'DEV TOOL',
    note: '面向中国大陆用户的 Claude Code + CC-Switch 可视化安装器，整理 Windows/macOS 安装包、国内镜像源和国产模型配置。',
  },
  {
    id: 'nosebox',
    name: 'NoseBox',
    domain: 'NOSEBOX.APP',
    url: 'https://nosebox.app',
    category: 'IOS APP',
    note: '个人香水收藏与日常用香记录应用，支持扫瓶入库、试香与心愿单管理、每日穿香打卡与香调统计。',
  },
  {
    id: 'loomet',
    name: 'Loomet',
    domain: 'LOOMET.APP',
    url: 'https://loomet.app',
    category: 'CRAFT TOOL',
    note: '面向串珠与织珠创作者的在线图纸编辑器与制作伴侣，支持多种针法、图片转图纸、自动统计珠子用量与行进度追踪。',
  },
  {
    id: 'article-sender',
    name: 'Article Sender',
    domain: 'ARTICLE-SENDER.FELIX.GARDEN',
    url: 'https://article-sender.felix.garden',
    category: 'CREATOR TOOL',
    note: 'AI 内容主题排版预览与微信公众号草稿分发服务：支持多套公众号主题预览、私密链接 24 小时自动清理，并通过本机 Chrome 插件仅写入草稿箱。',
  },
];
