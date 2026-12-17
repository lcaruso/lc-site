import { getCollection } from 'astro:content';

// Rascunhos aparecem nas prévias e no computador; nunca no site publicado.
export const mostrarRascunhos = process.env.VERCEL_ENV !== 'production';

export async function artigosVisiveis() {
  const todos = await getCollection('artigos');
  return todos
    .filter((a) => mostrarRascunhos || !a.data.rascunho)
    .sort((a, b) => b.data.data.valueOf() - a.data.data.valueOf());
}

export function dataBR(d: Date) {
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'America/Sao_Paulo' });
}
