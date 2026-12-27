(() => {
const { C, num, clamp } = MA, M = MA.math['mB-hypothesis'];
const key = n => 'x' + n, X = s => s[key(s.n)], S = s => M.solve({ n: s.n, x: X(s), side: s.side, lv: s.lv });
const FS = w => clamp(w / 34, 15, 24), pad = w => { const f = FS(w); return [f * 1.9, 10, f * 3.5, 10]; };
const eq = v => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-7 ? '=' : '\\fallingdotseq ') + num(v);
const pr = v => v < .0001 ? '0.0001\\text{ 未満}' : v.toFixed(4), near = (n, v) => clamp(Math.round(v), .3 * n, .7 * n);
const at = (n, x, side = 'two', lv = 5) => ({ n, [key(n)]: x, side, lv });
const GRIP = .62; // 動かす点の高さ（枠の高さに対する割合）。軸の目盛りに重ねない
const Zmax = 5, marks = { 50: [18, 25, 32], 100: [40, 50, 60], 200: [86, 100, 114], 400: [180, 200, 220] };
const base = (g, ticks) => { g.arrow([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.8, head: 8 }); for (const [x, t] of ticks) g.seg([x, 0], [x, g.uy(g.Y(0) + 6 * g.u)], { color: C.ink, w: 1.6 }).text(x, 0, t, { fixed: true, dy: g.fs * 1.15, size: .85, color: '#334155' }); };
MA.define({
  id: 'mB-hypothesis', subject: 'B', unit: '統計的な推測',
  title: '仮説検定と棄却域',
  lead: 'コインを $n$ 回投げたら表が $X$ 回出た。「表の出る確率は $\\dfrac12$」という仮説を<b>疑ってよいのは、どこから</b>だろう。',
  params: [
    ...M.NS.map(n => ({ key: key(n), label: '表の回数 $X$', name: '表の回数', min: .3 * n, max: .7 * n, step: 1, init: .56 * n, marks: marks[n], when: s => s.n === n })),
    { key: 'n', type: 'choice', label: '投げた回数 $n$（表の割合はそのまま）', init: 100, options: M.NS.map(n => [n, `$${n}$`]), onset: (v, s) => ({ [key(v)]: near(v, X(s) / s.n * v) }) },
    { key: 'side', type: 'choice', label: '対立仮説', init: 'two', options: [['two', '両側：$p\\neq\\frac12$'], ['right', '片側：$p>\\frac12$']] },
    { key: 'lv', type: 'choice', label: '有意水準', init: 5, options: [[5, '$5\\%$'], [1, '$1\\%$']] }
  ],
  layout: 'row',
  plots: [
    { ratio: .6, title: '標準化した $z$ の分布（ほぼ $N(0,1)$）と<b style="color:#d9480f">棄却域</b>',
      view: (s, w) => ({ x: [-5.2, 5.2], y: [0, .5], pad: pad(w) }),
      handles: s => [{ x: clamp(S(s).z, -Zmax, Zmax), y: GRIP * .5, name: '表の回数', move: (x, y, q) => ({ [key(q.n)]: near(q.n, q.n / 2 + x * Math.sqrt(q.n) / 2) }) }],
      draw(g, s) {
        const r = S(s), f = g.fs, u = g.u, two = s.side === 'two', out = Math.abs(r.z) > Zmax, z = clamp(r.z, -Zmax, Zmax), sides = two ? [-1, 1] : [1];
        g.area(M.pdf, () => 0, two ? -r.c : g.x0, r.c, { fill: C.main, fop: .13 });
        for (const e of sides) {
          g.vband(e > 0 ? r.c : g.x0, e > 0 ? g.x1 : -r.c, { fill: C.max, fop: .1 });
          g.area(M.pdf, () => 0, e > 0 ? r.c : g.x0, e > 0 ? g.x1 : -r.c, { fill: C.max, fop: .75 });
          g.seg([e * r.c, 0], [e * r.c, .3], { color: C.max, w: 2.6, dash: true });
        }
        g.fn(M.pdf, { color: C.main, w: 4 });
        base(g, [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(k => [k, String(k)]));
        for (const e of sides) {
          g.seg([e * r.c, 0], [e * 5.05, 0], { color: C.max, w: 7 }).pt(e * r.c, 0, { color: C.max, r: 6, open: true });
          g.text(e * r.c, 0, num(e * r.c), { fixed: true, dy: 2.7 * f, color: C.max, bold: true });
          const d = e * z, t = d > 2.3 && d < 3.9 ? Math.min(d + .85, 4.6) : 3.2; // 確率の文字は、データの線をよけて置く
          g.text(e * t, .075, two ? (s.lv === 5 ? '2.5%' : '0.5%') : `${s.lv}%`, { fixed: true, color: C.max, bold: true });
        }
        const lt = Math.abs(z) > 3.6;
        g.seg([z, 0], [z, .435], { color: C.accent, w: 4 }).pt(z, 0, { color: C.accent, r: 7, open: !r.reject }).pt(z, GRIP * .5, { color: C.accent, r: 8 });
        if (out) g.arrow([z - Math.sign(z) * .9, .4], [z, .4], { color: C.accent, w: 3 });
        g.text(z, .468, `z=${num(r.z)}${out ? '（図の外）' : ''}`, { fixed: true, anchor: lt ? (z > 0 ? 'r' : 'l') : 'm', dx: lt ? Math.sign(z) * 6 * u : 0, color: C.accent, bold: true });
        g.text(0, g.y1, r.reject ? '棄却域に入る → 棄却する' : '棄却域に入らない → 棄却できない', { fixed: true, dy: -.95 * f, color: r.reject ? C.max : C.main, bold: true, size: 1.05, secret: true });
      } },
    { ratio: .53, title: '$p=\\frac12$ のときの表の回数 $X$（下段は割合）',
      view: (s, w) => ({ x: [.27 * s.n, .73 * s.n], y: [0, M.pmf(s.n, s.n / 2) * 1.26], pad: pad(w) }),
      handles: (s, g) => [{ x: X(s), y: GRIP * g.y1, name: '表の回数', move: (x, y, q) => ({ [key(q.n)]: near(q.n, x) }) }],
      draw(g, s) {
        const r = S(s), n = s.n, f = g.fs, two = s.side === 'two', x = r.x, top = g.y1;
        if (r.hi - .5 < g.x1) g.vband(r.hi - .5, g.x1, { fill: C.max, fop: .1 }); if (two) g.vband(g.x0, r.lo + .5, { fill: C.max, fop: .1 });
        for (let k = Math.ceil(g.x0 + .5); k <= g.x1 - .5; k++) { const on = k >= r.hi || (two && k <= r.lo), c = on ? C.max : C.main; g.rect(k - .5, 0, 1, M.pmf(n, k), { fill: c, fop: on ? .75 : .28, color: c, w: clamp(g.kx * .1, .3, 1.4) }); }
        g.fn(v => M.pdf(v, r.m, r.sd), { color: C.main, w: 2.6 });
        for (const b of two ? [r.lo + .5, r.hi - .5] : [r.hi - .5]) g.seg([b, 0], [b, top * .86], { color: C.max, w: 2.4, dash: true });
        base(g, [.3, .4, .5, .6, .7].map(q => [q * n, String(Math.round(q * n))]));
        for (const q of [.3, .4, .5, .6, .7]) g.text(q * n, 0, `${q * 100}%`, { fixed: true, dy: 2.7 * f, size: .85, color: C.gray });
        g.seg([r.hi - .5, 0], [g.x1, 0], { color: C.max, w: 7 }); if (two) g.seg([g.x0, 0], [r.lo + .5, 0], { color: C.max, w: 7 });
        g.text(g.x1, top, `${r.hi} 回以上は棄却`, { fixed: true, anchor: 'r', dy: -.95 * f, color: C.max, bold: true, size: .95, secret: true });
        if (two) g.text(g.x0, top, `${r.lo} 回以下は棄却`, { fixed: true, anchor: 'l', dy: -.95 * f, color: C.max, bold: true, size: .95, secret: true });
        const e = x > .64 * n ? 'r' : x < .36 * n ? 'l' : 'm';
        g.seg([x, 0], [x, top * .87], { color: C.accent, w: 4 }).pt(x, 0, { color: C.accent, r: 7, open: !r.reject }).pt(x, GRIP * top, { color: C.accent, r: 8 });
        g.text(x, top * .935, `X=${x}（${num(100 * x / n, 1)}%）`, { fixed: true, anchor: e, dx: e === 'r' ? 8 : e === 'l' ? -8 : 0, color: C.accent, bold: true });
      } }
  ],
  thumb: at(100, 62), thumbPlot: 0,
  formula: () => '帰無仮説 $p=\\dfrac12$ のもとで　$z=\\dfrac{X-np}{\\sqrt{np(1-p)}}$',
  readout: s => { const r = S(s), two = s.side === 'two'; return [
    ['標準化した値', `$z=\\dfrac{${r.x}-${r.m}}{${num(r.sd)}}${eq(r.z)}$`, C.accent],
    ['棄却域', two ? `$z<-${r.c},\\ ${r.c}<z$（$X\\leqq ${r.lo},\\ ${r.hi}\\leqq X$）` : `$z>${r.c}$（$X\\geqq ${r.hi}$）`, C.max],
    [two ? 'これ以上かたよる確率' : '表が $X$ 回以上の確率', `正規分布 $${pr(r.near)}$、二項分布 $${pr(r.exact)}$`, C.main],
    ['棄却域全体の確率', `正規分布 約 $${s.lv}\\%$、二項分布 $${num(100 * r.size, 2)}\\%$`, C.gray]]; },
  cases: s => { const r = S(s), v = s.side === 'two' ? '|z|' : 'z'; return [
    { when: `$${v}>${r.c}$`, then: `<b>棄却する</b>：${s.side === 'two' ? '$p$ は $\\frac12$ ではない' : '$p$ は $\\frac12$ より大きい'}と判断する`, on: r.reject },
    { when: `$${v}\\leqq ${r.c}$`, then: `<b>棄却できない</b>：${s.side === 'two' ? '$p$ は $\\frac12$ ではない' : '$p$ は $\\frac12$ より大きい'}とは判断できない`, on: !r.reject }]; },
  questions: [
    { q: '有意水準を $5\\%$ から $1\\%$ に変えると、棄却域は広がるだろうか、せまくなるだろうか。$100$ 回中 $60$ 回が表のとき、結論はどうなるだろう。変える前に予想しよう。', set: at(100, 60),
      a: '<b>せまくなる</b>。$1\\%$ は「よほど起こりにくいことが起きたときだけ疑う」という、より慎重な基準だから。$60$ 回は $z=2$ で、$1.96$ は越えるが $2.58$ は越えない。同じデータなのに「棄却する」から「棄却できない」に変わる。結論には<b>有意水準を必ず添える</b>。', show: at(100, 60, 'two', 1) },
    { q: '$100$ 回中 $59$ 回が表だった。両側検定・$5\\%$ では棄却できない。そこで「片側にすれば棄却できるから、片側で検定したことにしよう」と考えた。これの何が問題だろう。', set: at(100, 59),
      a: '片側なら確かに $z=1.8>1.64$ で棄却できる。しかし、<b>結果を見てから</b>出た側の片側を選ぶなら、表が少ないときには反対の片側を選ぶはず。実際には両すその $5\\%+5\\%=10\\%$ で棄却していることになり、「$5\\%$」が守られない。有意水準も両側・片側も、<b>データを見る前に</b>決めておく。', show: at(100, 59, 'right') },
    { q: '表の割合が同じ $56\\%$ でも、$50$ 回中 $28$ 回と $400$ 回中 $224$ 回では結論が同じだろうか。$n$ を変える前に、表の回数 $X$ の図で<b>棄却域の境</b>がどう動くかも予想しよう。', set: at(50, 28),
      a: '$n=50$ では $z\\fallingdotseq0.85$ で棄却できず、$n=400$ では $z=2.4$ で棄却する。回数が多いほど、表の割合は $50\\%$ の近くに集まるので、棄却域の境が $50\\%$ に近づいてくる。割合の差が同じなら、$z$ は $\\sqrt n$ に比例して大きくなる。', show: at(400, 224) },
    { q: '$100$ 回中 $56$ 回が表で、棄却できなかった。「このコインの表の確率は $\\dfrac12$ だと<b>証明された</b>」と言ってよいだろうか。もし帰無仮説を「$p=0.6$」にしていたら、どうなったかも考えよう。', set: at(100, 56),
      a: '言えない。$p=0.6$ を帰無仮説にしても $z=\\dfrac{56-60}{\\sqrt{24}}\\fallingdotseq-0.82$ で、やはり棄却できない。$p=\\dfrac12$ と $p=0.6$ が両方正しいことはないので、「棄却できない」は「正しい」ではなく、<b>疑うだけの証拠が足りない</b>という意味。同じ $56\\%$ でも $400$ 回なら棄却される。', show: at(400, 224) }
  ],
  explain: `<h3>考え方：仮定して、起こりにくさを調べる</h3><ol><li>主張したいこと（対立仮説）に対し、打ち消したい仮説（<b>帰無仮説</b>）を立てる。ここでは「表の出る確率は $p=\\dfrac12$」。</li><li><b>データを見る前に</b>有意水準（$5\\%$ か $1\\%$）と、両側・片側を決める。</li><li>帰無仮説が正しいとして $z=\\dfrac{X-np}{\\sqrt{np(1-p)}}$ を求める。$n$ が大きいとき、$z$ はほぼ $N(0,\\,1)$ に従う。</li><li>$z$ が棄却域に入れば、仮説のもとではめったに起こらないことが起きたので、帰無仮説を<b>棄却する</b>。入らなければ<b>棄却できない</b>。</li></ol>
<h3>棄却域の境と、$100$ 回投げたときの表の回数</h3><table><tr><th></th><th>両側検定</th><th>片側検定（右）</th></tr><tr><td>$5\\%$</td><td>$|z|>1.96$（$40$ 回以下、$60$ 回以上）</td><td>$z>1.64$（$59$ 回以上）</td></tr><tr><td>$1\\%$</td><td>$|z|>2.58$（$37$ 回以下、$63$ 回以上）</td><td>$z>2.33$（$62$ 回以上）</td></tr></table><p>両側検定では $5\\%$ を左右に $2.5\\%$ ずつ分けるので、右側の境は片側検定より遠くなる。片側検定は「大きくなったか」のように、調べる向きが初めから決まっているときに使う。棄却域を $|z|\\geqq1.96$ のように等号をつけて書く教科書もある。境目ちょうどの値になる確率は、正規分布では $0$ とみなすので、どちらで書いてもよい。</p>
<h3>つまずきやすい所</h3><ul><li>「棄却できない」は「帰無仮説が正しいと<b>証明された</b>」ではない。「$\\dfrac12$ ではないとは判断できない」と書く。</li><li>「棄却する」も絶対ではない。帰無仮説が正しくても、約 $5\\%$ の割合で棄却域に入ってしまう。有意水準は、この<b>誤って棄却する</b>確率の上限の目安。</li><li>有意水準や両側・片側を、データを見た後で都合よく変えてはいけない。</li><li>$n$ がとても大きいと、わずかな差でも棄却される。「差がある」と「差が大きい」は別のこと。</li></ul>
<h3>【発展】正規分布での近似と正確な確率</h3><p>$100$ 回中 $60$ 回以上または $40$ 回以下になる確率は、正規分布では $0.0455$、二項分布で正確に計算すると $0.0569$。境の近くでは、この差で判断が分かれることもある。$n$ が大きくなると差は小さくなる。</p>`,
  exercises: [
    { level: '基本', q: '1個のさいころを $180$ 回投げると、$1$ の目が $41$ 回出た。$1$ の目が出る確率は $\\dfrac16$ ではないと判断してよいか。有意水準 $5\\%$ で両側検定せよ。', hint: '帰無仮説は「確率は $\\dfrac16$」。平均 $30$、分散 $180\\times\\dfrac16\\times\\dfrac56$。',
      a: '<p>帰無仮説「$1$ の目が出る確率は $\\dfrac16$」のもとで、平均 $30$、標準偏差 $\\sqrt{25}=5$。</p><p>$z=\\dfrac{41-30}{5}=2.2$ で、$|z|>1.96$ だから棄却域に入る。</p><p>帰無仮説を棄却する。$\\dfrac16$ ではないと判断してよい。</p>' },
    { level: '基本', q: 'これまで発芽率が $80\\%$ だった種を改良し、$400$ 粒まくと $336$ 粒が発芽した。発芽率は<b>上がった</b>と判断してよいか。(1) 有意水準 $5\\%$、(2) 有意水準 $1\\%$ で、それぞれ片側検定せよ。', hint: '「上がったか」なので右側の片側検定。境は $1.64$ と $2.33$。',
      a: '<p>帰無仮説「発芽率は $0.8$」のもとで、平均 $320$、標準偏差 $\\sqrt{400\\times0.8\\times0.2}=8$。$z=\\dfrac{336-320}{8}=2$。</p><p>(1) $2>1.64$ なので棄却する。上がったと判断してよい。</p><p>(2) $2<2.33$ なので棄却できない。上がったとは判断できない。</p>' },
    { level: '標準', q: '$1$ 枚の硬貨を $900$ 回投げる。「表の出る確率は $\\dfrac12$」を有意水準 $5\\%$ で両側検定するとき、棄却されるのは表が何回以下、または何回以上のときか。', hint: '標準偏差は $15$。$|X-450|>1.96\\times15$ を解く。',
      a: '<p>平均 $450$、標準偏差 $\\sqrt{900\\times\\dfrac14}=15$。$|X-450|>1.96\\times15=29.4$ から $X<420.6$ または $X>479.4$。</p><p>$X$ は整数なので、$420$ 回以下または $480$ 回以上。</p>' },
    { level: '標準', q: '内容量の平均が $300\\,\\mathrm{g}$ と表示された製品がある。$64$ 個を無作為に選んで量ると、平均は $298.2\\,\\mathrm{g}$ だった。母標準偏差は $8\\,\\mathrm{g}$ とする。<br>(1) 平均は $300\\,\\mathrm{g}$ ではないと判断してよいか。有意水準 $5\\%$ で両側検定せよ。<br>(2) この結果から「平均は $300\\,\\mathrm{g}$ だと確かめられた」と言えるか。', hint: '標本平均 $\\overline{X}$ の標準偏差は $\\dfrac{8}{\\sqrt{64}}=1$。',
      a: '<p>(1) 帰無仮説「母平均は $300$」のもとで、$z=\\dfrac{298.2-300}{1}=-1.8$。$|z|<1.96$ なので棄却できない。$300\\,\\mathrm{g}$ ではないとは判断できない。</p><p>(2) 言えない。疑うだけの証拠が足りなかっただけで、正しいと証明されたわけではない。たとえば「$299\\,\\mathrm{g}$」を帰無仮説にしても $z=-0.8$ で棄却できない。</p>' },
    { level: '発展', q: '硬貨を $n$ 回投げると、表の割合がちょうど $52\\%$ だった。「表の出る確率は $\\dfrac12$」が有意水準 $5\\%$ の両側検定で棄却されるのは、$n$ が何回より大きいときか。正規分布で近似して求めよ。', hint: '$X=0.52n$ を $z$ の式に代入して、$\\sqrt n$ で表す。',
      a: '<p>$z=\\dfrac{0.52n-0.5n}{0.5\\sqrt n}=0.04\\sqrt n$。</p><p>$0.04\\sqrt n>1.96$ から $\\sqrt n>49$、$n>2401$。よって $2401$ 回より大きいとき。わずか $2\\%$ の差でも、回数が十分多ければ棄却される。</p>' }
  ]
});
})();
