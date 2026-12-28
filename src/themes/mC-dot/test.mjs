import test from 'node:test'; import assert from 'node:assert/strict'; import { load } from '../../../scripts/lib.mjs';
const { m, t, MA } = load('mC-dot');
const near = (a, b, e, msg) => assert.ok(Math.abs(a - b) <= e, `${msg}: ${a} ≠ ${b}`);
const len = v => Math.hypot(v[0], v[1]), ip = (a, b) => (len(a) ** 2 + len(b) ** 2 - len([b[0] - a[0], b[1] - a[1]]) ** 2) / 2; // 余弦定理：3辺の長さだけから内積を出す
/** b に最も近い、直線 O+c(a/|a|) 上の点の c（三分探索） */
const foot = (a, b) => { const L = len(a), d = c => Math.hypot(b[0] - c * a[0] / L, b[1] - c * a[1] / L); let l = -20, h = 20; for (let i = 0; i < 90; i++) { const x = l + (h - l) / 3, y = h - (h - l) / 3; d(x) < d(y) ? h = y : l = x; } return (l + h) / 2; };
const all = f => { for (const dir of ['tilt', 'flat']) for (const k of MA.range(1, 5, .5)) { for (const r of MA.range(0, 5, .5)) for (const th of MA.range(0, 180, 5)) f(m.polar(dir, k, r, th), { dir, k, r, th }); for (const p of MA.range(-4, 4, .5)) for (const h of MA.range(-4, 4, .5)) f(m.at(dir, k, p, h), { dir, k, p, h }); } };
test('内積：影×|a|・成分・余弦定理が一致（全目盛り）', () => all((q, s) => {
  const at = JSON.stringify(s), v = ip(q.a, q.b); near(q.dot, v, 1e-9, at); near(q.comp, v, 1e-9, at); near(len(q.a), s.k, 1e-12, at);
  near(Math.sign(q.p) * len(q.H) * len(q.a), v, 1e-9, '影の長さ×|a| ' + at);
  if (s.r !== undefined) { near(len(q.b), s.r, 1e-12, at); near(q.dot, s.k * s.r * Math.cos(s.th * Math.PI / 180), 1e-9, at); if (s.r) near(q.th, s.th, 1e-9, at); }
}));
test('正射影：最も近い点の探索と一致', () => { for (const dir of ['tilt', 'flat']) for (const r of [0, 1, 2.5, 5]) for (const th of MA.range(0, 180, 15)) { const q = m.polar(dir, 3, r, th), c = foot(q.a, q.b); near(q.p, c, 1e-6, `${dir} ${r} ${th}`); near(q.H[0], c * q.a[0] / 3, 1e-6, 'H'); near(q.H[1], c * q.a[1] / 3, 1e-6, 'H'); } });
test('場合分け：角の大小と符号。零ベクトルは角なし', () => all((q, s) => {
  if (s.r === 0 || (s.p === 0 && s.h === 0)) { assert.equal(q.kind, 3); assert.equal(q.th, null); assert.equal(q.dot, 0); return; }
  const hyp2 = len([q.b[0] - q.a[0], q.b[1] - q.a[1]]) ** 2, d = len(q.a) ** 2 + len(q.b) ** 2 - hyp2; // 三平方の定理との大小
  assert.equal(q.kind, Math.abs(d) < 1e-9 ? 1 : d > 0 ? 0 : 2, JSON.stringify(s));
}));
test('垂線の上で動かしても内積は一定、a の向きを変えても一定', () => { for (const p of MA.range(-4, 4, .5)) for (const h of MA.range(-4, 4, .5)) for (const dir of ['tilt', 'flat']) { const q = m.at(dir, 3.5, p, h), o = m.at('flat', 3.5, p, 0); near(ip(q.a, q.b), ip(o.a, o.b), 1e-9, `${p} ${h}`); } });
test('ドラッグ：図の点から操作の値へ戻せる', () => { for (const mode of ['polar', 'perp']) for (const dir of ['tilt', 'flat']) for (const x of t.params.find(q => q.key === (mode === 'polar' ? 'th' : 't')) && [-1, 0, 2]) { const s = { ...MA.initState(t), mode, dir, p: 2, th: 60 + 30 * x, t: x }, h = t.plots.find(q => q.when(s)).handles(s).find(q => q.name === 'bの終点'), n = MA.fix(t, { ...s, ...h.move(h.x, h.y, s) }); for (const k of ['th', 'r', 't', 'p']) assert.equal(n[k], s[k], `${mode} ${k}`); } });
/* 表の値：文字列から数を読み、座標の作図（終点と垂線の足）から別に出した値と比べる */
const val = x => { const m = String(x).replace(/\$/g, '').replace(/\\textcolor\{[^}]*\}/g, '').match(/-?\d+(\.\d+)?(?=(\\cdots)?(\^\\circ)?$)/); return [+m[0], /cdots/.test(x)]; };
/** 「…」つきは切り捨て、ないものはちょうどの値 */
const same = (x, v, w) => { const [n, cut] = val(x); if (!cut) near(n, v, 1e-8, w); else assert.ok(Math.abs(v) >= Math.abs(n) - 1e-9 && Math.abs(v) - Math.abs(n) < .01 && Math.sign(v) * Math.sign(n) >= 0, `${w}: ${x} と ${v}`); };
test('表（角と大きさ）：定義の式と |a|×OH の値、結論の場合分け（全目盛り）', () => { const P = Object.fromEntries(t.params.map(p => [p.key, p])), all = k => MA.range(P[k].min, P[k].max, P[k].step); let kinds = new Set();
  for (const k of all('k')) for (const r of all('r')) for (const th of all('th')) { const w = `${k},${r},${th}`, d = t.table({ mode: 'polar', k, r, th }, () => true), a = [k, 0], b = [r * Math.cos(th * Math.PI / 180), r * Math.sin(th * Math.PI / 180)], c = foot(a, b), v = ip(a, b);
    same(d.rows[0][1].value, Math.abs(v) < 1e-9 ? 0 : v, w); if (Math.abs(c * 100 - Math.round(c * 100)) > 1e-4) same(d.rows[1][0].split('=')[1], Math.abs(c), w); else near(val(d.rows[1][0].split('=')[1])[0], Math.abs(c), 1e-5, w);
    same(d.rows[1][1].value, Math.abs(v) < 1e-9 ? 0 : Math.abs(v), w); const g = th < 90 ? 0 : th > 90 ? 2 : 1; kinds.add(g); assert.ok(d.note.startsWith(['同じ値', 'どちらも', '符号だけが逆'][g]), w); assert.equal(t.table({ mode: 'polar', k, r, th }, x => x === 'def').note, '', '押す前に結論を出さない'); }
  assert.equal(kinds.size, 3); });
