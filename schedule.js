/*
 * Regras da agenda (funções puras, sem tocar na página).
 * Usadas pelo site e pelos testes em tests/agenda.test.mjs.
 *
 * No modo demo, a ocupação vem de demoBusy(): uma agenda fictícia e fixa.
 * Com backend real (fase P2), basta trocar demoBusy() pela lista de reservas do servidor,
 * que também precisa revalidar o horário antes de gravar.
 */
(function (root) {
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const fmt = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

  // "Agora" no fuso da barbearia, como uma data local com os mesmos números.
  function nowIn(tz, base) {
    const d = base || new Date();
    try {
      const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
        .formatToParts(d).map(x => [x.type, x.value]));
      return new Date(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
    } catch (e) { return d; }
  }

  function special(cfg, key) { return (cfg.specialDays || []).find(s => s.date === key) || null; }

  // Horário da casa no dia: [abre, fecha] em minutos, ou null se fechado.
  function shopHours(cfg, date) {
    const sp = special(cfg, dayKey(date));
    const h = sp ? sp.hours : cfg.hours[date.getDay()];
    return h ? [toMin(h[0]), toMin(h[1])] : null;
  }

  // Horário do profissional no dia, limitado ao horário da casa.
  function proHours(cfg, pro, date) {
    const shop = shopHours(cfg, date); if (!shop) return null;
    const own = pro.schedule ? pro.schedule[date.getDay()] : [fmt(shop[0]), fmt(shop[1])];
    if (!own) return null;
    const a = Math.max(shop[0], toMin(own[0])), b = Math.min(shop[1], toMin(own[1]));
    return a < b ? [a, b] : null;
  }

  // Gerador determinístico para a agenda fictícia.
  function seeded(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296; }

  // Agenda fictícia: cerca de um terço do dia já ocupado, sempre igual para o mesmo dia.
  function demoBusy(cfg, pro, key) {
    const hrs = proHours(cfg, pro, fromKey(key)); if (!hrs) return [];
    const rnd = seeded(pro.id + key), out = [];
    for (let t = hrs[0]; t < hrs[1]; t += 30) {
      if (rnd() < 0.3) { const len = rnd() < 0.5 ? 30 : 60; out.push([t, Math.min(t + len, hrs[1])]); t += len - 30; }
    }
    return out;
  }

  const overlaps = (a, b) => a[0] < b[1] && b[0] < a[1];

  // Situação de um início de atendimento para um profissional.
  // Devolve 'livre' | 'passado' | 'fora' (fora do expediente ou não cabe) | 'ocupado'
  function startState(cfg, pro, key, start, dur, now, extra) {
    const date = fromKey(key), hrs = proHours(cfg, pro, date);
    if (!hrs) return 'fora';
    const min = (cfg.booking && cfg.booking.minAdvanceMinutes) || 0;
    const limit = new Date(now.getTime() + min * 60000);
    const at = new Date(date); at.setHours(0, start, 0, 0);
    if (at < limit) return 'passado';
    const iv = [start, start + dur];
    if (iv[0] < hrs[0] || iv[1] > hrs[1]) return 'fora';
    const busy = [...(pro.breaks || []).map(b => [toMin(b[0]), toMin(b[1])]), ...demoBusy(cfg, pro, key), ...((extra && extra(pro.id, key)) || [])];
    return busy.some(b => overlaps(iv, b)) ? 'ocupado' : 'livre';
  }

  const prosFor = (cfg, serviceId) => cfg.team.filter(p => p.services.includes(serviceId));

  // Lista de horários de um dia para um serviço. proId = id ou 'any' (primeiro disponível).
  function slots(cfg, serviceId, proId, key, now, extra) {
    const svc = cfg.services.find(s => s.id === serviceId);
    const pros = proId === 'any' ? prosFor(cfg, serviceId) : cfg.team.filter(p => p.id === proId);
    const shop = shopHours(cfg, fromKey(key));
    if (!svc || !shop || !pros.length) return [];
    const step = (cfg.booking && cfg.booking.stepMinutes) || 30, out = [];
    for (let t = shop[0]; t + svc.m <= shop[1]; t += step) {
      const states = pros.map(p => ({ p, s: startState(cfg, p, key, t, svc.m, now, extra) }));
      const free = states.find(x => x.s === 'livre');
      if (free) out.push({ t, time: fmt(t), state: 'livre', pro: free.p.id });
      else if (states.some(x => x.s === 'ocupado')) out.push({ t, time: fmt(t), state: 'ocupado' });
      else if (states.some(x => x.s === 'passado')) out.push({ t, time: fmt(t), state: 'passado' });
      // 'fora' não aparece: o profissional não trabalha nesse horário.
    }
    return out;
  }

  // Próximos dias com a quantidade de horários livres.
  function days(cfg, serviceId, proId, now, extra) {
    const out = [], n = (cfg.booking && cfg.booking.daysAhead) || 14;
    const d = new Date(now); d.setHours(0, 0, 0, 0);
    for (let i = 0; i < n; i++) {
      const key = dayKey(d), sp = special(cfg, key), open = shopHours(cfg, d);
      const free = open && serviceId ? slots(cfg, serviceId, proId, key, now, extra).filter(s => s.state === 'livre').length : 0;
      out.push({ key, date: new Date(d), closed: !open, special: sp ? sp.name : null, free });
      d.setDate(d.getDate() + 1);
    }
    return out;
  }

  // Primeiros horários livres de um profissional (para os cartões da equipe).
  function nextFree(cfg, proId, serviceId, now, count, extra) {
    const out = [];
    for (const d of days(cfg, serviceId, proId, now, extra)) {
      if (d.closed) continue;
      for (const s of slots(cfg, serviceId, proId, d.key, now, extra)) {
        if (s.state === 'livre') { out.push({ key: d.key, date: d.date, time: s.time }); if (out.length >= count) return out; }
      }
    }
    return out;
  }

  root.Schedule = { toMin, fmt, dayKey, fromKey, nowIn, shopHours, proHours, demoBusy, startState, slots, days, nextFree, prosFor, special };
})(typeof window !== 'undefined' ? window : globalThis);
