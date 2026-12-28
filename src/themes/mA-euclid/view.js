(() => {
const { C, prog, clamp } = MA, M = MA.math['mA-euclid'];
const PAL = [C.main, C.max, C.min, C.sub, C.gold, C.accent], col = i => i < 0 ? C.ink : PAL[i % PAL.length];
const G = s => { const p = M.plan(s.a, s.b), L = M.steps(s.a, s.b); return { ...p, L, g: L[p.n - 1].b }; };
const eq = d => `$\{${d.a}=${d.b}\\times${d.q}${d.r ? `+${d.r}` : ''}}$`;
const STEPS = s => { const { L, n, ends, g } = G(s), one = i => { const d = L[i]; return `${i ? `残りは $${d.a}$ と $${d.b}$ の長方形。` : ''}1辺 $${d.b}$ の正方形が $${d.q}$ 枚とれて、${d.r ? `$${d.r}$ が残る` : '残りはない'}。${eq(d)}`; };
  return [`横 $${s.a}$、縦 $${s.b}$ の長方形から、できるだけ大きい正方形を切り取っていく。`,
    ...ends.map((e, i) => i < 2 || n === 3 ? one(i) : `同じことを、残りがなくなるまでくり返す。最後の正方形の1辺は $${g}$`),
    n === 1 ? `1辺 $${g}$ の正方形で全体をしきつめられた。$${g}$ は $${s.a}$ と $${s.b}$ の公約数。` : `1辺 $${g}$ の正方形は、1つ前の正方形にもぴったり並ぶ。さかのぼると全体に並ぶので、$${g}$ は $${s.a}$ と $${s.b}$ の公約数。`,
    `ほかの公約数を $d$ とする。$${s.a}$ と $${s.b}$ が $d$ の倍数なら、${n > 1 ? `余りも順に $d$ の倍数。最後の ` : ''}$${g}$ も $d$ の倍数だから、$d\\leqq${g}$`]; };
MA.define({
  id: 'mA-euclid', subject: 'A', unit: '数学と人間の活動',
  title: 'ユークリッドの互除法',
  lead: '長方形から<b>できるだけ大きい正方形</b>を切り取り続けると、最後の正方形の1辺が最大公約数になる。その理由を、しきつめと余りで確かめる。',
  problem: '$a\\geqq b$ である自然数 $a,\\ b$ に対し、横 $a$、縦 $b$ の長方形から最大の正方形を切り取り続ける。残りがなくなるとき、最後の正方形の1辺の長さを求めよ。',
  vary: '$a$（横の長さ）と $b$（縦の長さ）',
  params: [
    { key: 'st', type: 'step', init: 0, ms: 2200, steps: STEPS },
    { key: 'a', label: '横 $a$', name: 'a', min: 1, max: 60, step: 1, init: 51, marks: [] },
    { key: 'b', label: '縦 $b$', name: 'b', min: 1, max: 60, step: 1, init: 36, marks: [] }
  ],
  normalize: s => ({ b: Math.min(s.a, s.b) }),
  thumb: { st: 4 },
  plots: [
    { ratio: 1.12, view: (s, w, h) => ({ x: [0, w], y: [0, h], pad: [0, 0, 0, 0] }), draw(g, s) {
      const { a, b, st } = s, { L, n, g: d, tile, big } = G(s), f = g.fs, W = g.w, H = g.h, side = W > H * 1.15; // side: 式を右に並べる（せまい画面では下）
      const kk = M.cutAt(a, b, st), now = Math.min(n - 1, Math.floor(kk + 1e-9)), part = kk - now, all = kk > n - 1e-9, still = st === Math.round(st);
      const ut = prog(st, tile), ub = prog(st, big), at = ub * (n - 1), tiled = n - ut * n; // tiled 以上の段の正方形に、d の線を入れる
      // 長方形を置く枠（px）と倍率 k。以下 X,Y は長方形の中の座標→画面
      const B = side ? { x: f * 4, y: f * 1.9, w: W * .56 - f * 6, h: H - f * 2.8 } : { x: f * 4, y: H * .47 + f * 1.8, w: W - f * 6.4, h: H * .53 - f * 2.4 };
      const k = Math.min(B.w / a, B.h / b), ox = B.x + (B.w - a * k) / 2, oy = B.y + (B.h - b * k) / 2, X = v => ox + v * k, Y = v => oy + v * k;
      const box = (x, y, w, h, o) => g.rect(X(x), Y(y), w * k, h * k, o), ln = (x, y, u, v, o) => g.seg([X(x), Y(y)], [X(u), Y(v)], o), mid = (x, y, t, o) => g.text(X(x), Y(y), t, { fixed: true, ...o });
      const full = M.cut(a, b, n), fit = (t, w, h) => Math.min(1.15, w * k * .8 / (t.length * .58 * f), h * k * .62 / f);
      box(0, 0, a, b, { fill: '#f8fafc', fop: 1, color: 'none' });
      if (!all && st > 0) { const { x, y, w, h } = M.cut(a, b, now).rest; box(x, y, w, h, { fill: C.band, fop: .75, color: 'none' }); }
      const nth = {}; full.sq.forEach(q => { const j = nth[q.i] = (nth[q.i] ?? -1) + 1, p = q.i < now || all ? 1 : q.i > now ? 0 : clamp(part * L[q.i].q - j, 0, 1); if (p <= 0) return;
        const hot = q.i === Math.ceil(kk - 1e-9) - 1 && st < tile, t = String(q.s), z = fit(t, q.s, q.s);
        box(q.x, q.y, q.s, q.s, { fill: '#fff', fop: p, color: 'none' }); box(q.x, q.y, q.s, q.s, { color: col(q.i), fill: col(q.i), fop: (hot ? .42 : .16) * p, op: p, w: Math.max(1, 2.4 * Math.min(1, q.s * k / 22)) });
        if (ut > 0 && ub < 1 && q.i + 1 > tiled) { const o = { color: C.ink, w: 1.8 * clamp(d * k / 14, .5, 1), op: .6 * Math.min(1, q.i + 1 - tiled) * (1 - ub) }; for (let v = 0; v <= q.s; v += d) { ln(q.x + v, q.y, q.x + v, q.y + q.s, o); ln(q.x, q.y + v, q.x + q.s, q.y + v, o); } }
        if (!j && z >= .6 && p > .6 && !ut) mid(q.x + q.s / 2, q.y + q.s / 2, t, { size: z, bold: hot }); });
      box(0, 0, a, b, { color: C.ink, w: Math.min(a, b) * k < 24 ? 1.2 : 3 });
      if (ub > 0) { const r = M.frame(a, b, at); full.sq.forEach(q => { if (q.i < at - 1e-6) box(q.x, q.y, q.s, q.s, { fill: '#fff', fop: .72 * Math.min(1, at - q.i), color: 'none' }); }); box(r.x, r.y, r.w, r.h, { color: C.accent, w: 6 }); if (ub === 1) box(full.sq[full.sq.length - 1].x, full.sq[full.sq.length - 1].y, d, d, { fill: C.accent, fop: .7, color: C.accent, w: 2 }); }
      mid(a / 2, 0, `a=${a}`, { dy: f * .95, bold: true }); mid(0, b / 2, `b=${b}`, { anchor: 'r', dx: -f * .4, bold: true });
      // 残りの短い辺：次の正方形の1辺になる
      if (st > 0 && !all && still && L[now].b < b) { const { x, y, w, h } = M.cut(a, b, now).rest, r = String(L[now].b), o = { color: col(now), bold: true }; if (w <= h) { ln(x, 0, x + w, 0, { color: col(now), w: 6 }); mid(x + w / 2, 0, r, { dy: f * .95, ...o }); } else { ln(a, y, a, y + h, { color: col(now), w: 6 }); mid(a, y + h / 2, r, { anchor: 'l', dx: f * .4, ...o }); } }
      // 割り算の式：1段1行。しきつめの段階では d の倍数を下から、最後の段階では d の倍数を上から、順に印をつける
      const x0 = side ? W * .59 : 6, ew = (side ? W * .4 : W - 12), top = side ? H - f * .4 : H * .47 - 2, eh = side ? H - f * .8 : H * .47 - 6, rh = Math.min(eh / (Math.max(5, n) + .9), f * 3), z = Math.min(side ? 1.1 : 1.2, rh * .74 / f), sm = Math.min(.8, z);
      const cx = [.09, .27, .37, .47, .565, .66, .75, .88], T = (i, y, t, o = {}) => g.text(x0 + cx[i] * ew, y, String(t), { fixed: true, size: z, ...o });
      const minus = ub > 0, mark = ut === 1 || ut > 0, mc = minus ? C.accent : C.gold;
      if (mark) { g.rect(x0 + cx[1] * ew - f * .4, top - rh * .45 - f * .4, f * .8, f * .8, { fill: mc, fop: .25, color: mc, w: 2 }); g.text(x0 + cx[1] * ew + f * .8, top - rh * .45, minus ? 'は d の倍数' : `は ${d} の倍数`, { fixed: true, anchor: 'l', size: Math.max(.85, sm), color: mc, bold: true }); }
      else if (st > 0) [[3, '1辺'], [5, '枚数'], [7, '余り']].forEach(([i, t]) => T(i, top - rh * .45, t, { size: sm, color: C.gray }));
      const rows = Math.ceil(kk - 1e-9), pill = (i, y, on) => { if (on) g.rect(x0 + cx[i] * ew - f * .8 * z, y - rh * .37, f * 1.6 * z, rh * .74, { fill: mc, fop: .25, color: mc, w: 2 }); };
      L.slice(0, rows).forEach((e, i) => { const y = top - rh * (i + 1.4), cur = i === rows - 1 && !mark, o = { color: C.ink }, done = i < kk - 1 + 1e-9;
        if (cur) g.rect(x0, y - rh * .46, ew, rh * .92, { fill: col(i), fop: .13, color: col(i), w: 2 });
        if (minus) { const on = at >= i - 1e-6, rr = i < n - 1 ? at > i + .5 : false; pill(1, y, on); pill(3, y, on); pill(7, y, rr); } else if (mark) { const on = i + .5 > tiled; pill(1, y, on); pill(3, y, on || (i + 1 < n && i + 1.5 > tiled)); if (e.r) pill(7, y, i + 1.5 > tiled); }
        T(0, y, `${i + 1}段目`, { size: sm, color: col(i), bold: cur }); T(1, y, e.a, { color: col(i - 1), bold: cur }); T(2, y, minus ? '-' : '=', o); T(3, y, e.b, { color: col(i), bold: cur }); T(4, y, '×', o); T(6, y, minus ? '=' : '+', o);
        if (done) { T(5, y, e.q, { bold: cur }); T(7, y, e.r, { color: e.r ? col(i + 1) : C.ink, bold: cur }); } });
    } }
  ],
  table: s => { const { g, tile } = G(s); if (s.st < tile) return null; const x = s.a / g, y = s.b / g; return { title: `1辺 $${g}$ の正方形は何枚並ぶか`, rows: [['横', { calc: 'x', label: `$\\dfrac{${s.a}}{${g}}$`, value: `$${x}$ 枚` }], ['縦', { calc: 'y', label: `$\\dfrac{${s.b}}{${g}}$`, value: `$${y}$ 枚` }]] }; },
  readout: s => { const { g, ends, big } = G(s), done = s.st >= ends.length; return [['最後の正方形の1辺', done ? `$${g}$${s.st >= big ? '（$a,\\ b$ の最大公約数）' : ''}` : '？', C.max]]; },
  points: [
    '割り算 $a=bq+r$ で、$a$ と $b$ の最大公約数は $b$ と $r$ の最大公約数に等しい。',
    '余りが $0$ になるまで、割る数を余りで割ることをくり返す（互除法）。',
    '余りが $0$ になったときの<b>割る数</b>が最大公約数。$1$ なら互いに素。'
  ],
  exercises: [
    { level: '基本', q: '互除法を用いて、$84$ と $30$ の最大公約数を求めよ。', hint: '$84$ を $30$ でわり、次は $30$ を余りでわる。', a: '$84=30\\times2+24$、$30=24\\times1+6$、$24=6\\times4$。余りが $0$ になったときのわる数から、最大公約数は $6$。' },
    { level: '基本', q: '縦 $126\\,\\mathrm{cm}$、横 $288\\,\\mathrm{cm}$ の床に、同じ大きさの正方形のタイルをすき間なくしきつめる。タイルをできるだけ大きくするとき、1辺の長さと枚数を求めよ。', hint: '1辺は $288$ と $126$ の最大公約数。', a: '$288=126\\times2+36$、$126=36\\times3+18$、$36=18\\times2$ より、1辺は $18\\,\\mathrm{cm}$。横に $\\dfrac{288}{18}=16$ 枚、縦に $\\dfrac{126}{18}=7$ 枚なので、$16\\times7=112$ 枚。' },
    { level: '標準', q: '分数 $\\dfrac{357}{1001}$ を、これ以上約分できない形に直せ。', hint: '分母と分子の最大公約数を互除法で求める。', a: '$1001=357\\times2+287$、$357=287\\times1+70$、$287=70\\times4+7$、$70=7\\times10$ より、最大公約数は $7$。よって $\\dfrac{357}{1001}=\\dfrac{51}{143}$。' },
    { level: '標準', q: 'ある長方形から、できるだけ大きい正方形を切り取ることをくり返すと、大きいものから順に $2$ 枚、$3$ 枚、$4$ 枚とれて、すき間なく終わった。いちばん小さい正方形の1辺が $5\\,\\mathrm{cm}$ のとき、もとの長方形の2辺の長さを求めよ。', hint: '最後の段から逆にたどる。中くらいの正方形の1辺は、小さい正方形 $4$ 枚分。', a: '中くらいの正方形の1辺は $5\\times4=20$、大きい正方形の1辺は $20\\times3+5=65$、長い辺は $65\\times2+20=150$。よって $150\\,\\mathrm{cm}$ と $65\\,\\mathrm{cm}$。' },
    { level: '発展', q: '$n$ は $30$ 以下の自然数とする。$3n+14$ と $n+2$ の最大公約数が $4$ となる $n$ をすべて求めよ。', hint: '$3n+14$ を $n+2$ でわると、余りにあたる数は文字を含まない。', a: '$3n+14=3(n+2)+8$ より、求める最大公約数は $n+2$ と $8$ の最大公約数に等しい。これが $4$ となるのは、$n+2$ が $4$ の倍数で $8$ の倍数でないとき。$3\\leqq n+2\\leqq 32$ から $n+2=4,\\ 12,\\ 20,\\ 28$、すなわち $n=2,\\ 10,\\ 18,\\ 26$。' }
  ]
});
})();