test('表（垂線の上）：b と OH の内積は、t の全目盛りで同じ値。大きさと角も一致', () => { const P = Object.fromEntries(t.params.map(p => [p.key, p])), all = k => MA.range(P[k].min, P[k].max, P[k].step);
  for (const p of all('p')) { const seen = new Set(); for (const h of all('t')) { const w = `${p},${h}`, d = t.table({ mode: 'perp', p, t: h, k: 2 }, () => true), a = [5, 0], b = [p, h], v = ip(a, b); seen.add(d.rows[0][3].value); seen.add(d.rows[1][3].value); same(d.rows[0][3].value, Math.abs(v) < 1e-9 ? 0 : v, w); same(d.rows[0][1], len(b), w);
      if (len(b)) same(d.rows[0][2], Math.acos(p / len(b)) * 180 / Math.PI, w); else assert.equal(d.rows[0][2], '決まらない'); } assert.equal(seen.size, 1, `p=${p}`); } });
test('練習1 大きさ6と5、120°', () => { const a = [6, 0], b = [-2.5, 5 * Math.sqrt(3) / 2]; near(len(b), 5, 1e-12, '|b|'); near(foot(a, b), -5 / 2, 1e-6, '影'); near(ip(a, b), -15, 1e-9, '内積'); });
test('練習2 なす角45°', () => { near(Math.atan2(3, 1) - Math.atan2(1, 2), Math.PI / 4, 1e-12, '偏角の差'); near(ip([2, 1], [1, 3]), 5, 1e-9, '内積'); });
test('練習3 平行と垂直に分ける', () => { const a = [2, -1], b = [7, 4], c = foot(a, b) / len(a); near(c * 2, 4, 1e-6, 'x'); near(-c, -2, 1e-6, 'y'); assert.deepEqual([4 + 3, -2 + 6], b); near(len([2 - 3, -1 - 6]) ** 2, 5 + 45, 1e-9, '三平方で垂直'); });
test('練習4 鈍角の範囲', () => { const ang = x => { let d = Math.abs(Math.atan2(-2, x) - Math.atan2(3, 1)) * 180 / Math.PI; return d > 180 ? 360 - d : d; };
  for (let i = -120; i <= 120; i++) { const x = i / 12, T = ang(x); assert.equal(T > 90 + 1e-9 && T < 180 - 1e-9, x < 6 && i !== -8, `x=${x} θ=${T}`); } near(ang(-2 / 3), 180, 1e-9, 'x=-2/3'); });
