/*
 * Movimento e microinterações.
 * Tudo aqui é opcional: sem JavaScript, com "reduzir movimento" ligado ou em aparelho fraco,
 * o site continua completo e utilizável. Só transform e opacity são animados.
 */
{
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const lowEnd = (navigator.hardwareConcurrency || 4) <= 2 || (navigator.connection && navigator.connection.saveData);
const shortScreen = matchMedia('(max-height: 660px), (min-width: 701px) and (max-height: 735px)');
const still = () => reduce.matches || lowEnd || shortScreen.matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));           // 0..1 dentro do trecho [a, b]
const ease = t => 1 - Math.pow(1 - t, 3);                     // easeOutCubic
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function setMode() { html.classList.toggle('rm', still()); }
setMode();
[reduce, shortScreen].forEach(query => query.addEventListener?.('change', () => { setMode(); frame(); }));

/* ---------- títulos que sobem palavra por palavra ---------- */
function split(el) {
  if (el.dataset.split) return;
  const words = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label', el.textContent.trim());
  el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ');
  el.dataset.split = '1'; el.classList.add('split');
}
if (!still()) {
  const hero = document.getElementById('h-hero');
  split(hero); requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('in')));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('[data-page] .sec h2, .walk h2').forEach(h => { split(h); io.observe(h); });
}

/* ---------- cena "da rua até a cadeira" ---------- */
const walk = document.getElementById('walk');
const ext = document.getElementById('walkExt'), int = document.getElementById('walkInt'), chair = document.getElementById('walkChair'), bar = document.getElementById('walkBar');
const stick = walk.querySelector('.walk-stick');
const photo = walk.classList.contains('photo');
const steps = [...document.querySelectorAll('#amen li')];
let walkOn = false, ready = !photo;

// Ilustrações: mede onde a porta está para o zoom entrar exatamente por ela.
function aimDoor() {
  const door = ext.querySelector('.w-door'); if (!door) return;
  const prev = ext.style.transform; ext.style.transform = 'none';
  const a = ext.getBoundingClientRect(), d = door.getBoundingClientRect();
  ext.style.transformOrigin = `${d.left - a.left + d.width / 2}px ${d.top - a.top + d.height * .45}px`;
  ext.style.transform = prev;
}
if (!photo) { aimDoor(); addEventListener('resize', aimDoor); }

// Fotos: carrega e decodifica as camadas antes de animar, para não haver troca com imagem em branco.
if (photo) {
  const imgs = [...walk.querySelectorAll('.walk-scene img')];
  const pre = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return; pre.disconnect();
    imgs.forEach(i => { i.loading = 'eager'; });
    const go = () => { if (ready) return; ready = true; walk.classList.add('ready'); frame(); };
    Promise.all(imgs.map(i => (i.decode ? i.decode() : Promise.resolve()).catch(() => {}))).then(go);
    setTimeout(go, 4000); // rede lenta: não segura a animação para sempre
  }, { rootMargin: '150% 0px' });
  pre.observe(walk);
}
new IntersectionObserver(es => { walkOn = es[0].isIntersecting; if (walkOn) frame(); }).observe(walk);

const layers = [ext, int, chair].filter(Boolean);
// Posição na tela (px) de um ponto u da foto (0 a 1), sem transformação, com object-fit: cover.
function base(el, im, u) {
  const img = el.firstElementChild, nw = img.naturalWidth || 1536, nh = img.naturalHeight || 1024;
  const W = el.clientWidth, H = el.clientHeight, s = Math.max(W / nw, H / nh), dw = nw * s, dh = nh * s;
  const pos = im.pos || [.5, .5];
  return [(W - dw) * pos[0] + u[0] * dw, (H - dh) * pos[1] + u[1] * dh];
}
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => ({ u: [lerp(a.u[0], b.u[0], t), lerp(a.u[1], b.u[1], t)], P: [lerp(a.P[0], b.P[0], t), lerp(a.P[1], b.P[1], t)], S: lerp(a.S, b.S, t) });
// Coloca o ponto u da foto na posição P da tela, com escala S.
function place(el, k) {
  if (!el) return;
  if (!k) { el.style.transform = 'none'; return; }
  const im = window.CONFIG.brand.walk.images[[ext, int, chair].indexOf(el)], b = base(el, im, k.u);
  // Mantém o quadro da foto cobrindo a tela inteira: nunca deixa aparecer borda vazia.
  const W = el.clientWidth, H = el.clientHeight;
  const tx = Math.min(0, Math.max(W - k.S * W, k.P[0] - k.S * b[0]));
  const ty = Math.min(0, Math.max(H - k.S * H, k.P[1] - k.S * b[1]));
  el.style.transformOrigin = '0 0';
  el.style.transform = `translate(${tx}px, ${ty}px) scale(${k.S})`;
}
const fade = (el, o) => { if (el) el.style.opacity = o; };

