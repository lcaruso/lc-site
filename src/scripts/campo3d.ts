import * as THREE from 'three';

// Fundo 3D discreto das páginas internas: um poliedro de arame e poeira que muda de cor por seção.
export function iniciarCampo() {
  const canvas = document.getElementById('campo3d') as HTMLCanvasElement | null;
  if (!canvas) return;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { canvas.remove(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 9;

  const forma = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), new THREE.MeshBasicMaterial({ color: 0xff5e1a, wireframe: true, transparent: true, opacity: 0.22 }));
  const nucleo = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 0), new THREE.MeshBasicMaterial({ color: 0x3ecfff, wireframe: true, transparent: true, opacity: 0.35 }));
  scene.add(forma, nucleo);
  const pg = new THREE.BufferGeometry(), pp = new Float32Array(1500);
  for (let i = 0; i < 1500; i++) pp[i] = (Math.random() - 0.5) * 18;
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.03, transparent: true, opacity: 0.35 }));
  scene.add(pts);

  const tons: Record<string, number> = { c1: 0xff5e1a, c2: 0x3ecfff, c3: 0xc000ff, c4: 0x39ff8a };
  const alvo = new THREE.Color(0xff5e1a);
  document.querySelectorAll<HTMLElement>('[data-tone]').forEach((sec) => {
    new IntersectionObserver(([e]) => { if (e.isIntersecting) alvo.setHex(tons[sec.dataset.tone || 'c1'] ?? 0xff5e1a); }, { threshold: 0.35 }).observe(sec);
  });

  const tamanho = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', tamanho); tamanho();
  let mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });

  const loop = () => {
    requestAnimationFrame(loop);
    const t = reduz ? 0 : performance.now() * 0.001;
    const k = scrollY / Math.max(1, document.body.scrollHeight - innerHeight);
    (forma.material as THREE.MeshBasicMaterial).color.lerp(alvo, 0.04);
    forma.rotation.set(t * 0.08 + k * 3, t * 0.12 + mx * 0.6, my * 0.4);
    nucleo.rotation.set(-t * 0.2, -t * 0.15 - k * 4, 0);
    forma.position.x = 3.2 - k * 6.4; forma.position.y = 0.6 - k * 1.2; nucleo.position.copy(forma.position);
    const s = 1 + Math.sin(t * 0.6) * 0.04; forma.scale.setScalar(s);
    pts.rotation.y = t * 0.01 + k;
    renderer.render(scene, camera);
  };
  loop();
}