test('練習5 内積20で最小の大きさ', () => { let best = [Infinity]; for (let i = -4000; i <= 4000; i++) { const x = i / 200, y = 20 - 3 * x, L = Math.hypot(x, y); if (L < best[0]) best = [L, x, y]; } near(best[1], 6, 1e-9, 'x'); near(best[2], 2, 1e-9, 'y'); near(best[0], 2 * Math.sqrt(10), 1e-9, '大きさ'); near(ip([3, 1], [6, 2]), 20, 1e-9, '内積'); });
/* 段階：説明の文が、図の長さの関係と合っているか */
const PR = Object.fromEntries(t.params.map(p => [p.key, p])), every = k => MA.range(PR[k].min, PR[k].max, PR[k].step), I0 = MA.initState(t), cap = (s, i) => MA.stepsOf(PR.st, { ...I0, ...s })[i];
test('段階（長さ）：|b|cosθ と OH の関係が、角の場合ごとに正しい', () => { for (const r of every('r')) for (const th of every('th')) { const q = m.polar('flat', 5, r, th), OH = Math.hypot(...q.H), bc = ip([1, 0], q.b), one = cap({ th, r }, 1), two = cap({ th, r }, 2); // |b|cosθ は、a の向きの大きさ1のベクトルとの内積
  if (th < 90) { near(bc, OH, 1e-9, th); assert.match(two, /=\|\\vec\{a\}\|\\times \\mathrm\{OH\}/); } else if (th > 90) { near(bc, -OH, 1e-9, th); assert.match(one, /=-/); assert.match(two, /=-\|\\vec\{a\}\|\\times \\mathrm\{OH\}/); } else { near(OH, 0, 1e-9, th); assert.match(two, /=0/); }
  if (th > 0 && th < 180 && th !== 90) near(r * r, OH * OH + q.b[1] ** 2, 1e-9, '直角三角形'); } });
test('段階（成分）：点 B の全部の位置で、余弦定理・三平方・成分の式が、測った角から求めた内積と一致。三角形はつぶれない', () => { for (const x of every('b1')) for (const y of every('b2')) { const s = { ...I0, mode: 'comp', st: 5, b1: x, b2: y }, a = [5, 1], b = [x, y], w = Math.atan2(y, x) - Math.atan2(1, 5), v = Math.sqrt(26) * Math.hypot(x, y) * Math.cos(w), d = t.table(s, () => true), n = z => +z.replace(/\$/g, '');
  assert.ok(w > .05 && w < Math.PI - .05, `${b}`); near(v, ip(a, b), 1e-9, '余弦定理'); near(n(d.rows[0][1].value), v, 1e-9, '3辺'); near(n(d.rows[1][1].value), v, 1e-9, '成分');
  const [p, q, r] = d.rows[0][0].match(/\d+/g).map(Number); near(p, len(a) ** 2, 1e-9, 'OA²'); near(q, len(b) ** 2, 1e-9, 'OB²'); near(r, len([x - 5, y - 1]) ** 2, 1e-9, 'AB²'); assert.equal(/水平/.test(cap(s, 4)), y === 1); } });
test('段階の途中（0.1きざみ）と全部の目盛りで図がかける。答えの表は最後の段階だけ', () => { const go = (s, i) => { const g = MA.render(t, i, MA.fix(t, { ...I0, ...s }), 520, 340, 17); assert.doesNotMatch(g.svg(), /NaN|undefined/); };
  for (const st of MA.range(0, 2, .1)) for (const th of every('th')) for (const r of [2, 3.5, 5]) for (const k of [2, 5]) go({ st, th, r, k }, 0); for (const st of MA.range(0, 5, .1)) for (const b1 of every('b1')) for (const b2 of every('b2')) go({ mode: 'comp', st, b1, b2 }, 1);
  for (const st of [0, 1, 1.9]) assert.equal(t.table({ ...I0, st }, () => true), null); for (const st of [0, 4, 4.9]) assert.equal(t.table({ ...I0, mode: 'comp', st }, () => true), null); });
