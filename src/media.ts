// Peças de imagem, vídeo e animação do site. Cada uma tem um arquivo esperado em public/media/.
// Enquanto o arquivo não existe, o site mostra uma arte gerada no próprio navegador.
import fs from 'node:fs';
import path from 'node:path';

export type Peca = { arquivo: string; tipo: 'imagem' | 'video' | 'lottie'; nome: string; formato: string; tom: string };

export const pecas = {
  capaPost1: { arquivo: 'capa-post-1.jpg', tipo: 'imagem', nome: 'Capa do artigo do post 1', formato: '16:9', tom: 'c2' },
  pilarMercado: { arquivo: 'pilar-mercado.jpg', tipo: 'imagem', nome: 'Pilar Leituras de mercado', formato: '4:5', tom: 'c1' },
  pilarFeito: { arquivo: 'pilar-feito.jpg', tipo: 'imagem', nome: 'Pilar Feito por mim', formato: '4:5', tom: 'c2' },
  pilarRecursos: { arquivo: 'pilar-recursos.jpg', tipo: 'imagem', nome: 'Pilar Recursos e indicações', formato: '4:5', tom: 'c3' },
  bastidores: { arquivo: 'bastidores.mp4', tipo: 'video', nome: 'Vídeo de bastidores', formato: '16:9', tom: 'c1' },
  logoAnimado: { arquivo: 'logo-lc.json', tipo: 'lottie', nome: 'Logo LC animado (Jitter)', formato: '1:1', tom: 'c3' },
  nivelObra: { arquivo: 'obra-em-dia-nivel.json', tipo: 'lottie', nome: 'Nível de bolha do Obra em Dia (Jitter)', formato: '16:9', tom: 'c4' },
  telaObra: { arquivo: 'obra-em-dia-tela.jpg', tipo: 'imagem', nome: 'Tela do Obra em Dia', formato: '16:10', tom: 'c4' },
  retrato: { arquivo: 'retrato.jpg', tipo: 'imagem', nome: 'Seu retrato', formato: '4:5', tom: 'c1' },
} satisfies Record<string, Peca>;

export function existe(p: Peca) {
  return fs.existsSync(path.join(process.cwd(), 'public', 'media', p.arquivo));
}

// Capa de cada artigo: o arquivo do campo "capa" (em public/media/) ou, sem ele, a capa do post 1.
export function capaDoArtigo(capa?: string): Peca {
  if (!capa) return pecas.capaPost1;
  return { arquivo: capa, tipo: 'imagem', nome: 'Capa do artigo', formato: '16:9', tom: 'c2' };
}
