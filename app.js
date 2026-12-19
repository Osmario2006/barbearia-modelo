/* Navalha Norte — monta o site a partir de CONFIG (config.js). */
{
const C = window.CONFIG, S = window.Schedule, A = window.Art;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => 'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const digits = s => String(s).replace(/\D/g, '');
const svcById = id => C.services.find(s => s.id === id);
const proById = id => C.team.find(p => p.id === id);
const prodById = id => C.products.find(p => p.id === id) || (C.kits || []).find(k => k.id === id);
const now = () => S.nowIn(C.timezone);
const hm = t => { const [h, m] = t.split(':'); return +h + 'h' + (m !== '00' ? m : ''); };
const WD = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const wdShort = d => d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
const dShort = d => d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
const dLong = d => d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('nn_' + k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('nn_' + k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- mensuração ---------- */
function track(event, data) {
  if (!C.analytics || !C.analytics.enabled) return;
  (window.dataLayer = window.dataLayer || []).push({ event, ...data });
}
document.addEventListener('click', e => { const t = e.target.closest('[data-track]'); if (t) track(t.dataset.track); });

/* ---------- WhatsApp (no modo demo, nada é enviado) ---------- */
function wa(msg, ev) {
  const url = 'https://wa.me/' + C.contact.whatsapp + '?text=' + encodeURIComponent(msg);
  return C.demo ? `href="#" data-msg="${esc(msg)}" data-ev="${ev || ''}"` : `href="${url}" data-track="${ev || 'whatsapp'}"`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-msg]'); if (!t) return;
  e.preventDefault(); track(t.dataset.ev || 'whatsapp', { demo: true });
  openDialog(`<div class="in" style="grid-column:1/-1"><button class="close" data-close aria-label="Fechar">×</button>
    <h3>Mensagem que seria enviada</h3>
    <p class="muted">No modo demonstração nenhuma mensagem é enviada. No site de um cliente, o WhatsApp abriria com este texto pronto:</p>
    <pre id="msgTxt" style="white-space:pre-wrap;background:var(--bg);padding:14px;border-radius:var(--radius-sm);font:15px/1.5 var(--font-body)">${esc(t.dataset.msg)}</pre>
    <button class="btn sm ghost" id="copyMsg">Copiar texto</button></div>`);
  $('copyMsg').onclick = async () => { try { await navigator.clipboard.writeText(t.dataset.msg); $('copyMsg').textContent = 'Copiado'; } catch (err) { $('copyMsg').textContent = 'Selecione e copie o texto acima'; } };
});

/* ---------- diálogo ---------- */
const dlg = $('dlg');
function openDialog(html) { dlg.innerHTML = `<div class="dlg">${html}</div>`; try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); } }
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });

