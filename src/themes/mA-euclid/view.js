(() => {
const { C } = MA, M = MA.math['mA-euclid'];
const PAL = [C.main, C.max, C.min, C.sub, C.gold, C.accent], col = i => i < 0 ? C.ink : PAL[i % PAL.length];
const S = s => M.cut(s.a, s.b, s.k);
MA.define({
  id: 'mA-euclid', subject: 'A', unit: '数学と人間の活動',
  title: 'ユークリッドの互除法',
  lead: '長方形から<b>できるだけ大きい正方形</b>を切り取り続けると、最後に残る正方形は何を表しているだろう。',
  problem: '自然数 $a,\\ b$ に対し、横 $a$、縦 $b$ の長方形から最大の正方形を切り取り続ける。残りがなくなるとき、最後の正方形の1辺の長さを求めよ。',
  vary: '$a$（横）、$b$（縦）と、段（割り算の回数）',
  params: [
    { key: 'k', label: '段', name: '段', min: 0, max: 9, step: 1, init: 2, marks: [] },
    { key: 'a', label: '横 $a$', name: 'a', min: 1, max: 60, step: 1, init: 51, marks: [] },
    { key: 'b', label: '縦 $b$', name: 'b', min: 1, max: 60, step: 1, init: 36, marks: [] },
    { key: 'g', type: 'toggle', label: '最後の正方形を全体にしきつめる', init: false, when: s => S(s).done }
  ],
  thumb: { k: 9 },
  plots: [
    { ratio: 1.12, view: (s, w, h) => ({ x: [0, w], y: [0, h], pad: [0, 0, 0, 0] }), draw(g, s) {
      const r = S(s), { a, b } = s, tile = s.g && r.done, f = g.fs, W = g.w, H = g.h, side = W > H * 1.15; // side: 式を右に並べる（せまい画面では下）
      // 長方形を置く枠（px）と倍率 k。以下 P は長方形の中の座標→画面
      const B = side ? { x: f * 3.4, y: f * 1.9, w: W * .56 - f * 3.4, h: H - f * 2.6 } : { x: f * 3.4, y: H * .47 + f * 1.8, w: W - f * 4.2, h: H * .53 - f * 2.4 };
      const k = Math.min(B.w / a, B.h / b), ox = B.x + (B.w - a * k) / 2, oy = B.y + (B.h - b * k) / 2, X = v => ox + v * k, Y = v => oy + v * k;
      const box = (x, y, w, h, o) => g.rect(X(x), Y(y), w * k, h * k, o), ln = (x, y, u, v, o) => g.seg([X(x), Y(y)], [X(u), Y(v)], o), mid = (x, y, t, o) => g.text(X(x), Y(y), t, { fixed: true, ...o });
      const fit = (t, w, h) => Math.min(1.15, w * k * .8 / (t.length * .58 * f), h * k * .62 / f), grid = (d, o) => { for (let i = d; i < a; i += d) ln(i, 0, i, b, o); for (let i = d; i < b; i += d) ln(0, i, a, i, o); };
      box(0, 0, a, b, { fill: '#f8fafc', fop: 1, color: 'none' });
      r.sq.forEach((q, j) => { const first = !j || r.sq[j - 1].i !== q.i, now = q.i === r.k - 1, end = q.i === r.n - 1, t = String(q.s), z = fit(t, q.s, q.s);
        box(q.x, q.y, q.s, q.s, { color: col(q.i), fill: col(q.i), fop: now ? .42 : .16, w: Math.max(1, (end ? 3.5 : 2.4) * Math.min(1, q.s * k / 22)) });
        if (first && z >= .6 && !tile) mid(q.x + q.s / 2, q.y + q.s / 2, t, { size: z, bold: now }); });
      if (!r.done) { const { x, y, w, h } = r.rest; box(x, y, w, h, { fill: C.band, fop: .75, color: 'none' }); const z = Math.min(1, w * k / (2.4 * f), h * k / (1.3 * f)); if (r.k && z >= .7 && !tile) mid(x + w / 2, y + h / 2, '残り', { size: z, color: C.gold }); }
      if (tile) g.secret(() => grid(r.g, { color: C.ink, w: 2 * MA.clamp(r.g * k / 14, .5, 1), op: .6 }));
      box(0, 0, a, b, { color: C.ink, w: Math.min(a, b) * k < 24 ? 1.2 : 3 });
      mid(a / 2, 0, 'a', { dy: f * .95, bold: true }); mid(0, b / 2, 'b', { anchor: 'r', dx: -f * .4, bold: true });
      // 割り算の式：1段1行
      const x0 = side ? W * .59 : 6, ew = (side ? W * .4 : W - 12), top = side ? H - f * .4 : H * .47 - 2, eh = side ? H - f * .8 : H * .47 - 6, rh = Math.min(eh / (Math.max(5, r.L.length) + .9), f * 3), z = Math.min(side ? 1.1 : 1.2, rh * .74 / f), sm = Math.min(.8, z);
      const cx = [.09, .27, .37, .47, .565, .66, .75, .88], T = (i, y, t, o = {}) => g.text(x0 + cx[i] * ew, y, String(t), { fixed: true, size: z, ...o });
      [[3, '1辺'], [5, '枚数'], [7, '余り']].forEach(([i, t]) => T(i, top - rh * .45, t, { size: sm, color: C.gray }));
      r.L.slice(0, r.k + 1).forEach((d, i) => { const y = top - rh * (i + 1.4), now = i === r.k - 1, next = i === r.k, c = next ? C.gray : null, o = { color: c || C.ink };
        if (now) g.rect(x0, y - rh * .46, ew, rh * .92, { fill: col(i), fop: .13, color: col(i), w: 2 });
        T(0, y, `${i + 1}段目`, { size: sm, color: c || col(i), bold: now }); T(1, y, d.a, { color: c || col(i - 1), bold: now }); T(2, y, '=', o); T(3, y, d.b, { color: c || col(i), bold: now }); T(4, y, '×', o); T(6, y, '+', o);
        if (next) { T(5, y, '？', o); T(7, y, '？', o); } else g.secret(() => { T(5, y, d.q, { bold: now }); T(7, y, d.r, { color: d.r ? col(i + 1) : C.ink, bold: now }); }); });
    } }
  ],
  readout: s => { const r = S(s); return [['最後の正方形の1辺', r.done ? `$${r.g}$（$a,\\ b$ の最大公約数）` : 'まだ続く', C.max], ...(s.g && r.done ? [['しきつめた正方形', `横に $${s.a / r.g}$ 枚、縦に $${s.b / r.g}$ 枚`, C.ink]] : [])]; },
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
