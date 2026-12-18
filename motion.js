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
const still = () => reduce.matches || lowEnd;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));           // 0..1 dentro do trecho [a, b]
const ease = t => 1 - Math.pow(1 - t, 3);                     // easeOutCubic
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function setMode() { html.classList.toggle('rm', still()); }
setMode(); reduce.addEventListener?.('change', () => { setMode(); frame(); });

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
const ext = document.getElementById('walkExt'), int = document.getElementById('walkInt'), bar = document.getElementById('walkBar');
const steps = [...document.querySelectorAll('#amen li')];
let walkOn = false;
// Mede onde a porta está na tela para o zoom entrar exatamente por ela, em qualquer tamanho de tela.
function aimDoor() {
  const door = ext.querySelector('.w-door'); if (!door) return;
  const prev = ext.style.transform; ext.style.transform = 'none';
  const a = ext.getBoundingClientRect(), d = door.getBoundingClientRect();
  ext.style.transformOrigin = `${d.left - a.left + d.width / 2}px ${d.top - a.top + d.height * .45}px`;
  ext.style.transform = prev;
}
aimDoor(); addEventListener('resize', aimDoor);
new IntersectionObserver(es => { walkOn = es[0].isIntersecting; if (walkOn) frame(); }).observe(walk);

function renderWalk() {
  if (still()) { steps.forEach(s => s.classList.add('on')); ext.style.cssText = ''; int.style.cssText = ''; return; }
  const r = walk.getBoundingClientRect(), total = walk.offsetHeight - innerHeight;
  const p = clamp(-r.top / Math.max(total, 1));
  const door = ext.querySelector('.w-door');
  if (door) door.style.transform = `scaleX(${1 - ease(seg(p, .04, .22)) * .92})`;
  const z = easeIO(seg(p, .08, .55));
  ext.style.transform = `scale(${1 + z * 6.5})`;
  ext.style.opacity = 1 - seg(p, .42, .56);
  const zi = ease(seg(p, .4, .72)), zc = easeIO(seg(p, .72, 1));
  int.style.opacity = seg(p, .4, .56);
  int.style.transform = `scale(${1.35 - zi * .35 + zc * .18}) translateY(${zc * -2}%)`;
  bar.style.transform = `scaleY(${p})`;
  const n = steps.length, a = .14, b = .96;
  const idx = p < a ? -1 : Math.min(n - 1, Math.floor(seg(p, a, b) * n));
  steps.forEach((s, i) => s.classList.toggle('on', i <= idx));
  steps.forEach((s, i) => s.classList.toggle('now', i === idx));
}

/* ---------- parallax leve no hero e cabeçalho compacto ---------- */
const heroArt = document.getElementById('heroArt'), top = document.querySelector('.top');
function renderScroll() {
  const y = scrollY;
  top.classList.toggle('scrolled', y > 24);
  if (!still() && heroArt && y < innerHeight * 1.2) {
    const svg = heroArt.firstElementChild;
    if (svg) svg.style.transform = `translateY(${y * .08}px) scale(${1.04 + y * .00008})`;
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
