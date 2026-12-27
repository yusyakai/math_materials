(() => {
const { C } = MA, M = MA.math['mA-euclid'];
const PAL = [C.main, C.max, C.min, C.sub, C.gold, C.accent], col = i => i < 0 ? C.ink : PAL[i % PAL.length];
const S = s => M.cut(s.a, s.b, s.k), eq = d => `${d.a}=${d.b}\\times ${d.q}+${d.r}`;
MA.define({
  id: 'mA-euclid', subject: 'A', unit: '数学と人間の活動',
  title: 'ユークリッドの互除法を長方形で見る',
  lead: '長方形から<b>できるだけ大きい正方形</b>を切り取り続けると、最後に残る正方形は何を表しているだろう。',
  params: [
    { key: 'k', label: '進めた段数', name: '段', min: 0, max: 9, step: 1, init: 2, marks: [] },
    { key: 'a', label: '横 $a$', name: 'a', min: 1, max: 60, step: 1, init: 51, marks: [] },
    { key: 'b', label: '縦 $b$', name: 'b', min: 1, max: 60, step: 1, init: 36, marks: [] },
    { key: 'g', type: 'toggle', label: '最後の正方形と同じ大きさの方眼を全体に重ねる', init: false }
  ],
  thumb: { k: 9 },
  plots: [
    { ratio: 1.12, title: '横 $a$、縦 $b$ の長方形と、1段ごとの割り算（同じ長さは同じ色）', view: (s, w, h) => ({ x: [0, w], y: [0, h], pad: [0, 0, 0, 0] }), draw(g, s) {
      const r = S(s), { a, b } = s, f = g.fs, W = g.w, H = g.h, side = W > H * 1.15; // side: 式を右に並べる（せまい画面では下）
      // 長方形を置く枠（px）と倍率 k。以下 P は長方形の中の座標→画面
      const B = side ? { x: f * 3.4, y: f * 1.9, w: W * .56 - f * 3.4, h: H - f * 2.6 } : { x: f * 3.4, y: H * .47 + f * 1.8, w: W - f * 4.2, h: H * .53 - f * 2.4 };
      const k = Math.min(B.w / a, B.h / b), ox = B.x + (B.w - a * k) / 2, oy = B.y + (B.h - b * k) / 2, X = v => ox + v * k, Y = v => oy + v * k;
      const box = (x, y, w, h, o) => g.rect(X(x), Y(y), w * k, h * k, o), ln = (x, y, u, v, o) => g.seg([X(x), Y(y)], [X(u), Y(v)], o), mid = (x, y, t, o) => g.text(X(x), Y(y), t, { fixed: true, ...o });
      const fit = (t, w, h) => Math.min(1.15, w * k * .8 / (t.length * .58 * f), h * k * .62 / f), grid = (d, o) => { for (let i = d; i < a; i += d) ln(i, 0, i, b, o); for (let i = d; i < b; i += d) ln(0, i, a, i, o); };
      box(0, 0, a, b, { fill: '#f8fafc', fop: 1, color: 'none' });
      if (k >= 6 && !s.g) grid(1, { color: '#e2e8f0', w: 1 });
      for (const q of r.sq) { const now = q.i === r.k - 1, end = q.i === r.n - 1, t = String(q.s), z = fit(t, q.s, q.s);
        box(q.x, q.y, q.s, q.s, { color: col(q.i), fill: col(q.i), fop: now ? .42 : .16, w: Math.max(1, (end ? 3.5 : 2.4) * Math.min(1, q.s * k / 22)) });
        if (z >= .6) mid(q.x + q.s / 2, q.y + q.s / 2, t, { size: z, bold: now }); }
      if (!r.done) { const { x, y, w, h } = r.rest, t = `${w}×${h}`, z = fit(t, w, h); box(x, y, w, h, { color: C.gray, dash: true, w: 3 }); if (r.k && z >= .6) mid(x + w / 2, y + h / 2, t, { size: Math.min(z, .95), color: C.gray, secret: true }); }
      if (s.g) g.secret(() => grid(r.g, { color: C.ink, w: 2 * MA.clamp(r.g * k / 14, .5, 1), op: .6 }));
      box(0, 0, a, b, { color: C.ink, w: Math.min(a, b) * k < 24 ? 1.2 : 3 });
      mid(a / 2, 0, `a=${a}`, { dy: f * .95, bold: true }); mid(0, b / 2, `b=${b}`, { anchor: 'r', dx: -f * .4, bold: true });
      // 割り算の式：1段1行
      const x0 = side ? W * .59 : 6, ew = (side ? W * .4 : W - 12), top = side ? H - f * .4 : H * .47 - 2, eh = side ? H - f * .8 : H * .47 - 6, rh = Math.min(eh / (Math.max(5, r.L.length) + .9), f * 3), z = Math.min(side ? 1.1 : 1.2, rh * .74 / f), sm = Math.min(.8, z);
      const cx = [.09, .27, .37, .47, .565, .66, .75, .88], T = (i, y, t, o = {}) => g.text(x0 + cx[i] * ew, y, String(t), { fixed: true, size: z, ...o });
      [[3, '1辺'], [5, '枚数'], [7, '残り']].forEach(([i, t]) => T(i, top - rh * .45, t, { size: sm, color: C.gray }));
      r.L.slice(0, r.k + 1).forEach((d, i) => { const y = top - rh * (i + 1.4), now = i === r.k - 1, next = i === r.k, c = next ? C.gray : null, o = { color: c || C.ink };
        if (now) g.rect(x0, y - rh * .46, ew, rh * .92, { fill: col(i), fop: .13, color: col(i), w: 2 });
        T(0, y, `${i + 1}段目`, { size: sm, color: c || col(i), bold: now }); T(1, y, d.a, { color: c || col(i - 1), bold: now }); T(2, y, '=', o); T(3, y, d.b, { color: c || col(i), bold: now }); T(4, y, '×', o); T(6, y, '+', o);
        if (next) { T(5, y, '？', o); T(7, y, '？', o); } else g.secret(() => { T(5, y, d.q, { bold: now }); T(7, y, d.r, { color: d.r ? col(i + 1) : C.ink, bold: now }); }); });
    } }
  ],
  formula: s => { const r = S(s), d = r.L[r.k - 1]; return d ? `$${eq(d)}\\quad(0\\leqq ${d.r}<${d.b})$` : `横 $a=${s.a}$、縦 $b=${s.b}$`; },
  readout: s => { const r = S(s); return [
    ['進みぐあい', r.done ? `$${r.n}$ 段で終わり` : `$${r.k}$ 段目まで（まだ続く）`, C.main],
    ['最大公約数', r.done ? `$${r.g}$（最後の正方形の1辺）` : 'まだ分からない', C.max],
    ['しきつめ', r.done ? `最後の正方形で $${s.a / r.g}\\times ${s.b / r.g}=${s.a * s.b / r.g ** 2}$ 枚` : 'まだ分からない', C.min]]; },
  cases: s => { const r = S(s), z = r.k === 1 && s.a < s.b; return [
    { when: 'まだ切っていない', then: '縦の長さを1辺とする正方形から', on: !r.k }, { when: '商が $0$（$a<b$）', then: '切れずに縦と横が入れかわる', on: z }, { when: '余りがある', then: '残りの長方形で同じことをする', on: r.k > 0 && !r.done && !z },
    { when: '余り $0$、1辺 $2$ 以上', then: '1辺が最大公約数', on: r.done && r.g > 1 }, { when: '余り $0$、1辺 $1$', then: '互いに素', on: r.done && r.g === 1 }]; },
  questions: [
    { q: '3段目の「？」に入る数を、割り算で求める前に<b>図の点線の長方形</b>を見て答えよう。また、2段目の「わる数」と「余り」が、3段目では別の場所へおりている。それぞれ図ではどの長さだろう。', set: { a: 51, b: 36, k: 2, g: false },
      a: '残りの長方形は横 $15$、縦 $6$。ここに1辺 $6$ の正方形は $2$ 枚入り、幅 $3$ が残るので $15=6\\times2+3$。2段目の正方形の1辺 $15$ は残りの長方形の<b>長い辺</b>に、余り $6$ は<b>短い辺</b>になり、短い辺が次に切り取る正方形の1辺になる。', show: { a: 51, b: 36, k: 3, g: false } },
    { q: '「結果をかくす」を押してから考えよう。最後の正方形だけを並べて、はじめの長方形全体をすき間なくしきつめられるだろうか。まず予想し、方眼を重ねる前に、<b>小さい正方形から逆にたどって</b>理由を説明しよう。', set: { a: 51, b: 36, k: 9, g: false },
      a: 'しきつめられる。いちばん小さい正方形（1辺 $3$）は2枚で1辺 $6$ の正方形の辺にちょうどそろうから、1辺 $6$ の正方形をしきつめる。残りの幅も $3$ なので、横 $15$ もしきつめられる。こうして1つ前の正方形へ順に広げると、全体の $51$ と $36$ まで届く。', show: { a: 51, b: 36, k: 9, g: true } },
    { q: '横と縦を入れかえて $a=36,\\ b=51$ とする。割り算の式は、全部つくり直しになるだろうか。段数はどうなるだろう。', set: { a: 36, b: 51, k: 0, g: false },
      a: '1段目が $36=51\\times0+36$ となり、正方形は1枚も切れない。2段目で $51$ を $36$ でわる式になり、あとは入れかえる前と同じ。段数が $1$ ふえるだけで、答えは変わらない。', show: { a: 36, b: 51, k: 1, g: false } },
    { q: '$60$ と $59$、$55$ と $34$ は、どちらも最大公約数が $1$ である。互除法が長く続くのはどちらだろう。長く続く組では、図の正方形の<b>枚数</b>にどんな特徴があるだろう。', set: { a: 60, b: 59, k: 0, g: false },
      a: '$60$ と $59$ は $2$ 段で終わり、$55$ と $34$ は $8$ 段かかる。$55$ と $34$ では、最後の段を除いてどの段も1枚ずつしか切れず（商が $1$）、数がゆっくりとしか小さくならない。「最大公約数が小さいと長い」のではなく、<b>商が小さい</b>と長い。', show: { a: 55, b: 34, k: 9, g: false } }
  ],
  explain: `<h3>正方形を切ることは、割り算をすること</h3><p>横 $a$、縦 $b$ の長方形から1辺 $b$ の正方形を切り取ると、$q$ 枚とれて幅 $r$ が残る。これが $a=bq+r\\ (0\\leqq r<b)$ である。残りは辺が $b$ と $r$ の長方形なので、次は $b$ を $r$ でわる。</p>
<h3>なぜ最後の正方形が最大公約数なのか</h3><ul><li>1辺 $d$ の方眼が $a$ と $b$ の両方にぴったり合うなら、切り取った正方形にも、残りの $r=a-bq$ にもぴったり合う。</li><li>逆に $b$ と $r$ の両方に合う方眼は、$a=bq+r$ にも合う。</li></ul>
<p>だから、$a$ と $b$ の公約数は、$b$ と $r$ の公約数と<b>全部同じ</b>で、最大公約数も等しい。余りが $0$ になった段では、わる数がそのまま最大公約数になる。</p>
<table><tr><th>図</th><th>式</th></tr><tr><td>正方形の1辺</td><td>わる数 $b$</td></tr><tr><td>正方形の枚数</td><td>商 $q$</td></tr><tr><td>残りの幅</td><td>余り $r$（次のわる数）</td></tr><tr><td>すき間なく終わる</td><td>余り $0$</td></tr></table>
<h3>つまずきやすい所</h3><ul><li>最大公約数は「最後の余り $0$」でも「最後の商」でもなく、<b>最後のわる数</b>（$0$ になる直前の余り）。</li><li>次の段でわられるのは、もとの $a$ ではなく<b>直前のわる数</b>。商は次の段へ持ちこまない。</li><li>最後の正方形の1辺が $1$ なら、$a$ と $b$ は互いに素である。失敗ではない。</li></ul>`,
  exercises: [
    { level: '基本', q: '互除法を用いて、$84$ と $30$ の最大公約数を求めよ。', hint: '$84$ を $30$ でわり、次は $30$ を余りでわる。', a: '$84=30\\times2+24$、$30=24\\times1+6$、$24=6\\times4$。余りが $0$ になったときのわる数から、最大公約数は $6$。' },
    { level: '基本', q: '縦 $126\\,\\mathrm{cm}$、横 $288\\,\\mathrm{cm}$ の床に、同じ大きさの正方形のタイルをすき間なくしきつめる。タイルをできるだけ大きくするとき、1辺の長さと枚数を求めよ。', hint: '1辺は $288$ と $126$ の最大公約数。', a: '$288=126\\times2+36$、$126=36\\times3+18$、$36=18\\times2$ より、1辺は $18\\,\\mathrm{cm}$。横に $288\\div18=16$ 枚、縦に $126\\div18=7$ 枚なので、$16\\times7=112$ 枚。' },
    { level: '標準', q: '分数 $\\dfrac{357}{1001}$ を、これ以上約分できない形に直せ。', hint: '分母と分子の最大公約数を互除法で求める。', a: '$1001=357\\times2+287$、$357=287\\times1+70$、$287=70\\times4+7$、$70=7\\times10$ より、最大公約数は $7$。よって $\\dfrac{357}{1001}=\\dfrac{51}{143}$。' },
    { level: '標準', q: 'ある長方形から、できるだけ大きい正方形を切り取ることをくり返すと、大きいものから順に $2$ 枚、$3$ 枚、$4$ 枚とれて、すき間なく終わった。いちばん小さい正方形の1辺が $5\\,\\mathrm{cm}$ のとき、もとの長方形の2辺の長さを求めよ。', hint: '最後の段から逆にたどる。中くらいの正方形の1辺は、小さい正方形 $4$ 枚分。', a: '中くらいの正方形の1辺は $5\\times4=20$、大きい正方形の1辺は $20\\times3+5=65$、長い辺は $65\\times2+20=150$。よって $150\\,\\mathrm{cm}$ と $65\\,\\mathrm{cm}$。' },
    { level: '発展', q: '$n$ は $30$ 以下の自然数とする。$3n+14$ と $n+2$ の最大公約数が $4$ となる $n$ をすべて求めよ。', hint: '$3n+14$ を $n+2$ でわると、余りにあたる数は文字を含まない。', a: '$3n+14=3(n+2)+8$ より、求める最大公約数は $n+2$ と $8$ の最大公約数に等しい。これが $4$ となるのは、$n+2$ が $4$ の倍数で $8$ の倍数でないとき。$3\\leqq n+2\\leqq 32$ から $n+2=4,\\ 12,\\ 20,\\ 28$、すなわち $n=2,\\ 10,\\ 18,\\ 26$。' }
  ]
});
})();
