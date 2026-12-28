import type { CollectionEntry } from 'astro:content';

export interface CardSlide {
  src: string;
  alt: string;
}

export interface ParsedCard {
  id: string;
  no: string;
  title: string;
  date: string;
  dateIso: string;
  tags: string[];
  channels: string[];
  channelLabel: string;
  description: string;
  bodyText: string;
  quote?: string;
  related?: { title: string; url: string };
  cover?: string;
  slides: CardSlide[];
  href: string;
}

const IMAGE_REGEX = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;

export function extractCardSlides(body: string, fallbackCover?: string): CardSlide[] {
  const withoutCode = body.replace(/```[\s\S]*?```/g, '');
  const slides: CardSlide[] = [];
  const seen = new Set<string>();

  for (const match of withoutCode.matchAll(IMAGE_REGEX)) {
    const alt = match[1].trim();
    const src = match[2].trim();
    if (!src || seen.has(src)) continue;
    seen.add(src);
    slides.push({ src, alt });
  }

  if (slides.length === 0 && fallbackCover) {
    slides.push({ src: fallbackCover, alt: '' });
  }

  return slides;
}

export function extractCardBodyText(body: string): string {
  return body
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(IMAGE_REGEX, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`~>]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function formatCardDate(date: Date): string {
  return date.toISOString().slice(0, 10).replace(/-/g, '.');
}

export function toParsedCard(entry: CollectionEntry<'cards'>, indexFromNewest: number, total: number): ParsedCard {
  const body = entry.body || '';
  const slides = extractCardSlides(body, entry.data.cover);
  const bodyText = extractCardBodyText(body);
  const plainDesc = (entry.data.description || bodyText.split('\n').find(Boolean) || '').replace(/\s+/g, ' ').trim();
  const excerpt = plainDesc.length > 96 ? `${plainDesc.slice(0, 96)}…` : plainDesc;
  const issueNum = total - indexFromNewest;
  const cover = entry.data.cover || slides[0]?.src;
  const tags = [...new Set(entry.data.tags.map((t) => t.replace(/^#+/, '').trim()).filter(Boolean))];

  return {
    id: entry.id,
    no: `NO.${String(issueNum).padStart(2, '0')}`,
    title: entry.data.title,
    date: formatCardDate(entry.data.date),
    dateIso: entry.data.date.toISOString().slice(0, 10),
    tags,
    channels: entry.data.channels,
    channelLabel: entry.data.channels.join(' · '),
    description: excerpt,
    bodyText,
    quote: entry.data.quote,
    related: entry.data.related,
    cover,
    slides,
    href: `/cards/${entry.id}/`,
  };
}