function renderWalk() {
  if (still()) { steps.forEach(s => { s.classList.add('on'); s.classList.remove('now'); }); layers.forEach(l => { l.style.transform = ''; l.style.opacity = ''; }); return; }
  const r = walk.getBoundingClientRect(), total = walk.offsetHeight - stick.offsetHeight;
  const p = clamp(((photo ? top.offsetHeight : 0) - r.top) / Math.max(total, 1));
  bar.style.transform = `scaleY(${p})`;
  const n = steps.length, a = .12, b = .96;
  const idx = p < a ? -1 : Math.min(n - 1, Math.floor(seg(p, a, b) * n));
  steps.forEach((s, i) => { s.classList.toggle('on', i <= idx); s.classList.toggle('now', i === idx); });

  if (photo) {
    if (!ready) { place(ext, null, 1); fade(ext, 1); fade(int, 0); fade(chair, 0); return; }
    const WK = window.CONFIG.brand.walk, [IE, II, IC] = WK.images;
    // 1) da calçada até a porta: a fachada aproxima em direção ao arco visto pela porta
    const zoom = seg(p, .04, .46);
    const Se = 1 + zoom * zoom * (3 - 2 * zoom) * .9;
    const Pe = base(ext, IE, IE.anchor);
    place(ext, { u: IE.anchor, P: Pe, S: Se });
    // 2) atravessando a porta: troca suave, com o arco das duas fotos no mesmo lugar e no mesmo tamanho
    const cross = easeIO(seg(p, .36, .5));
    fade(ext, 1 - cross); fade(int, 1);
    // 3) dentro do salão: assenta no enquadramento natural e depois anda até a cadeira da frente
    const k0 = { u: II.anchor, P: Pe, S: Math.max(1, Se * WK.entryRatio) };
    const k1 = { u: II.anchor, P: base(int, II, II.anchor), S: 1.08 };
    const k2 = chair ? { u: II.anchor2, P: base(chair, IC, IC.anchor), S: 1.1 * WK.chairRatio } : { u: II.anchor, P: k1.P, S: 1.2 };
    const kf = p < .5 ? k0 : p < .64 ? mix(k0, k1, ease(seg(p, .5, .64))) : mix(k1, k2, easeIO(seg(p, .64, .86)));
    place(int, kf);
    // 4) até a cadeira: troca suave para o close, que termina de assentar
    if (chair) {
      fade(chair, easeIO(seg(p, .77, .91)));
      place(chair, { u: IC.anchor, P: base(chair, IC, IC.anchor), S: 1.1 - ease(seg(p, .8, 1)) * .1 });
    }
    return;
  }
  // Ilustrações (sem fotos configuradas)
  const door = ext.querySelector('.w-door');
  if (door) door.style.transform = `scaleX(${1 - ease(seg(p, .04, .22)) * .92})`;
  const z = easeIO(seg(p, .08, .55));
  ext.style.transform = `scale(${1 + z * 6.5})`;
  ext.style.opacity = 1 - seg(p, .42, .56);
  const zi = ease(seg(p, .4, .72)), zc = easeIO(seg(p, .72, 1));
  int.style.opacity = seg(p, .4, .56);
  int.style.transform = `scale(${1.35 - zi * .35 + zc * .18}) translateY(${zc * -2}%)`;
}

// Evita cobrir a chamada da capa e repetir a reserva na cena da barbearia.
const dock = document.querySelector('.dock');
const visibleActions = new Set();
const dockObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visibleActions.add(entry.target);
    else visibleActions.delete(entry.target);
  }
  dock.classList.toggle('inline-cta', visibleActions.size > 0);
}, { rootMargin: '-104px 0px 0px' });
document.querySelectorAll('.hero .acts, .walk-cta').forEach(el => dockObserver.observe(el));

/* ---------- parallax leve no hero e cabeçalho compacto ---------- */
const heroArt = document.getElementById('heroArt'), top = document.querySelector('.top');
if (photo) {
  const syncHeader = () => {
    walk.style.setProperty('--walk-top', `${top.offsetHeight}px`);
    frame();
  };
  new ResizeObserver(syncHeader).observe(top);
}
function renderScroll() {
  const y = scrollY;
  top.classList.toggle('scrolled', y > 24);
  const image = heroArt?.firstElementChild;
  if (image && (still() || y < innerHeight * 1.2)) {
    image.style.transform = still() ? '' : `scale(${1 + y * .0001})`;
  }
}

let ticking = false;
function frame() { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; renderScroll(); if (walkOn || still()) renderWalk(); }); }
addEventListener('scroll', frame, { passive: true });
addEventListener('resize', frame);
frame();

/* ---------- inclinação suave nos cartões (só mouse) ---------- */
if (fine) {
  document.addEventListener('pointermove', e => {
    if (still()) return;
    const c = e.target.closest('.svc, .pro, .plan');
    document.querySelectorAll('.tilting').forEach(x => { if (x !== c) { x.classList.remove('tilting'); x.style.transform = ''; } });
    if (!c) return;
    const r = c.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    c.classList.add('tilting');
    c.style.transform = `perspective(900px) rotateX(${-dy * 4}deg) rotateY(${dx * 5}deg) translateY(-3px)`;
  });
}

/* ---------- carrinho: o total pulsa ao adicionar ---------- */
document.addEventListener('click', e => {
  if (still() || !e.target.closest('[data-add], [data-q]')) return;
  const t = document.getElementById('tot');
  t.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.12)', color: 'var(--accent)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
});

/* ---------- troca de página com fade ---------- */
addEventListener('hashchange', () => {
  if (still()) return;
  const pg = document.querySelector('[data-page]:not([hidden])');
  pg?.animate?.([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  setTimeout(frame, 50);
});
}
