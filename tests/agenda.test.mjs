// Testes da lógica da agenda. Rode com: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = { window: {}, Intl, Date, Math, Object, String, Number };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../config.js', import.meta.url), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(new URL('../schedule.js', import.meta.url), 'utf8'), ctx);
const cfg = ctx.window.CONFIG, S = ctx.window.Schedule;
const at = (y, mo, d, h = 0, mi = 0) => new Date(y, mo - 1, d, h, mi);
const plain = x => JSON.parse(JSON.stringify(x));
const svc = id => cfg.services.find(s => s.id === id);

test('sábado fecha às 17h e domingo é fechado', () => {
  assert.deepEqual(plain(S.shopHours(cfg, at(2026, 12, 19))), [480, 1020]);
  assert.equal(S.shopHours(cfg, at(2026, 12, 20)), null);
});

test('feriado fecha e véspera tem horário especial', () => {
  assert.equal(S.shopHours(cfg, at(2026, 12, 25)), null);
  assert.deepEqual(plain(S.shopHours(cfg, at(2026, 12, 24))), [480, 840]);
});

test('nenhum horário livre termina depois do expediente do profissional', () => {
  const now = at(2026, 12, 18, 7, 0);
  for (const pro of cfg.team) for (const s of cfg.services) {
    if (!pro.services.includes(s.id)) continue;
    for (const d of S.days(cfg, s.id, pro.id, now)) {
      const hrs = S.proHours(cfg, pro, d.date);
      for (const sl of S.slots(cfg, s.id, pro.id, d.key, now).filter(x => x.state === 'livre')) {
        assert.ok(hrs, `${pro.id} não trabalha em ${d.key}`);
        assert.ok(sl.t >= hrs[0] && sl.t + s.m <= hrs[1], `${pro.id} ${s.id} ${d.key} ${sl.time}`);
      }
    }
  }
});

test('horário livre não cruza intervalo de almoço nem agenda ocupada', () => {
  const now = at(2026, 12, 18, 7, 0), pro = cfg.team.find(p => p.id === 'rafael');
  for (const d of S.days(cfg, 'combo', 'rafael', now)) {
    const busy = [...pro.breaks.map(b => [S.toMin(b[0]), S.toMin(b[1])]), ...S.demoBusy(cfg, pro, d.key)];
    for (const sl of S.slots(cfg, 'combo', 'rafael', d.key, now).filter(x => x.state === 'livre')) {
      const iv = [sl.t, sl.t + svc('combo').m];
      assert.ok(!busy.some(b => iv[0] < b[1] && b[0] < iv[1]), `${d.key} ${sl.time}`);
    }
  }
});

test('respeita a antecedência mínima', () => {
  const now = at(2026, 12, 18, 14, 10);
  const free = S.slots(cfg, 'corte', 'any', '2026-12-18', now).filter(x => x.state === 'livre');
  assert.ok(free.every(x => x.t >= 15 * 60 + 10), free.map(x => x.time).join(','));
});

test('profissional sem o serviço não aparece e folga não tem horário', () => {
  assert.deepEqual(plain(S.prosFor(cfg, 'luzes').map(p => p.id)), ['felipe']);
  assert.deepEqual(plain(S.slots(cfg, 'corte', 'rafael', '2026-12-21', at(2026, 12, 18))), []); // segunda: folga do Rafael
});

test('"primeiro disponível" devolve um profissional que faz o serviço', () => {
  const now = at(2026, 12, 18, 7, 0);
  for (const sl of S.slots(cfg, 'barba', 'any', '2026-12-22', now).filter(x => x.state === 'livre'))
    assert.ok(['eduardo', 'felipe'].includes(sl.pro));
});

test('preços de combo e kit só mostram economia real', () => {
  const combo = svc('combo'), sum = combo.combo.reduce((a, id) => a + svc(id).p, 0);
  assert.ok(sum > combo.p);
  for (const k of cfg.kits) assert.ok(k.items.reduce((a, id) => a + cfg.products.find(p => p.id === id).p, 0) > k.p);
});
