import * as THREE from 'three';

export function iniciarHero() {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  if (!canvas) return;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = canvas.parentElement as HTMLElement;
  const btns = [...document.querySelectorAll<HTMLButtonElement>('.layer-btn')];
  const camadas = btns.map((b) => ({ nome: b.dataset.nome || '', cor: b.dataset.cor || '#fff' }));

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    box.classList.add('no-webgl'); // sem 3D no aparelho: entra a versão desenhada em CSS
    return;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x080810, 0.028);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  const SEG = 42, SIZE = 14, G = SEG + 1, ys = [5.4, 1.8, -1.8, -5.4];

  const texto = (t: string) => {
    const c = document.createElement('canvas'); c.width = 320; c.height = 80;
    const x = c.getContext('2d')!;
    x.fillStyle = '#000'; x.fillRect(0, 0, 320, 80);
    x.fillStyle = '#fff'; x.font = 'bold 56px "Bebas Neue", Arial Narrow, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t.toUpperCase(), 160, 40);
    const d = x.getImageData(0, 0, 320, 80).data;
    const on = (px: number, py: number) => px >= 0 && px < 320 && py >= 0 && py < 80 && d[(py * 320 + px) * 4] > 100;
    const z = new Float32Array(G * G);
    for (let r = 0; r < G; r++) for (let k = 0; k < G; k++) {
      const cx = Math.round((k / (G - 1)) * 319), cy = Math.round((r / (G - 1)) * 79);
      let hit = false;
      for (let dy = -1; dy <= 1 && !hit; dy++) for (let dx = -1; dx <= 1 && !hit; dx++) hit = on(cx + dx, cy + dy);
      z[r * G + k] = hit ? 0.6 : -1.4;
    }
    return z;
  };

  const layers = camadas.map((c, i) => {
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    const mat = new THREE.MeshBasicMaterial({ color: c.cor, wireframe: true, transparent: true, opacity: 0 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2; mesh.position.y = ys[i]; scene.add(mesh);
    return { geo, mat, orig: (geo.attributes.position.array as Float32Array).slice(), alvo: texto(c.nome), t: 0, on: false, hover: false, op: 0, delay: i * 0.6 + 0.3 };
  });

  const pg = new THREE.BufferGeometry(), pp = new Float32Array(1800);
  for (let i = 0; i < 1800; i++) pp[i] = (Math.random() - 0.5) * (i % 3 === 1 ? 14 : SIZE * 0.85);
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.04, transparent: true, opacity: 0, depthWrite: false }));
  scene.add(pts);

  const hint = document.getElementById('hero-hint');
  let ativo = -1;
  btns.forEach((b, i) => {
    b.addEventListener('mouseenter', () => { layers[i].hover = true; });
    b.addEventListener('mouseleave', () => { layers[i].hover = false; });
    b.addEventListener('click', () => {
      if (ativo >= 0) { layers[ativo].on = false; btns[ativo].classList.remove('on'); }
      if (ativo === i) { ativo = -1; if (hint) hint.textContent = 'Toque num nome para ver a camada'; return; }
      ativo = i; layers[i].on = true; b.classList.add('on');
      if (hint) hint.textContent = '[ ' + camadas[i].nome.toUpperCase() + ' · toque de novo para soltar ]';
    });
  });

  let mx = 0, my = 0, scrollK = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  addEventListener('scroll', () => { scrollK = Math.min(1, scrollY / Math.max(1, box.clientHeight)); }, { passive: true });

  const tamanho = () => {
    const w = box.clientWidth, h = box.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(tamanho).observe(box); tamanho();

  let age = 0, visivel = true;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(box);
  const wave = (x: number, z: number, t: number, i: number) =>
    Math.sin(x * 0.35 + t * 0.6 + i * 1.8) * 0.45 + Math.sin(z * 0.28 + t * 0.4 + i * 2.5) * 0.35 + Math.sin((x + z) * 0.22 + t * 0.3 + i * 0.9) * 0.25;

  const loop = () => {
    requestAnimationFrame(loop);
    if (!visivel) return;
    age += 0.006;
    const t = reduz ? 0 : performance.now() * 0.001;
    pts.material.opacity = Math.min(1, age * 0.35) * 0.32;
    pts.rotation.y = t * 0.02;
    layers.forEach((L, i) => {
      const lf = Math.min(1, Math.max(0, age - L.delay) * 0.5);
      L.t += ((L.on ? 1 : 0) - L.t) * (L.on ? 0.035 : 0.045);
      L.op += (lf * (L.hover || L.on ? 0.95 : 0.5) - L.op) * 0.06;
      L.mat.opacity = L.op * (1 - scrollK * 0.6);
      const p = L.geo.attributes.position.array as Float32Array;
      for (let v = 0; v < p.length / 3; v++) p[v * 3 + 2] = wave(L.orig[v * 3], L.orig[v * 3 + 1], t, i) * (1 - L.t) + L.alvo[v] * L.t;
      L.geo.attributes.position.needsUpdate = true;
    });
    // Ao rolar, a câmera desce e se abre: as camadas se afastam.
    camera.position.set(4 + Math.sin(t * 0.08) * 0.5 + mx * 2.2, 10 - my * 1.5 - scrollK * 6, 18 + Math.cos(t * 0.06) * 0.4 + scrollK * 8);
    camera.lookAt(0, 0.5 - scrollK * 2, 0);
    renderer.render(scene, camera);
  };
  loop();
}
