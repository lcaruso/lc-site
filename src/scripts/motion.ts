import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function iniciarMovimento() {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(pointer: fine)').matches;
  document.documentElement.classList.add('js');

  // Revelação simples, também usada sem movimento.
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll('.reveal, .kinetic, .split').forEach((el) => io.observe(el));

  lottie();
  if (reduz) return;

  // Rolagem suave ligada ao ScrollTrigger.
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  // Barra de leitura do artigo.
  const barra = document.querySelector<HTMLElement>('.progress');
  if (barra) gsap.to(barra, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: 'article', start: 'top top', end: 'bottom bottom', scrub: true } });

  // Imagens com profundidade.
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const v = Number(el.dataset.parallax || 0.1);
    gsap.fromTo(el, { yPercent: -v * 100 }, { yPercent: v * 100, ease: 'none', scrollTrigger: { trigger: el.closest('[data-parallax-box]') || el, scrub: true } });
  });

  // Manifesto: cada palavra acende conforme você rola.
  document.querySelectorAll<HTMLElement>('.manifesto .w').forEach((w, i, all) => {
    gsap.fromTo(w, { opacity: 0.15 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: w.closest('.manifesto'), start: `top+=${(i / all.length) * 60}% 75%`, end: `top+=${(i / all.length) * 60 + 8}% 75%`, scrub: true } });
  });

  // Pilares em trilho horizontal, preso na tela, no computador.
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    const trilho = document.querySelector<HTMLElement>('.rail-track');
    const caixa = document.querySelector<HTMLElement>('.rail');
    if (!trilho || !caixa) return;
    const dist = () => trilho.scrollWidth - innerWidth + 80;
    if (dist() <= 40) return;
    gsap.to(trilho, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: caixa, pin: true, scrub: 0.6, end: () => '+=' + dist(), invalidateOnRefresh: true } });
  });

  // Brilho que segue o cursor e cartões que inclinam.
  const glow = document.querySelector<HTMLElement>('.glow');
  const cursor = document.querySelector<HTMLElement>('.cursor');
  if (fino) {
    addEventListener('pointermove', (e) => {
      if (glow) { glow.style.opacity = '1'; gsap.to(glow, { x: e.clientX - 300, y: e.clientY - 300, duration: 0.8, ease: 'power3' }); }
      if (cursor) gsap.to(cursor, { x: e.clientX, y: e.clientY, duration: 0.15 });
    });
    document.querySelectorAll('a, button').forEach((a) => {
      a.addEventListener('mouseenter', () => cursor?.classList.add('big'));
      a.addEventListener('mouseleave', () => cursor?.classList.remove('big'));
    });
    document.querySelectorAll<HTMLElement>('.tilt').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty('--mx', `${(x + 0.5) * 100}%`); card.style.setProperty('--my', `${(y + 0.5) * 100}%`);
        gsap.to(card, { rotateX: -y * 6, rotateY: x * 6, transformPerspective: 800, duration: 0.4 });
      });
      card.addEventListener('pointerleave', () => gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6 }));
    });
    // Botões magnéticos.
    document.querySelectorAll<HTMLElement>('.btn, .layer-btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.3 });
      });
      b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' }));
    });
  }
}

// Animações do Jitter exportadas em Lottie (JSON), carregadas só quando aparecem.
function lottie() {
  const alvos = document.querySelectorAll<HTMLElement>('[data-lottie]');
  if (!alvos.length) return;
  const io = new IntersectionObserver(async (es) => {
    for (const e of es) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const { default: lottieWeb } = await import('lottie-web');
      lottieWeb.loadAnimation({ container: e.target as HTMLElement, renderer: 'svg', loop: true, autoplay: true, path: (e.target as HTMLElement).dataset.lottie });
    }
  }, { rootMargin: '200px' });
  alvos.forEach((a) => io.observe(a));
}
