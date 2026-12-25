import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const artigos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/artigos' }),
  schema: z.object({
    titulo: z.string(),
    resumo: z.string(),
    data: z.coerce.date(),
    pilar: z.enum(['Leituras de mercado', 'Feito por mim', 'Recursos e indicações']),
    capa: z.string().optional(),
    rascunho: z.boolean().default(true),
  }),
});

export const collections = { artigos };
