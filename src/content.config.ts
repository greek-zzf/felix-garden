import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articleSchema = z.object({
  title: z.string(),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  tags: z.array(z.string()).default([]),
  description: z.string().default(''),
  category: z.string().optional(),
  cover: z.string().optional(),
});

const cardSchema = articleSchema.extend({
  channels: z.array(z.string()).default([]),
  quote: z.string().optional(),
  related: z
    .object({
      title: z.string(),
      url: z.string(),
    })
    .optional(),
});

const keepExactId = ({ entry }: { entry: string }) => entry.replace(/\.md$/i, '');

export const collections = {
  wechat: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/wechat', generateId: keepExactId }),
    schema: articleSchema,
  }),
  blog: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/blog', generateId: keepExactId }),
    schema: articleSchema,
  }),
  cards: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/cards', generateId: keepExactId }),
    schema: cardSchema,
  }),
  shenzhen: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/shenzhen', generateId: keepExactId }),
    schema: articleSchema,
  }),
};