/* ---------- horários ---------- */
function hoursRows() {
  const order = [1, 2, 3, 4, 5, 6, 0], rows = [];
  for (const d of order) {
    const h = C.hours[d], txt = h ? `${hm(h[0])} às ${hm(h[1])}` : 'Fechado', last = rows[rows.length - 1];
    if (last && last.txt === txt) last.to = d; else rows.push({ from: d, to: d, txt });
  }
  const today = now().getDay();
  return rows.map(r => {
    const label = r.from === r.to ? WD[r.from] : `${WD[r.from]} a ${WD[r.to].toLowerCase()}`;
    const days = order.slice(order.indexOf(r.from), order.indexOf(r.to) + 1);
    return { label, txt: r.txt, today: days.includes(today) };
  });
}
function upcomingSpecial(n = 45) {
  const t = now(); t.setHours(0, 0, 0, 0); const lim = new Date(t); lim.setDate(lim.getDate() + n);
  return (C.specialDays || []).filter(s => { const d = S.fromKey(s.date); return d >= t && d <= lim; });
}
function todayStatus() {
  const n = now(), h = S.shopHours(C, n), m = n.getHours() * 60 + n.getMinutes(), sp = S.special(C, S.dayKey(n));
  if (h && m >= h[0] && m < h[1]) return `Aberto hoje até ${hm(S.fmt(h[1]))}`;
  if (h && m < h[0]) return `Abre hoje às ${hm(S.fmt(h[0]))}`;
  for (let i = 1; i <= 7; i++) { const d = new Date(n); d.setDate(d.getDate() + i); const x = S.shopHours(C, d); if (x) return `${sp && !h ? sp.name + ': fechado. ' : 'Fechado agora. '}Abre ${i === 1 ? 'amanhã' : WD[d.getDay()].toLowerCase()} às ${hm(S.fmt(x[0]))}`; }
  return 'Fechado';
}
const list = a => { const x = a.map((s, i) => i ? s : s[0].toUpperCase() + s.slice(1)); return x.length > 1 ? x.slice(0, -1).join(', ') + ' e ' + x[x.length - 1] : x.join(''); };
const addr = () => { const a = C.contact.address; return `${a.street}, ${a.district}, ${a.city}/${a.state}`; };
const mapsUrl = () => { const a = C.contact.address; return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${a.street}, ${a.district}, ${a.city} - ${a.state}, ${a.zip}`); };
const workDays = p => { const ds = [1, 2, 3, 4, 5, 6, 0].filter(d => p.schedule[d] && C.hours[d]); return ds.map(d => WD[d].slice(0, 3).toLowerCase()).join(', '); };

/* ---------- marca, menu, rodapé ---------- */
const nav = [['inicio', 'Início'], ['servicos', 'Serviços'], ['portfolio', 'Estilos', 'gallery'], ['equipe', 'Equipe', 'team'], ['planos', 'Planos', 'plans'], ['loja', 'Loja', 'shop'], ['contato', 'Contato']]
  .filter(n => !n[2] || C.features[n[2]]);
const pages = [...nav.map(n => n[0]), 'agendar', ...(C.demo ? ['apresentacao', 'painel'] : [])];
$('logo').innerHTML = A.pole() + esc(C.brand.name);
$('menu').innerHTML = nav.map(([k, l]) => `<a href="#${k}" data-k="${k}">${l}</a>`).join('');
document.querySelectorAll('[data-feature]').forEach(el => { if (!C.features[el.dataset.feature]) el.hidden = true; });
$('demoBar').hidden = !C.demo;
$('dockWa').outerHTML = `<a class="btn ghost" id="dockWa" ${wa('Olá! Vim pelo site e quero tirar uma dúvida.', 'whatsapp_dock')}>WhatsApp</a>`;
$('footCols').innerHTML = `
  <div><div class="logo" style="margin-bottom:12px">${A.pole()}${esc(C.brand.name)}</div><p class="muted">${esc(C.brand.kind)} em ${esc(C.brand.city)}/${esc(C.brand.state)}<br>${esc(addr())}</p></div>
  <div><h3>Navegue</h3><ul>${nav.map(([k, l]) => `<li><a href="#${k}">${l}</a></li>`).join('')}<li><a href="#agendar">Agendar</a></li></ul></div>
  <div><h3>Horário</h3><ul>${hoursRows().map(r => `<li>${r.label}: ${r.txt}</li>`).join('')}</ul></div>
  <div><h3>Contato</h3><ul><li><a ${wa('Olá! Vim pelo site.', 'whatsapp_rodape')}>WhatsApp ${esc(C.contact.whatsappDisplay)}</a></li>${C.contact.instagram ? `<li><a href="https://instagram.com/${esc(C.contact.instagram)}">Instagram @${esc(C.contact.instagram)}</a></li>` : ''}<li><a href="${mapsUrl()}">Como chegar</a></li></ul></div>`;
$('footCopy').textContent = `© ${now().getFullYear()} ${C.brand.name}`;
$('footDemo').innerHTML = C.demo ? '<a href="#apresentacao">Modo demonstração</a>' : '';

/* ---------- hero ---------- */
$('heroWhere').textContent = `${C.brand.kind} · ${C.contact.address.district}, ${C.brand.city}/${C.brand.state}`;
$('h-hero').textContent = C.brand.headline;
$('heroSub').textContent = C.brand.subhead;
const r = C.reviews || {};
$('heroFacts').innerHTML = [
  [todayStatus(), hoursRows().filter(x => x.txt !== 'Fechado').map(x => `${x.label.replace('Segunda a sábado', 'Seg a sáb')} ${x.txt}`).join(' · ')],
  [C.contact.address.street, `${C.contact.address.district}, ${C.brand.city}`],
  r.rating ? [`${String(r.rating).replace('.', ',')} no Google`, `${r.count} avaliações`] : ['Pagamento', list(C.contact.payments || [])]
].map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('');
$('heroArt').innerHTML = C.brand.heroImage
  ? `<img src="${esc(C.brand.heroImage)}" ${C.brand.heroSrcset ? `srcset="${esc(C.brand.heroSrcset)}" sizes="(max-width: 820px) 100vw, 50vw"` : ''} alt="${esc(C.brand.heroAlt || '')}" fetchpriority="high">`
  : A.hero('Ilustração de um homem com corte degradê e barba') + '<span class="demo-tag">Ilustração demonstrativa</span>';

/* ---------- serviços ---------- */
function svcCard(s) {
  const pros = S.prosFor(C, s.id).map(p => p.n);
  const save = s.combo ? s.combo.reduce((a, id) => a + svcById(id).p, 0) - s.p : 0;
  return `<article class="svc">
    <div class="art">${s.image ? `<img src="${esc(s.image)}" alt="" loading="lazy">` : A.cut(s.art, 'Ilustração: ' + s.n)}</div>
    <div class="in">
      <div class="row"><h3>${esc(s.n)}</h3><span class="price">${s.from ? '<small style="font:500 13px var(--font-body)">a partir de </small>' : ''}${brl(s.p)}</span></div>
      <p style="margin:0">${esc(s.d)}</p>
      <span class="meta">${s.m} min · ${pros.length === C.team.length ? 'Todos os barbeiros' : 'Com ' + pros.join(' e ')}</span>
      ${save > 0 ? `<span class="save">${brl(save)} a menos que separado</span>` : ''}
      <a class="btn sm" href="#agendar" data-svc="${s.id}">Agendar</a>
    </div></article>`;
}
$('homeSvc').innerHTML = ['corte', 'degrade', 'barba', 'combo'].map(svcById).filter(Boolean).map(svcCard).join('');
$('svcAll').innerHTML = C.categories.map(c => {
  const items = C.services.filter(s => s.cat === c.id);
  return items.length ? `<h2 class="cat-title">${esc(c.n)}</h2><div class="svc-grid">${items.map(svcCard).join('')}</div>` : '';
}).join('');

/* ---------- portfólio ---------- */
const galNote = 'Compare os estilos e veja preço, duração e horários disponíveis.';
$('portNote').textContent = galNote; $('portNote2').textContent = galNote;
function galItem(g) {
  const name = esc(g.n), pro = esc(proById(g.pro)?.n || '');
  const attrs = `data-gal="${esc(g.id)}" aria-label="${name}: ver detalhes"`;
  if (g.image) return `<button ${attrs}><img src="${esc(g.image)}" alt="" loading="lazy"><span class="cap">${name}<small>${pro}</small></span></button>`;
  return `<button class="style-card" ${attrs}>
    <strong>${name}</strong><span>${esc(g.description || '')}</span>
    <span class="style-link">Ver detalhes <span aria-hidden="true">↗</span></span>
  </button>`;
}
$('homeGal').innerHTML = C.gallery.slice(0, 4).map(galItem).join('');
const gf = { tag: 'all', pro: 'all' };
function renderGal() {
  const tags = [['all', 'Todos'], ...C.categories.filter(c => C.gallery.some(g => g.tag === c.id)).map(c => [c.id, c.n])];
  $('galFilter').innerHTML = tags.map(([k, l]) => `<button class="chip" data-gt="${k}" aria-pressed="${gf.tag === k}">${l}</button>`).join('')
    + '<span style="width:12px"></span>' + [['all', 'Todos os barbeiros'], ...C.team.map(p => [p.id, p.n])].map(([k, l]) => `<button class="chip" data-gp="${k}" aria-pressed="${gf.pro === k}">${l}</button>`).join('');
  const list = C.gallery.filter(g => (gf.tag === 'all' || g.tag === gf.tag) && (gf.pro === 'all' || g.pro === gf.pro));
  $('galAll').innerHTML = list.length ? list.map(galItem).join('') : '<p class="muted">Nenhum corte com esse filtro.</p>';
}
$('galFilter').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.gt) gf.tag = b.dataset.gt; if (b.dataset.gp) gf.pro = b.dataset.gp; renderGal(); });
renderGal();
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gal]'); if (!b) return;
  const g = C.gallery.find(x => x.id === b.dataset.gal), s = svcById(g.service), p = proById(g.pro);
  const ok = p && s && p.services.includes(s.id);
  const photo = g.image || s?.image;
  openDialog(`${photo ? `<div class="pic"><img src="${esc(photo)}" alt="${g.image ? esc(g.n) : ''}"></div>` : ''}
    <div class="in"><button class="close" data-close aria-label="Fechar">×</button><h3>${esc(g.n)}</h3>
    ${g.description ? `<p>${esc(g.description)}</p>` : ''}
    <p>${esc(s ? s.n + ' · ' + s.m + ' min · ' + (s.from ? 'a partir de ' : '') + brl(s.p) : '')}</p>
    ${p ? `<p class="muted">Especialidade de ${esc(p.n)}</p>` : ''}
    <a class="btn" href="#agendar" data-svc="${s ? s.id : ''}" ${ok ? `data-pro="${p.id}"` : ''} data-close data-track="portfolio_quero">Agendar serviço</a></div>`);
});

/* ---------- casa ---------- */
$('aboutTxt').textContent = C.brand.about;
$('amen').innerHTML = [...(C.amenities || []), ...(C.contact.parking ? [{ n: 'Estacionamento', d: C.contact.parking }] : []), ...(C.contact.accessibility ? [{ n: 'Acessibilidade', d: C.contact.accessibility }] : [])]
  .map(a => `<li><b>${esc(a.n)}</b><span>${esc(a.d)}</span></li>`).join('');
const WK = C.brand.walk && C.brand.walk.images && C.brand.walk.images.length >= 2 ? C.brand.walk : null;
if (WK) {
  const pic = im => `<img src="${esc(im.src)}-1536.webp" srcset="${esc(im.src)}-900.webp 900w, ${esc(im.src)}-1536.webp 1536w" sizes="100vw" alt="" decoding="async" loading="lazy" style="object-position:${(im.pos || [.5, .5])[0] * 100}% ${(im.pos || [.5, .5])[1] * 100}%">`;
  [['walkExt', 0], ['walkInt', 1], ['walkChair', 2]].forEach(([id, i]) => {
    const im = WK.images[i], el = $(id);
    if (!im) { el.remove(); return; }
    el.innerHTML = pic(im);
  });
  $('walk').classList.add('photo');
  document.querySelector('.walk-tag').textContent = WK.label || 'Imagens demonstrativas';
  document.querySelector('.walk-tag').hidden = !WK.label && !C.demo;
} else {
  $('walkExt').innerHTML = A.storefront(C.brand.name);
  $('walkInt').innerHTML = A.interior();
  $('walkChair').remove();
}
const mq = C.services.map(s => `
  <span class="mq-item">${esc(s.n)} <i>${s.from ? 'a partir de ' : ''}${brl(s.p)}</i></span>
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
    <circle cx="5" cy="6" r="3"/><circle cx="5" cy="18" r="3"/><path d="M7.5 8 21 19M7.5 16 21 5"/>
  </svg>`).join('');
const mqTrack = $('marquee'), mqToggle = $('mqToggle');
mqTrack.innerHTML = `<div>${mq}</div><div aria-hidden="true">${mq}</div>`;
mqToggle.addEventListener('click', () => {
  const paused = mqTrack.classList.toggle('paused');
  mqToggle.setAttribute('aria-label', paused ? 'Retomar carrossel' : 'Pausar carrossel');
  mqToggle.classList.toggle('play', paused);
});

/* ---------- equipe ---------- */
const extra = (proId, key) => blocks.filter(b => b.pro === proId && b.day === key).map(b => [b.t, b.t + 30]);
let blocks = C.demo ? store.get('blocks', []) : [];
function proCard(p) {
  const first = p.services.includes('corte') ? 'corte' : p.services[0];
  const nx = S.nextFree(C, p.id, first, now(), 3, extra);
  return `<article class="pro">
    ${p.image ? `<div class="pic"><img src="${esc(p.image)}" alt="Foto de ${esc(p.n)}" loading="lazy"></div>` : ''}
    <div class="in">
      <h3>${esc(p.n)}</h3><span class="role">${esc(p.role)} · trabalha ${workDays(p)}</span>
      <p style="margin:0">${esc(p.bio)}</p>
      <div class="tags">${p.specialties.map(x => `<span>${esc(x)}</span>`).join('')}</div>
      ${p.instagram ? `<a href="https://instagram.com/${esc(p.instagram)}">Instagram @${esc(p.instagram)}</a>` : ''}
      <div class="next"><b>Próximos horários livres para ${esc(svcById(first).n.toLowerCase())}${C.demo ? ' (agenda fictícia)' : ''}</b>
        <div class="chips">${nx.length ? nx.map(x => `<a class="chip" href="#agendar" data-quick="${p.id}|${first}|${x.key}|${x.time}">${wdShort(x.date)} ${dShort(x.date)}, ${x.time}</a>`).join('') : '<span class="muted">Sem horários nos próximos dias</span>'}</div></div>
      <a class="btn sm" href="#agendar" data-pro="${p.id}">Agendar com ${esc(p.n)}</a>
    </div></article>`;
}
function renderTeam() { const h = C.team.map(proCard).join(''); $('homeTeam').innerHTML = h; $('teamAll').innerHTML = h; }
renderTeam();

/* ---------- avaliações ---------- */
(function () {
  const el = $('reviews'), items = r.items || [];
  if (items.length || r.rating) {
    el.innerHTML = `${r.rating ? `<p style="font-size:20px"><b>${String(r.rating).replace('.', ',')}</b> de 5 no Google, ${r.count} avaliações.</p>` : ''}
      <div class="svc-grid">${items.map(i => `<blockquote class="panel" style="margin:0"><p>"${esc(i.text)}"</p><footer class="note">${esc(i.author)} · ${esc(i.source || 'Google')}${i.date ? ' · ' + esc(i.date) : ''}</footer></blockquote>`).join('')}</div>
      ${r.googleUrl ? `<p style="margin-top:16px"><a class="btn ghost sm" href="${esc(r.googleUrl)}">Ver todas no Google</a></p>` : ''}`;
  } else el.closest('section').hidden = true;
})();

/* ---------- planos ---------- */
function planCard(p, withCta) {
  const s = svcById(p.serviceRef), loose = s.p * p.visits;
  return `<article class="plan${p.highlight ? ' hi' : ''}">
    <h3>${esc(p.n)}</h3><div class="pv">${brl(p.price)}<small>/mês</small></div>
    <ul>${p.includes.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
    <div class="cmp">Avulso: ${p.visits} × ${brl(s.p)} = ${brl(loose)}.<br>${loose > p.price ? `Usando as ${p.visits} visitas, você paga ${brl(loose - p.price)} a menos.` : 'Não sai mais barato que o avulso.'}</div>
    ${withCta ? `<a class="btn sm" ${wa(`Olá! Quero saber mais sobre o plano ${p.n} (${brl(p.price)}/mês).`, 'plano_interesse')}>Quero saber mais</a>` : ''}
  </article>`;
}
$('homePlans').innerHTML = C.plans.map(p => planCard(p, true)).join('');
$('plansAll').innerHTML = C.plans.map(p => planCard(p, true)).join('');
$('plansNote').textContent = (C.demo ? 'Planos e regras de exemplo. ' : '') + 'A adesão é combinada pelo WhatsApp. O site não faz cobrança.';
$('planRules').innerHTML = (C.planRules || []).map(x => `<li>${esc(x)}</li>`).join('');
$('sim').innerHTML = `<div><h3>Vale a pena para você?</h3>
  <label for="simPlan">Plano</label><select id="simPlan">${C.plans.map(p => `<option value="${p.id}">${esc(p.n)} (${brl(p.price)})</option>`).join('')}</select>
  <label for="simN">Quantas vezes por mês você vem?</label><input id="simN" type="number" inputmode="numeric" min="0" max="8" value="2"></div>
  <div class="out" id="simOut" aria-live="polite"></div>`;
function renderSim() {
  const p = C.plans.find(x => x.id === $('simPlan').value), s = svcById(p.serviceRef);
  const n = Math.max(0, Math.min(8, Math.round(+$('simN').value || 0)));
  const loose = n * s.p, plan = p.price + Math.max(0, n - p.visits) * s.p, diff = loose - plan, max = Math.max(loose, plan, 1);
  $('simOut').innerHTML = `<b>${diff > 0 ? `Compensa: ${brl(diff)} a menos por mês` : diff === 0 ? 'Sai igual' : `Não compensa: avulso sai ${brl(-diff)} mais barato`}</b>
    <div class="bars"><div><span>Avulso</span><i style="width:${loose / max * 100}%"></i><span>${brl(loose)}</span></div>
    <div class="p"><span>Plano</span><i style="width:${plan / max * 100}%"></i><span>${brl(plan)}</span></div></div>
    <p class="note" style="margin-top:10px">${n} × ${esc(s.n.toLowerCase())} a ${brl(s.p)}.${n > p.visits ? ` O plano cobre ${p.visits}; as outras ${n - p.visits} são pagas à parte.` : ''}</p>`;
}
$('simPlan').addEventListener('change', renderSim); $('simN').addEventListener('input', renderSim); renderSim();

/* ---------- loja ---------- */
const cart = {};
function prodCard(p) {
  const kit = !!p.items, sum = kit ? p.items.reduce((a, id) => a + prodById(id).p, 0) : 0;
  return `<article class="prod">
    <div class="art">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.n)}" loading="lazy">` : A.product(p.art, p.color, 'Ilustração: ' + p.n)}</div>
    <div class="in"><b>${esc(p.n)}</b>
      <span class="size">${kit ? p.items.map(id => prodById(id).n).join(' + ') : esc(p.size)}</span>
      <span class="use">${kit ? `Separado sai ${brl(sum)}. No kit, ${brl(sum - p.p)} a menos.` : esc(p.use)}</span>
      <div class="row"><span class="price">${brl(p.p)}</span><button class="btn sm" data-add="${p.id}" aria-label="Adicionar ${esc(p.n)} ao pedido">Adicionar</button></div></div></article>`;
}
const allProds = [...C.products, ...(C.kits || [])];
$('homeProds').innerHTML = C.products.slice(0, 4).map(prodCard).join('');
$('prodAll').innerHTML = allProds.map(prodCard).join('');
function renderCart() {
  const ids = Object.keys(cart).filter(k => cart[k] > 0);
  $('cart').innerHTML = ids.length ? ids.map(id => { const p = prodById(id); return `<li><span>${esc(p.n)}<br><span class="note">${brl(p.p)} cada</span></span><span class="qty"><button data-q="${id}" data-d="-1" aria-label="Tirar um ${esc(p.n)}">−</button><span aria-label="quantidade">${cart[id]}</span><button data-q="${id}" data-d="1" aria-label="Mais um ${esc(p.n)}">+</button></span></li>`; }).join('') : '<li class="muted">Seu pedido está vazio.</li>';
  const total = ids.reduce((a, id) => a + cart[id] * prodById(id).p, 0);
  $('tot').textContent = brl(total);
  const msg = `Olá! Quero reservar para retirar na barbearia:\n${ids.map(id => `• ${cart[id]}x ${prodById(id).n} (${brl(prodById(id).p * cart[id])})`).join('\n')}\nTotal: ${brl(total)}`;
  const btn = $('cartBtn');
  if (ids.length) {
    btn.removeAttribute('aria-disabled');
    if (C.demo) { btn.href = '#'; btn.dataset.msg = msg; btn.dataset.ev = 'loja_pedido'; }
    else { btn.href = 'https://wa.me/' + C.contact.whatsapp + '?text=' + encodeURIComponent(msg); btn.dataset.track = 'loja_pedido'; }
  } else { btn.setAttribute('aria-disabled', 'true'); btn.href = '#loja'; delete btn.dataset.msg; }
  snap();
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'), q = e.target.closest('[data-q]');
  if (a) { cart[a.dataset.add] = (cart[a.dataset.add] || 0) + 1; a.textContent = 'Adicionado ✓'; a.classList.remove('added'); void a.offsetWidth; a.classList.add('added'); setTimeout(() => { a.textContent = 'Adicionar'; }, 1200); track('loja_adicionar', { item: a.dataset.add }); renderCart(); }
  if (q) { cart[q.dataset.q] = Math.max(0, (cart[q.dataset.q] || 0) + Number(q.dataset.d)); renderCart(); }
});

/* ---------- contato ---------- */
function contactHtml() {
  const sp = upcomingSpecial();
  return `<div class="panel">
    <h3>Endereço</h3><p>${esc(addr())}<br>CEP ${esc(C.contact.address.zip)}</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px"><a class="btn sm" href="${mapsUrl()}" data-track="como_chegar">Como chegar</a><a class="btn sm ghost" ${wa('Olá! Vim pelo site.', 'whatsapp_contato')}>WhatsApp ${esc(C.contact.whatsappDisplay)}</a>${C.contact.instagram ? `<a class="btn sm ghost" href="https://instagram.com/${esc(C.contact.instagram)}">Instagram</a>` : ''}</div>
    <h3>Horário</h3><ul class="hrs">${hoursRows().map(r => `<li class="${r.today ? 'today' : ''}"><span>${r.label}${r.today ? ' (hoje)' : ''}</span><span>${r.txt}</span></li>`).join('')}</ul>
    ${sp.length ? `<p class="note" style="margin-top:10px"><b>Datas especiais:</b> ${sp.map(s => `${dShort(S.fromKey(s.date))} ${esc(s.name)}: ${s.hours ? hm(s.hours[0]) + ' às ' + hm(s.hours[1]) : 'fechado'}`).join(' · ')}</p>` : ''}
    <h3 style="margin-top:20px">Pagamento</h3><p>${esc(list(C.contact.payments || []))}.</p>
    ${C.contact.parking ? `<p><b>Estacionamento:</b> ${esc(C.contact.parking)}</p>` : ''}${C.contact.accessibility ? `<p><b>Acessibilidade:</b> ${esc(C.contact.accessibility)}</p>` : ''}
    ${C.demo ? '<p class="note">Endereço e telefone de exemplo.</p>' : ''}
  </div>
  <a class="map-card" href="${mapsUrl()}" aria-label="Abrir o endereço no Google Maps">${A.map()}${C.demo ? '<span class="demo-tag" style="position:absolute;left:12px;bottom:12px">Mapa ilustrativo</span>' : ''}</a>`;
}
$('homeContact').innerHTML = contactHtml(); $('contactAll').innerHTML = contactHtml();

/* ---------- FAQ ---------- */
$('faq').innerHTML = (C.faq || []).map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');

/* ============ AGENDAMENTO ============ */
const st = { order: 'svc', svc: null, pro: null, day: null, time: null, assigned: null, name: '', phone: '', obs: '', step: 0, sent: false };
const stepsFor = () => st.order === 'svc' ? ['svc', 'pro', 'when', 'data'] : ['pro', 'svc', 'when', 'data'];
const stepLabel = { svc: 'Serviço', pro: 'Barbeiro', when: 'Dia e horário', data: 'Seus dados' };
const cur = () => st.sent ? 'done' : stepsFor()[st.step];
const chosen = k => ({ svc: st.svc, pro: st.pro, when: st.time, data: st.sent })[k];

function maskPhone(v) { const d = digits(v).slice(0, 11); if (d.length <= 2) return d; if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`; if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`; return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; }

function renderSteps() {
  const s = stepsFor();
  $('steps').innerHTML = s.map((k, i) => `<li ${cur() === k ? 'aria-current="step"' : ''} class="${chosen(k) && cur() !== k ? 'done' : ''}">${stepLabel[k]}</li>`).join('');
}
function renderSum() {
  const s = svcById(st.svc), p = proById(st.assigned || st.pro);
  const d = st.day ? S.fromKey(st.day) : null;
  const end = s && st.time ? S.fmt(S.toMin(st.time) + s.m) : null;
  const rows = [
    ['svc', 'Serviço', s ? s.n : '—'],
    ['pro', 'Barbeiro', p ? p.n + (st.pro === 'any' ? ' (primeiro disponível)' : '') : st.pro === 'any' ? 'Primeiro disponível' : '—'],
    ['when', 'Data', d ? dLong(d) : '—'],
    ['when', 'Horário', st.time ? `${st.time} às ${end}` : '—'],
    [null, 'Duração', s ? s.m + ' min' : '—'],
    [null, 'Valor', s ? (s.from ? 'a partir de ' : '') + brl(s.p) : '—']
  ];
  $('sum').innerHTML = rows.map(([k, a, v]) => `<div><dt>${a}</dt><dd>${esc(v)}${k && chosen(k) && !st.sent && cur() !== k ? ` <button class="edit" data-goto="${k}" aria-label="Alterar ${a.toLowerCase()}">alterar</button>` : ''}</dd></div>`).join('');
  $('sumNote').textContent = C.demo ? 'Agenda fictícia: os horários ocupados são de exemplo e nenhuma reserva é criada.' : 'A confirmação do horário é feita pela barbearia pelo WhatsApp.';
}
function proOptions() {
  const list = st.svc ? S.prosFor(C, st.svc) : C.team;
  return `<h2 style="font-size:28px">Com quem?</h2>${st.svc ? `<p class="muted">Barbeiros que fazem ${esc(svcById(st.svc).n.toLowerCase())}.</p>` : ''}
    <div class="opts">${st.svc ? `<button class="opt" data-pick="pro" data-v="any" aria-pressed="${st.pro === 'any'}">Primeiro disponível<small>Quem estiver livre no horário</small></button>` : ''}
    ${list.map(p => `<button class="opt" data-pick="pro" data-v="${p.id}" aria-pressed="${st.pro === p.id}">${esc(p.n)}<small>${esc(p.specialties.slice(0, 2).join(', '))} · ${workDays(p)}</small></button>`).join('')}</div>`;
}
function svcOptions() {
  const list = st.pro && st.pro !== 'any' ? C.services.filter(s => proById(st.pro).services.includes(s.id)) : C.services;
  return `<h2 style="font-size:28px">Qual serviço?</h2>${st.pro && st.pro !== 'any' ? `<p class="muted">Serviços que ${esc(proById(st.pro).n)} faz.</p>` : ''}
    <div class="opts">${list.map(s => `<button class="opt" data-pick="svc" data-v="${s.id}" aria-pressed="${st.svc === s.id}">${esc(s.n)}<small>${s.m} min · ${s.from ? 'a partir de ' : ''}${brl(s.p)}</small></button>`).join('')}</div>`;
}
function whenOptions() {
  const ds = S.days(C, st.svc, st.pro, now(), extra);
  if (!st.day) { const f = ds.find(d => d.free > 0); st.day = f ? f.key : ds[0].key; }
  const day = ds.find(d => d.key === st.day) || ds[0];
  const sl = day.closed ? [] : S.slots(C, st.svc, st.pro, day.key, now(), extra);
  const free = sl.filter(x => x.state === 'livre').length;
  return `<h2 style="font-size:28px">Quando?</h2>
    <button class="btn sm ghost" data-first style="margin-bottom:14px">Primeiro horário disponível</button>
    <div class="days" role="group" aria-label="Dias">${ds.map(d => `<button class="opt" data-pick="day" data-v="${d.key}" aria-pressed="${d.key === st.day}" ${d.closed ? 'disabled' : ''}>${wdShort(d.date)}<small>${dShort(d.date)}</small><small>${d.closed ? (d.special || 'Fechado') : d.free ? d.free + ' livres' : 'Lotado'}</small></button>`).join('')}</div>
    <h3 style="margin-top:22px">${dLong(day.date)}${day.special ? ` · ${esc(day.special)}` : ''}</h3>
    ${day.closed ? '<p>Fechado neste dia.</p>' : `<div class="legend"><span class="l-free">Livre</span><span class="l-sel">Selecionado</span><span class="l-busy">Ocupado (riscado)</span></div>
    <p class="note">${free} horários livres para ${svcById(st.svc).m} min${C.demo ? ' (agenda fictícia)' : ''}. Só aparecem inícios em que o serviço inteiro cabe.</p>
    <div class="times">${sl.length ? sl.map(x => x.state === 'livre'
      ? `<button class="opt" data-pick="time" data-v="${x.time}" data-pro="${x.pro}" aria-pressed="${st.time === x.time}">${x.time}</button>`
      : `<button class="opt ${x.state === 'ocupado' ? 'busy' : 'past'}" disabled aria-label="${x.time} ${x.state === 'ocupado' ? 'ocupado' : 'indisponível'}">${x.time}<small>${x.state === 'ocupado' ? 'ocupado' : 'encerrado'}</small></button>`).join('') : '<p class="muted">Sem horários neste dia.</p>'}</div>`}`;
}
function dataForm() {
  const s = svcById(st.svc);
  return `<h2 style="font-size:28px">Seus dados</h2>
  <form id="bform" novalidate>
    <label for="bname">Nome</label><input id="bname" name="name" autocomplete="name" required value="${esc(st.name)}" aria-describedby="bnameErr"><div class="err" id="bnameErr"></div>
    <label for="bphone">WhatsApp com DDD</label><input id="bphone" name="tel" type="tel" inputmode="tel" autocomplete="tel" required value="${esc(st.phone)}" aria-describedby="bphoneHelp bphoneErr"><div class="note" id="bphoneHelp">Ex.: (79) 99999-9999</div><div class="err" id="bphoneErr"></div>
    <label for="bobs">Observação <span class="muted" style="font-weight:400">(opcional)</span></label><textarea id="bobs" rows="2" maxlength="200">${esc(st.obs)}</textarea>
    <p class="note" style="margin-top:12px">Usamos seu nome e WhatsApp só para combinar este atendimento.</p>
    <div class="notice"><b>Antes de enviar</b><ul style="margin:6px 0 0;padding-left:18px">${C.booking.rules.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <p class="note">O horário só fica garantido quando a barbearia confirmar pelo WhatsApp.</p>
    <div class="nav2"><button type="button" class="btn ghost" data-back>Voltar</button><button class="btn" type="submit">Preparar solicitação · ${s.from ? 'a partir de ' : ''}${brl(s.p)}</button></div>
  </form>`;
}
function doneView() {
  const s = svcById(st.svc), p = proById(st.assigned), d = S.fromKey(st.day);
  const msg = `Olá! Quero solicitar um horário:\n• ${s.n} (${s.m} min, ${s.from ? 'a partir de ' : ''}${brl(s.p)})\n• Barbeiro: ${p.n}\n• ${dLong(d)}, às ${st.time}\n• Nome: ${st.name}\n• WhatsApp: ${st.phone}${st.obs ? `\n• Obs.: ${st.obs}` : ''}`;
  return `<h2 style="font-size:28px">Solicitação pronta, ${esc(st.name.split(' ')[0])}</h2>
    <p>Envie pelo WhatsApp para a barbearia confirmar seu horário: <b>${esc(s.n)}</b> com <b>${esc(p.n)}</b>, ${esc(dLong(d))} às <b>${st.time}</b>.</p>
    <div class="notice">Ainda não é uma reserva. A barbearia responde confirmando ou sugerindo outro horário.</div>
    <a class="btn" ${wa(msg, 'agendamento_whatsapp')}>Solicitar agendamento pelo WhatsApp</a>
    <div class="nav2"><button class="btn ghost" data-edit>Corrigir dados</button><button class="btn ghost" data-restart>Começar de novo</button></div>`;
}
function renderBook() {
  renderSteps(); renderSum();
  const k = cur(); let h = '';
  if (k === 'done') h = doneView();
  else {
    if (st.step === 0) h += `<div class="start-by" role="group" aria-label="Começar por"><button class="chip" data-order="svc" aria-pressed="${st.order === 'svc'}">Começar pelo serviço</button><button class="chip" data-order="pro" aria-pressed="${st.order === 'pro'}">Começar pelo barbeiro</button></div>`;
    h += k === 'svc' ? svcOptions() : k === 'pro' ? proOptions() : k === 'when' ? whenOptions() : dataForm();
    if (k !== 'data') h += `<div class="nav2">${st.step ? '<button class="btn ghost" data-back>Voltar</button>' : '<span></span>'}<button class="btn" data-next ${chosen(k) ? '' : 'disabled'}>Continuar</button></div>`;
  }
  $('stepBox').innerHTML = h;
  if (k === 'data') bindForm();
  snap();
}
function bindForm() {
  const ph = $('bphone');
  ph.addEventListener('input', () => { const p = ph.selectionStart === ph.value.length; ph.value = maskPhone(ph.value); if (p) ph.selectionStart = ph.selectionEnd = ph.value.length; st.phone = ph.value; clr('bphone'); snap(); });
  $('bname').addEventListener('input', e => { st.name = e.target.value; clr('bname'); snap(); });
  $('bobs').addEventListener('input', e => { st.obs = e.target.value; snap(); });
  $('bform').addEventListener('submit', e => {
    e.preventDefault();
    const bad = [];
    if ($('bname').value.trim().length < 2) bad.push(['bname', 'Digite seu nome.']);
    if (![10, 11].includes(digits(ph.value).length)) bad.push(['bphone', 'Digite o WhatsApp com DDD, só números.']);
    bad.forEach(([id, m]) => { $(id).setAttribute('aria-invalid', 'true'); $(id + 'Err').textContent = m; });
    if (bad.length) { $(bad[0][0]).focus(); return; }
    // revalida o horário antes de seguir
    const ok = (st.pro === 'any' ? S.prosFor(C, st.svc) : [proById(st.pro)]).find(p => S.startState(C, p, st.day, S.toMin(st.time), svcById(st.svc).m, now(), extra) === 'livre');
    if (!ok) { st.time = null; st.assigned = null; st.step = stepsFor().indexOf('when'); renderBook(); $('stepBox').insertAdjacentHTML('afterbegin', '<p class="err" role="alert">Esse horário acabou de ficar indisponível. Escolha outro.</p>'); return; }
    st.assigned = ok.id; st.name = $('bname').value.trim(); st.obs = $('bobs').value.trim(); st.sent = true;
    track('agendamento_concluido_fluxo', { servico: st.svc });
    renderBook(); $('stepBox').focus();
  });
}
const clr = id => { $(id).removeAttribute('aria-invalid'); $(id + 'Err').textContent = ''; };
$('stepBox').tabIndex = -1;
$('stepBox').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || t.disabled) return;
  if (t.dataset.order) { st.order = t.dataset.order; st.svc = st.pro = null; reset('when'); renderBook(); return; }
  if (t.dataset.pick) {
    const k = t.dataset.pick, v = t.dataset.v;
    if (k === 'svc') { st.svc = v; if (st.pro && st.pro !== 'any' && !proById(st.pro).services.includes(v)) st.pro = null; reset('when'); if (st.step === 0) track('agendamento_inicio', { servico: v }); }
    if (k === 'pro') { st.pro = v; if (st.svc && v !== 'any' && !proById(v).services.includes(st.svc)) st.svc = null; reset('when'); if (st.step === 0) track('agendamento_inicio', { barbeiro: v }); }
    if (k === 'day') { st.day = v; st.time = null; st.assigned = null; }
    if (k === 'time') { st.time = v; st.assigned = t.dataset.pro; }
    renderBook(); return;
  }
  if (t.hasAttribute('data-first')) {
    const nx = st.pro === 'any' ? C.team.filter(p => p.services.includes(st.svc)).flatMap(p => S.nextFree(C, p.id, st.svc, now(), 1, extra).map(x => ({ ...x, pro: p.id }))).sort((a, b) => (a.key + a.time).localeCompare(b.key + b.time))[0]
      : S.nextFree(C, st.pro, st.svc, now(), 1, extra).map(x => ({ ...x, pro: st.pro }))[0];
    if (nx) { st.day = nx.key; st.time = nx.time; st.assigned = nx.pro; }
    renderBook(); return;
  }
  if (t.hasAttribute('data-next') && chosen(cur())) { st.step++; renderBook(); $('stepBox').focus(); }
  if (t.hasAttribute('data-back')) { st.step = Math.max(0, st.step - 1); renderBook(); }
  if (t.hasAttribute('data-edit')) { st.sent = false; st.step = 3; renderBook(); }
  if (t.hasAttribute('data-restart')) { Object.assign(st, { svc: null, pro: null, step: 0, sent: false }); reset('when'); renderBook(); }
});
function reset(k) { if (k === 'when') { st.day = null; st.time = null; st.assigned = null; } }
$('sum').addEventListener('click', e => { const b = e.target.closest('[data-goto]'); if (!b) return; st.step = stepsFor().indexOf(b.dataset.goto); renderBook(); });
// atalhos vindos de outras partes do site
document.addEventListener('click', e => {
  const s = e.target.closest('a[data-svc]'), p = e.target.closest('a[data-pro]'), q = e.target.closest('[data-quick]');
  if (q) { const [pro, svc, day, time] = q.dataset.quick.split('|'); Object.assign(st, { order: 'pro', pro, svc, day, time, assigned: pro, step: 3, sent: false }); track('agendamento_inicio', { origem: 'equipe_horario' }); renderBook(); return; }
  if (s && s.dataset.svc) {
    Object.assign(st, { order: 'svc', svc: s.dataset.svc, sent: false }); reset('when');
    if (s.dataset.pro) { st.pro = s.dataset.pro; st.step = 2; } else { if (st.pro && st.pro !== 'any' && !proById(st.pro).services.includes(st.svc)) st.pro = null; st.step = 1; }
    track('agendamento_inicio', { servico: st.svc }); renderBook(); if (dlg.open) dlg.close(); return;
  }
  if (p) { Object.assign(st, { order: 'pro', pro: p.dataset.pro, svc: null, step: 1, sent: false }); reset('when'); track('agendamento_inicio', { barbeiro: st.pro }); renderBook(); }
});

/* ============ APRESENTAÇÃO E PAINEL (demo) ============ */
const FONTS = { classic: 'Anton&family=Archivo:wght@400;600;700', premium: 'DM+Serif+Display&family=Manrope:wght@400;600;700', urban: 'Bebas+Neue&family=Space+Grotesk:wght@400;600;700' };
function applySkin(k) {
  document.documentElement.dataset.skin = k;
  $('font-css').href = 'https://fonts.googleapis.com/css2?family=' + FONTS[k] + '&display=swap';
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--band').trim();
}
applySkin(document.documentElement.dataset.skin || C.theme);
if (C.demo) {
  const skins = [['classic', 'Classic', ['#4e1515', '#f3ece1', '#8a5a2b', '#b0782f']], ['premium', 'Premium', ['#0b0a09', '#1b1816', '#6b4a2f', '#c8a46a']], ['urban', 'Urban', ['#1e2124', '#e4e2dd', '#6d6a64', '#ff5a1f']]];
  const drawSkins = () => { $('skins').innerHTML = skins.map(([k, n, c]) => `<button data-skin="${k}" aria-pressed="${document.documentElement.dataset.skin === k}"><span class="sw">${c.map(x => `<i style="background:${x}"></i>`).join('')}</span><b>${n}</b></button>`).join(''); };
  drawSkins();
  $('skins').addEventListener('click', e => { const b = e.target.closest('[data-skin]'); if (!b) return; applySkin(b.dataset.skin); store.set('skin', b.dataset.skin); try { localStorage.setItem('nn_skin', b.dataset.skin); } catch (err) {} drawSkins(); });
  $('tiers').innerHTML = [
    ['Essencial', 'Disponível neste modelo', ['Site com a marca da barbearia', 'Serviços, preços e guia de estilos', 'Equipe e contato', 'Solicitação de horário pelo WhatsApp']],
    ['Profissional', 'Fase P2: precisa de servidor', ['Agenda real com confirmação automática', 'Painel do barbeiro com login', 'Bloqueios, folgas e cancelamentos', 'Gestão de serviços e equipe']],
    ['Premium', 'Fase P3: precisa de integrações', ['Assinaturas com cobrança recorrente', 'Loja com pedidos e estoque', 'Lembretes automáticos', 'Relatórios de ocupação e receita']]
  ].map(([n, s, l]) => `<article><h3>${n}</h3><p class="note">${s}</p><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></article>`).join('');

  // Painel (maquete)
  const pst = { pro: C.team[0].id, day: null };
  window.renderPanel = function () {
    const ds = S.days(C, null, null, now()).filter(d => !d.closed);
    if (!pst.day || !ds.some(d => d.key === pst.day)) pst.day = ds[0].key;
    $('pBar').innerHTML = C.team.map(p => `<option value="${p.id}" ${p.id === pst.pro ? 'selected' : ''}>${esc(p.n)}</option>`).join('');
    $('pDay').innerHTML = ds.map(d => `<option value="${d.key}" ${d.key === pst.day ? 'selected' : ''}>${wdShort(d.date)} ${dShort(d.date)}${d.special ? ' · ' + d.special : ''}</option>`).join('');
    const p = proById(pst.pro), date = S.fromKey(pst.day), hrs = S.proHours(C, p, date);
    if (!hrs) { $('pStats').innerHTML = ''; $('pList').innerHTML = `<li><span></span><span class="muted">${esc(p.n)} não trabalha neste dia.</span><span></span></li>`; return; }
    const busy = S.demoBusy(C, p, pst.day), brk = (p.breaks || []).map(b => [S.toMin(b[0]), S.toMin(b[1])]);
    const rows = []; let booked = 0, blocked = 0;
    for (let t = hrs[0]; t < hrs[1]; t += 30) {
      const b = busy.find(x => t >= x[0] && t < x[1]), k = brk.find(x => t >= x[0] && t < x[1]), bl = blocks.some(x => x.pro === p.id && x.day === pst.day && x.t === t);
      if (b) { booked++; rows.push(`<li class="bk"><span class="t">${S.fmt(t)}</span><span>${b[0] === t ? 'Cliente fictício' : 'continuação'}</span><span class="note">agendado</span></li>`); }
      else if (k) rows.push(`<li class="bl"><span class="t">${S.fmt(t)}</span><span>Intervalo</span><span></span></li>`);
      else if (bl) { blocked++; rows.push(`<li class="bl"><span class="t">${S.fmt(t)}</span><span>Bloqueado</span><button class="btn sm ghost" data-unblock="${t}">Liberar</button></li>`); }
      else rows.push(`<li><span class="t">${S.fmt(t)}</span><span class="muted">Livre</span><button class="btn sm ghost" data-block="${t}">Bloquear</button></li>`);
    }
    const total = (hrs[1] - hrs[0]) / 30 - brk.reduce((a, x) => a + (x[1] - x[0]) / 30, 0);
    $('pStats').innerHTML = [['Meia-horas agendadas', booked], ['Ocupação', Math.round(booked / Math.max(total, 1) * 100) + '%'], ['Bloqueadas', blocked], ['Livres', total - booked - blocked]].map(([a, v]) => `<div><b>${v}</b>${a}</div>`).join('');
    $('pList').innerHTML = rows.join('');
  };
  $('pBar').addEventListener('change', e => { pst.pro = e.target.value; renderPanel(); });
  $('pDay').addEventListener('change', e => { pst.day = e.target.value; renderPanel(); });
  $('pList').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.block) blocks.push({ pro: pst.pro, day: pst.day, t: +b.dataset.block });
    if (b.dataset.unblock) blocks = blocks.filter(x => !(x.pro === pst.pro && x.day === pst.day && x.t === +b.dataset.unblock));
    store.set('blocks', blocks); renderPanel(); renderTeam();
  });
}

/* ---------- dados estruturados (só para clientes reais) ---------- */
if (!C.demo) {
  const a = C.contact.address, map = { 0: 'Sunday', 1: 'Monday', 2: 'Tuesday', 3: 'Wednesday', 4: 'Thursday', 5: 'Friday', 6: 'Saturday' };
  const ld = { '@context': 'https://schema.org', '@type': 'HairSalon', name: C.brand.name, telephone: '+' + C.contact.whatsapp, url: location.origin + location.pathname,
    address: { '@type': 'PostalAddress', streetAddress: a.street, addressLocality: a.city, addressRegion: a.state, postalCode: a.zip, addressCountry: 'BR' },
    openingHoursSpecification: Object.entries(C.hours).filter(([, h]) => h).map(([d, h]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: map[d], opens: h[0], closes: h[1] })) };
  if (r.rating && r.count) ld.aggregateRating = { '@type': 'AggregateRating', ratingValue: r.rating, reviewCount: r.count };
  const sc = document.createElement('script'); sc.type = 'application/ld+json'; sc.textContent = JSON.stringify(ld); document.head.appendChild(sc);
}

/* ---------- rotas ---------- */
function route() {
  const h = location.hash.slice(1), k = pages.includes(h) ? h : 'inicio';
  document.querySelectorAll('[data-page]').forEach(s => { s.hidden = s.dataset.page !== k; });
  document.querySelectorAll('#menu a').forEach(a => a.dataset.k === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.querySelector('.dock').hidden = k === 'agendar';
  if (k === 'agendar') renderBook();
  if (k === 'painel' && window.renderPanel) renderPanel();
  if (k === 'equipe') renderTeam();
  const titles = { inicio: '', servicos: 'Serviços e preços', portfolio: 'Guia de estilos', equipe: 'Equipe', agendar: 'Agendar horário', planos: 'Planos', loja: 'Loja', contato: 'Contato', apresentacao: 'Apresentação', painel: 'Painel' };
  document.title = titles[k] ? `${titles[k]} | ${C.brand.name}` : `${C.brand.name} | ${C.brand.kind} em ${C.brand.city} com agendamento online`;
  window.scrollTo(0, 0);
  track('pagina', { pagina: k });
}
addEventListener('hashchange', route);

/* ---------- animação de entrada ---------- */
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));
} else document.querySelectorAll('.rv').forEach(el => el.classList.add('in'));

/* ---------- estado preservado quando a página recarrega ---------- */
function snap() { window.claude?.hot?.snapshot?.(() => ({ st, cart })); }
function start(d) {
  if (d && d.st) Object.assign(st, d.st);
  if (d && d.cart) Object.assign(cart, d.cart);
  renderCart(); route();
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
