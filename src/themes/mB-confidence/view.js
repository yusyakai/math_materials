(() => {
const { C, num, clamp } = MA, M = MA.math['mB-confidence'], { m, sd, L } = M;
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), z = s => M.Z[s.lv], S = s => M.set(s.k, s.n, s.lv);
MA.define({
  id: 'mB-confidence', subject: 'B', unit: '統計的な推測',
  title: '信頼区間の「95%」の意味',
  lead: '母標準偏差 $\\sigma=10$ の母集団から標本を $40$ 組とり、母平均 $m$ の信頼区間を $40$ 本並べた。<b>何を変えると、何が変わるか</b>を見つけよう。',
  params: [
    { key: 'k', label: '標本をとり直す（回）', name: '標本の番号', min: 1, max: M.SETS, step: 1, init: 1, marks: [1, 10, 20, 30, 40, 50] },
    { key: 'n', label: '標本の大きさ $n$', name: '標本の大きさ', min: M.NMIN, max: M.NMAX, step: 1, init: 25, marks: [16, 25, 36, 49, 64, 81, 100] },
    { key: 'lv', type: 'choice', label: '信頼度', init: 95, options: [[95, '$95\\%$'], [99, '$99\\%$']] },
    { key: 'v', type: 'choice', label: '見せ方', init: 'n', options: [['n', '図だけ'], ['g', '割合のグラフも'], ['h', '$m$ をかくす']] }
  ],
  layout: 'row',
  plots: [
    { ratio: 1.02, title: `<b style="color:${C.main}">━●━ $m$ を含む</b>　<b style="color:${C.max}">╍○╍ 含まない</b>　（●○は標本平均 $\\overline{X}$）`,
      view: { x: [34.2, 65.8], y: [0, 1], pad: [6, 8, 6, 8] },
      draw(g, s) {
        // 上から「標本平均の分布」「目盛り」「40本の区間」。高さは画面の大きさに合わせて分ける
        const r = S(s), H = g.h - g.pad[0] - g.pad[2], f = g.fs, strip = 1.5 * f / H, top = .25, y0 = 1 - top, yl = y0 - strip, dy = yl / (L + 1.5), Y = i => yl - (i ? i + 1.7 : .7) * dy;
        const peak = M.pdf(m, M.NMAX), c = x => y0 + M.pdf(x, s.n) / peak * (top - .012), a = m - r.h, b = m + r.h, u = g.u, tail = s.lv === 95 ? '2.5%' : '0.5%', w = clamp(dy * H * .42 / u, 2, 4.6);
        if (s.v !== 'h') {
          g.poly([[a, 0], [b, 0], [b, yl], [a, yl]], { fill: C.band, fop: .5, color: 'none' });
          g.area(c, () => y0, a, b, { fill: C.band, fop: .75 });
          g.area(c, () => y0, g.x0, a, { fill: C.max, fop: .55 }).area(c, () => y0, b, g.x1, { fill: C.max, fop: .55 });
          for (const x of [a, b]) g.seg([x, 0], [x, yl], { color: C.gold, w: 1.6, dash: true }).seg([x, y0], [x, c(x)], { color: C.gold, w: 2.2 });
          g.seg([m, 0], [m, yl], { color: C.accent, w: 3 }).seg([m, y0], [m, c(m)], { color: C.accent, w: 3 });
          g.fn(c, { color: C.sub, w: 3.4 });
          for (const [x, an, d] of [[a, 'r', -1], [b, 'l', 1]]) g.text(x, y0, tail, { fixed: true, anchor: an, dx: d * 7 * u, dy: -1.05 * f, color: C.max, bold: true, size: .9 });
          g.text(g.x0, 1, '\\bar{X} の分布', { fixed: true, anchor: 'l', dy: .95 * f, color: C.sub, bold: true });
          g.text(g.x1, 1, `標準偏差 ${num(sd / Math.sqrt(s.n))}`, { fixed: true, anchor: 'r', dy: .95 * f, color: C.sub, bold: true });
        } else {
          g.text(50, y0 + top / 2, '母平均 m はどこにあるだろう？', { fixed: true, color: C.gray, bold: true, size: 1.1 });
        }
        g.seg([g.x0, y0], [g.x1, y0], { color: C.ink, w: 1.8 });
        for (const x of [35, 40, 45, 50, 55, 60, 65]) { g.seg([x, y0], [x, y0 - 5 * u / H], { color: C.ink, w: 1.6 }); const is = x === m && s.v !== 'h'; g.text(x, y0, is ? 'm=50' : String(x), { fixed: true, dy: f * .85, size: is ? 1 : .85, bold: is, color: is ? C.accent : '#334155' }); }
        r.rows.forEach((q, i) => {
          const miss = !q.hit && s.v !== 'h', col = miss ? C.max : C.main, y = Y(i), one = i === 0 && !miss;
          const lw = miss ? w * 1.35 : one ? w * 1.25 : w * .8, cap = lw * u / 2 / g.kx; // 丸い端の分だけ縮め、見た目の端を正しい値にする
          g.seg([q.lo + cap, y], [q.hi - cap, y], { color: col, w: lw, op: miss || one ? 1 : .62, dash: miss ? `${(8 * u).toFixed(1)} ${(5 * u).toFixed(1)}` : false });
          g.pt(q.x, y, { color: col, r: clamp(dy * H * .4 / u, 2.6, miss ? 6 : 4.4), open: miss });
        });
        // m をぎりぎり含む・含まない区間は、近い方の端の値を反対側に書いて見分ける
        if (s.v !== 'h') { let was = -9; r.rows.forEach((q, i) => { const e = q.x < m ? q.hi : q.lo, L = q.x < m; if (!i || Math.abs(e - m) > .25 || i - was < 3) return; was = i;
          const t = Math.abs(e - m) < .005 ? e.toFixed(3) : f2(e); g.text(L ? q.lo : q.hi, Y(i), `${L ? '右端' : '左端'} ${t}`, { fixed: true, anchor: L ? 'r' : 'l', dx: (L ? -7 : 7) * u, dy: f * .05, size: .72, bold: true, color: q.hit ? C.main : C.max }); }); }
        const lf = g.X(r.rows[0].lo) > 3.6 * f; g.text(lf ? r.rows[0].lo : r.rows[0].hi, Y(0), '1本目', { fixed: true, anchor: lf ? 'r' : 'l', dx: (lf ? -8 : 8) * u, dy: f * .1, size: .9, bold: true, color: r.rows[0].hit || s.v === 'h' ? C.main : C.max });
      } },
    { ratio: .7, when: s => s.v === 'g', title: `<b style="color:${C.accent}">1回目からの合計で $m$ を含む割合</b>（灰色の点は1回ごと）`, view: { x: [-190, 2330], y: [77.5, 102], pad: [12, 14, 26, 14] },
      draw(g, s) {
        const t = M.total(s.k, s.n, s.lv), P = t.map((v, i) => [(i + 1) * L, 100 * v / ((i + 1) * L)]), e = P[P.length - 1];
        for (const y of [80, 85, 90, 95, 100]) g.seg([0, y], [2060, y], { color: '#e2e8f0', w: 1.2 });
        g.axes({ x: '', y: '', origin: false, xticks: [[400, '400'], [800, '800'], [1200, '1200'], [1600, '1600'], [2000, '2000']], yticks: [80, 85, 90, 95, 100].filter(y => y !== s.lv).map(y => [y, String(y)]) });
        g.seg([0, s.lv], [2060, s.lv], { color: C.gold, w: 3, dash: true }).text(0, s.lv, String(s.lv), { fixed: true, anchor: 'r', dx: -7 * g.u, color: C.gold, bold: true, size: .95 });
        t.forEach((v, i) => g.pt((i + 1) * L, 100 * (v - (t[i - 1] || 0)) / L, { color: '#94a3b8', r: 3.6 }));
        if (P.length > 1) g.poly(P, { close: false, color: C.accent, w: 4 });
        g.pt(e[0], e[1], { color: C.accent, r: 7 });
        if (P.length === 1) g.text(1030, 85.2, '標本をとり直すと、線が右へのびる', { fixed: true, color: '#334155', size: .9 });
        g.text(1030, 81.6, `${e[0]}本で ${f1(e[1])}%`, { fixed: true, secret: true, color: C.accent, bold: true, size: 1.1 });
        g.text(0, 101.4, '割合(%)', { fixed: true, anchor: 'l', dx: 10 * g.u, size: .82, color: '#334155' }); g.text(g.x1, 79, '区間の本数', { fixed: true, anchor: 'r', size: .82, color: '#334155' });
      } }
  ],
  formula: s => { const e = `\\dfrac{${z(s)}\\,\\sigma}{\\sqrt{n}}`; return `$\\overline{X}-${e}\\leqq m\\leqq\\overline{X}+${e}$`; },
  readout: s => { const r = S(s), q = r.rows[0], t = M.total(s.k, s.n, s.lv).pop(), N = s.k * L; return [
    ['1本目', `$\\overline{X}=${f2(q.x)}$ → $${f2(q.lo)}\\leqq m\\leqq ${f2(q.hi)}$`, C.main],
    ['区間の幅', `$2\\times ${z(s)}\\times\\dfrac{${sd}}{\\sqrt{${s.n}}}=${f2(2 * r.h)}$`, C.gold],
    ['含まない', s.v === 'h' ? '見えない（$m$ が分からないため）' : `$40$ 本中 $${L - r.hits}$ 本`, C.max],
    ['1回目からの合計', s.v === 'h' ? '見えない' : `$${N}$ 本中 $${t}$ 本が含む（$${f1(100 * t / N)}\\%$）`, C.accent]]; },
  questions: [
    { q: '信頼度 $95\\%$ なら、$40$ 本のうち $m$ を含まないのは $40\\times0.05=2$ 本のはず。ところが1回目は $4$ 本ある。計算を間違えたのだろうか。標本をとり直す前に、2回目以降の本数を予想しよう。', set: { k: 1, n: 25, lv: 95, v: 'n' },
      a: '間違いではない。含まない本数は<b>回ごとにばらつく</b>（5回目は $5$ 本、7回目は $0$ 本）。$95\\%$ は1回ごとに守られる約束ではなく、<b>同じ方法を何度もくり返したときの割合</b>。$50$ 回分の $2000$ 本を合わせると、含む割合は $95\\%$ に近くなる。', show: { k: 50, n: 25, lv: 95, v: 'g' } },
    { q: '$n$ を $25$ から $100$ に増やします。次の2つは増える、減る、ほとんど変わらないのどれだろう。<br>① 区間の幅　② $m$ を含まない区間の割合', set: { k: 1, n: 25, lv: 95, v: 'n' },
      a: '①は<b>半分</b>になる（$7.84\\to3.92$）。②は<b>ほとんど変わらない</b>。区間が短くなると外れやすくなりそうだが、標本平均の散らばり（上の山）も同じ割合で狭くなる。つり合って、含まない割合は約 $5\\%$ のまま。', show: { k: 50, n: 100, lv: 95, v: 'g' } },
    { q: '$m$ を含まない区間の $\\overline{X}$（○）は、図のどこにあるだろう。色のついた帯と見比べて、帯の幅が何を表すのかを説明しよう。', set: { k: 5, n: 25, lv: 95, v: 'n' },
      a: '○はすべて<b>帯の外</b>にある。帯は $m$ から左右に $1.96\\times\\dfrac{\\sigma}{\\sqrt n}$ の範囲で、区間の片側の長さと同じ。$\\overline{X}$ が帯の中にあれば区間は $m$ に届き、外なら届かない。帯の外に出る確率が、上の山の両すその面積 $2.5\\%+2.5\\%$。信頼度を $99\\%$ にすると帯も区間も約 $1.3$ 倍に広がり、外れにくくなる代わりに、推定は大まかになる。', show: { k: 5, n: 25, lv: 99, v: 'n' } },
    { q: '実際の調査では標本は1組だけで、$m$ も見えない。1本目の区間を見て「$m$ がこの区間に入っている確率は $95\\%$」と言ってよいだろうか。$m$ をかくして考えよう。', set: { k: 1, n: 25, lv: 95, v: 'h' },
      a: '正確には言えない。$m$ は動かない1つの値で、計算し終えた区間も動かない。だから、含むか含まないかは<b>もう決まっている</b>（分からないだけ）。ばらつくのは標本ごとに変わる区間のほう。「$95\\%$ の割合で $m$ を含む区間を作れる<b>方法</b>で求めた」と言うのが正しい。', show: { k: 1, n: 25, lv: 95, v: 'n' } }
  ],
  explain: `<h3>区間はどうやって出てくるか</h3><p>母標準偏差が $\\sigma$ の母集団から大きさ $n$ の標本をとる。$n$ が大きいとき、標本平均 $\\overline{X}$ は近似的に正規分布 $N\\left(m,\\ \\dfrac{\\sigma^2}{n}\\right)$ に従う（母集団が正規分布なら $n$ が小さくてもよい。この画面はその場合）。$P(-1.96\\leqq Z\\leqq1.96)=0.95$ だから</p>
<p>$$P\\left(m-1.96\\dfrac{\\sigma}{\\sqrt n}\\leqq\\overline{X}\\leqq m+1.96\\dfrac{\\sigma}{\\sqrt n}\\right)=0.95$$</p><p>これは「$\\overline{X}$ が帯の中に入る確率」。不等式を $m$ について解き直すと「区間が $m$ を含む確率」になる。</p>
<p>$$P\\left(\\overline{X}-1.96\\dfrac{\\sigma}{\\sqrt n}\\leqq m\\leqq\\overline{X}+1.96\\dfrac{\\sigma}{\\sqrt n}\\right)=0.95$$</p><p>どちらも、ばらつくのは $\\overline{X}$ であって $m$ ではない。</p>
<h3>何を変えると何が変わるか</h3><table><tr><th>変えるもの</th><th>区間の幅</th><th>$m$ を含む割合</th></tr><tr><td>標本をとり直す</td><td>同じ（位置だけ動く）</td><td>1回ごとにばらつき、合計は一定に近づく</td></tr><tr><td>$n$ を $4$ 倍</td><td>$\\dfrac12$ 倍</td><td>変わらない</td></tr><tr><td>信頼度 $95\\%\\to99\\%$</td><td>$\\dfrac{2.58}{1.96}\\fallingdotseq1.32$ 倍</td><td>約 $99\\%$ に増える</td></tr></table>
<h3>母比率の推定</h3><p>大きさ $n$ の標本での比率（標本比率）を $R$ とする。$n$ が大きいとき、母比率 $p$ に対する信頼度 $95\\%$ の信頼区間は、$\\sigma$ のところを $\\sqrt{R(1-R)}$ に替えた形になる。</p><p>$$R-1.96\\sqrt{\\dfrac{R(1-R)}{n}}\\leqq p\\leqq R+1.96\\sqrt{\\dfrac{R(1-R)}{n}}$$</p>
<h3>つまずきやすい所</h3><ul><li>「データの $95\\%$ がこの区間に入る」という意味ではない。区間は<b>平均</b>の推定で、1つ1つのデータの範囲ではない。</li><li>幅は $n$ ではなく $\\sqrt n$ に反比例する。幅を $\\dfrac13$ にするには $n$ を $9$ 倍にする。</li><li>母標準偏差 $\\sigma$ が分からないときは、$n$ が大きければ標本の標準偏差で代用する。</li><li>この画面の標本は、計算で作った決まった数の列。同じ番号を選べば、いつでも同じ図になる。</li></ul>`,
  exercises: [
    { level: '基本', q: 'ある機械が作る袋の重さは、母標準偏差が $6\\,\\mathrm{g}$ である。$144$ 袋を無作為に選んで量ると、平均は $202.50\\,\\mathrm{g}$ だった。この機械が作る袋の重さの平均 $m$ を、信頼度 $95\\%$ で推定せよ。', hint: '$\\dfrac{\\sigma}{\\sqrt n}=\\dfrac{6}{\\sqrt{144}}$ を先に求める。',
      a: '$\\dfrac{6}{\\sqrt{144}}=0.5$ なので $1.96\\times0.5=0.98$。<br>$202.50-0.98\\leqq m\\leqq202.50+0.98$ より $201.52\\leqq m\\leqq203.48$（$\\mathrm{g}$）' },
    { level: '基本', q: '高校生 $400$ 人を無作為に選んで調べると、$80$ 人が電車で通学していた。高校生全体で電車通学をする人の割合 $p$ を、信頼度 $95\\%$ で推定せよ。小数第3位まで求めよ。', hint: '標本比率は $R=\\dfrac{80}{400}=0.2$。',
      a: '$\\sqrt{\\dfrac{0.2\\times0.8}{400}}=\\dfrac{0.4}{20}=0.02$ なので $1.96\\times0.02=0.0392$。<br>$0.2-0.0392\\leqq p\\leqq0.2+0.0392$ より $0.161\\leqq p\\leqq0.239$' },
    { level: '標準', q: '母標準偏差が $15$ の母集団の母平均を、信頼度 $95\\%$ で推定したい。信頼区間の幅（右端 $-$ 左端）を $6$ 以下にするには、標本の大きさ $n$ を少なくともいくつにすればよいか。', hint: '幅は $2\\times1.96\\times\\dfrac{15}{\\sqrt n}$。',
      a: '$2\\times1.96\\times\\dfrac{15}{\\sqrt n}\\leqq6$ より $\\sqrt n\\geqq9.8$。両辺は正だから $n\\geqq96.04$。$n$ は自然数なので、少なくとも $97$。' },
    { level: '標準', q: '$20$ 人の生徒が、同じ母集団から別々に標本をとり、それぞれ信頼度 $95\\%$ の信頼区間を1つずつ作る。<br>(1) 母平均を含まない区間を作ってしまう生徒の人数の期待値を求めよ。<br>(2) $20$ 人全員の区間が母平均を含む確率を求めよ。$0.95^{10}=0.599$ とする。', hint: '「含まない」が起こる確率 $0.05$ の試行を $20$ 回くり返す（二項分布）。',
      a: '(1) 二項分布 $B(20,\\,0.05)$ に従うので、期待値は $20\\times0.05=1$（人）<br>(2) $0.95^{20}=0.599^2\\fallingdotseq0.36$。1人も外さないほうが珍しく、約 $64\\%$ の確率で、少なくとも1人の区間は母平均を含まない。' },
    { level: '発展', q: '母比率 $p$ を信頼度 $95\\%$ で推定する。標本比率 $R$ がどんな値になっても信頼区間の幅が $0.05$ 以下になるようにしたい。標本の大きさ $n$ を少なくともいくつにすればよいか。', hint: '$R(1-R)$ の最大値を平方完成で求める。',
      a: '$R(1-R)=-\\left(R-\\dfrac12\\right)^2+\\dfrac14\\leqq\\dfrac14$ なので、幅は最大で $2\\times1.96\\times\\dfrac{1}{2\\sqrt n}=\\dfrac{1.96}{\\sqrt n}$（$R=\\dfrac12$ のとき）。<br>$\\dfrac{1.96}{\\sqrt n}\\leqq0.05$ より $\\sqrt n\\geqq39.2$、$n\\geqq1536.64$。よって少なくとも $1537$。' }
  ],
  thumb: { k: 5, n: 25 }, thumbPlot: 0
});
})();
