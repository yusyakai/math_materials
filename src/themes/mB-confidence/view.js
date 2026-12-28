(() => {
const { C, clamp, num, prog } = MA, M = MA.math['mB-confidence'], { m, L } = M;
const S = s => M.set(s.k, s.n, s.lv);
const eq = v => (Math.abs(v * 100 - Math.round(v * 100)) < 1e-7 ? '=' : '\\fallingdotseq ') + num(v);
const zc = s => M.Z[s.lv], D = s => `${zc(s)}\\dfrac{10}{\\sqrt n}`;
const STEPS = s => ['$\\overline X$ の分布は $N\\Bigl(m,\\ \\dfrac{10^2}n\\Bigr)$。$m$ は、実際には分からない値。', `標準化して $|Z|\\leqq${zc(s)}$ となる確率が $${s.lv / 100}$。だから $\\overline X$ は、$m$ から $\\,{d=${D(s)}}$ 以内に $${s.lv}\\%$ の確率で入る。`, '標本を1組とる。$\\overline X$ から左右に、同じ長さ $d$ ずつのばしたものが信頼区間。',
  '$\\overline X$ が帯の中なら、$m$ との距離は $d$ 以下。だから区間は $m$ に届き、$m$ を含む。', '別の標本。$\\overline X$ が帯の外だと、$m$ との距離が $d$ より大きい。区間は $m$ を含まない。', `$40$ 組くり返す。約 $${s.lv}\\%$ が帯に入るので、区間も約 $${s.lv}\\%$ が $m$ を含む。含まないのは平均 $\\,{40\\times${s.lv === 95 ? '0.05=2' : '0.01=0.4'}}$ 本。`];
MA.define({
  id: 'mB-confidence', subject: 'B', unit: '統計的な推測',
  title: '信頼区間の「95%」の意味',
  lead: '標本平均が $m$ の近くに入る確率が $95\\%$ だから、標本平均から同じ長さだけのばした区間も、$95\\%$ の確率で $m$ を含む。',
  problem: s => `母集団 $N(m,10^2)$ から大きさ $n$ の標本をとる。$m$ の信頼度 $${s.lv}\\%$ の信頼区間を求めよ。$40$ 組くり返すと、$m$ を含まない区間は平均何本か。`,
  vary: '標本のとり直し（回）、$n$（標本の大きさ）',
  params: [
    { key: 'lv', type: 'choice', pick: true, keep: true, label: '信頼度', init: 95, options: [[95, '$95\\%$'], [99, '$99\\%$']] },
    { key: 'st', type: 'step', init: 0, ms: 1700, steps: STEPS },
    { key: 'k', label: '標本をとり直す（回）', name: '標本の番号', min: 1, max: M.SETS, step: 1, init: 1, marks: [1, 10, 20, 30, 40, 50] },
    { key: 'n', label: '$n$', name: '標本の大きさ', min: M.NMIN, max: M.NMAX, step: 1, init: 25, marks: [16, 25, 36, 49, 64, 81, 100] }
  ],
  plots: [
    { ratio: .94, view: { x: [34.2, 65.8], y: [0, 1], pad: [6, 8, 6, 8] },
      draw(g, s) {
        // 上から「標本平均の分布」「m の文字」「区間」。段階5で分布を小さくして、40本の場所をあける
        const r = S(s), st = s.st, P = (i, x, y) => prog(st, i, x, y), H = g.h - g.pad[0] - g.pad[2], f = g.fs, u = g.u, strip = 1.6 * f / H, top = .5 - .24 * P(5, 0, .4), y0 = 1 - top, yl = y0 - strip, h = r.h, a = m - h, b = m + h, tail = s.lv === 95 ? '2.5%' : '0.5%';
        const peak = M.pdf(m, M.NMAX) * (1 - (1 - P(5, 0, .4)) * (1 - M.pdf(m, s.n) / M.pdf(m, M.NMAX))), c = x => y0 + M.pdf(x, s.n) / peak * (top - .02), band = P(1), all = P(5, .3, 1);
        if (band > 0) { const A = m - h * band, B = m + h * band; g.poly([[A, 0], [B, 0], [B, yl], [A, yl]], { fill: C.band, fop: .5, color: 'none' }).area(c, () => y0, A, B, { fill: C.band, fop: .8 }); for (const x of [A, B]) g.seg([x, 0], [x, yl], { color: C.gold, w: 1.6, dash: true }).seg([x, y0], [x, c(x)], { color: C.gold, w: 2.2 }); }
        if (band === 1) { g.area(c, () => y0, g.x0, a, { fill: C.max, fop: .55 }).area(c, () => y0, b, g.x1, { fill: C.max, fop: .55 }); for (const [x, an, d] of [[a, 'r', -1], [b, 'l', 1]]) g.text(x, y0, tail, { fixed: true, anchor: an, dx: d * (7 + 13 * (1 - P(5, 0, .4))) * u, dy: -1.05 * f, color: C.max, bold: true, size: .9 }); // 帯の外にある割合
          if (st < 5) g.text(m, y0, `${s.lv}%`, { fixed: true, dy: -1.6 * f, color: C.gold, bold: true, size: 1.1 }); }
        g.seg([m, 0], [m, yl], { color: C.accent, w: 3 }).seg([m, y0], [m, c(m)], { color: C.accent, w: st < 5 && band ? 1.5 : 3, dash: st < 5 && band > 0 });
        g.fn(c, { color: C.sub, w: 3.4 }).text(g.x0, 1, '\\bar{X} の分布', { fixed: true, anchor: 'l', dy: .95 * f, color: C.sub, bold: true });
        g.seg([g.x0, y0], [g.x1, y0], { color: C.ink, w: 1.8 }).text(m, y0, 'm', { fixed: true, dy: f * .85, bold: true, color: C.accent });
        // d：m から帯の端まで。段階2で、同じ長さのまま標本平均の左右へ移す
        const E = M.pick(s.k, s.n, s.lv), yd = yl * .9, ex = [[E.hit, yl * .6, P(2, 0, .25), P(2, .25, 1), 2], [E.miss, yl * .22, P(4, 0, .25), P(4, .25, 1), 4]], fade = 1 - P(5, 0, .3);
        const len = (x0, x1, y, o) => { const t = 5 * u / g.ky; g.seg([x0, y], [x1, y], { color: C.gold, w: 5, op: o }).seg([x0, y - t], [x0, y + t], { color: C.gold, w: 2.5, op: o }).seg([x1, y - t], [x1, y + t], { color: C.gold, w: 2.5, op: o }); };
        if (band === 1 && fade > 0) { for (const e of [-1, 1]) { len(m, m + e * h, yd, fade); if (fade === 1) g.text(m + e * h / 2, yd, 'd', { fixed: true, dy: .85 * f, color: C.gold, bold: true }); }
          for (const [q, y, on, mv, at] of ex) { if (!q || on <= 0) continue; const col = q.hit ? C.main : C.max, x = m + (q.x - m) * mv, Y = yd + (y - yd) * mv;
            g.pt(q.x, y0, { color: col, r: 6, open: !q.hit }).seg([q.x, y0], [q.x, y], { color: col, w: 1.6, dash: true, op: fade }).pt(q.x, y, { color: col, r: 7, open: !q.hit });
            if (mv < 1) { for (const e of [-1, 1]) len(x, x + e * h, Y, 1); continue; }
            g.seg([q.lo, y], [q.hi, y], { color: col, w: 5, dash: !q.hit, op: fade }); for (const e of [q.lo, q.hi]) g.seg([e, y - 6 * u / g.ky], [e, y + 6 * u / g.ky], { color: col, w: 3, op: fade });
            if (fade < 1) continue; const s0 = q.x > m ? -1 : 1; for (const e of [-1, 1]) g.text(q.x + e * h * ([.5, .3, .72].find(t => Math.abs(q.x + e * h * t - m) * g.kx > .8 * f) ?? .5), y, 'd', { fixed: true, dy: .9 * f, color: C.gold, bold: true });
            if (st >= (at === 2 ? 3 : 4)) { g.seg([q.x, y], [m, y], { color: C.accent, w: 8, op: .55 }); if (q.hit) g.text(s0 > 0 ? q.lo : q.hi, y, 'm を含む', { fixed: true, anchor: s0 > 0 ? 'r' : 'l', dx: -s0 * 8 * u, color: col, bold: true }); else g.text(m, y, 'm を含まない', { fixed: true, anchor: s0 > 0 ? 'l' : 'r', dx: s0 * 9 * u, color: col, bold: true }); /* 区間が届いていない側に書く */ } } }
        if (all > 0) { const dy = yl / (L + .6), w = clamp(dy * H * .42 / u, 2, 4.6);
          r.rows.forEach((q, i) => { if (i >= all * L) return; const miss = !q.hit, col = miss ? C.max : C.main, y = yl - (i + .9) * dy;
            const lw = miss ? w * 1.35 : w * .8, cap = lw * u / 2 / g.kx; // 丸い端の分だけ縮め、見た目の端を正しい値にする
            g.seg([q.lo + cap, y], [q.hi - cap, y], { color: col, w: lw, op: miss ? 1 : .62, dash: miss ? `${(8 * u).toFixed(1)} ${(5 * u).toFixed(1)}` : false });
            g.pt(q.x, y, { color: col, r: clamp(dy * H * .4 / u, 2.6, miss ? 6 : 4.4), open: miss }); }); }
      } }
  ],
  table: s => { if (s.st < 5) return null; const r = S(s), rt = Math.sqrt(s.n), c = s.k * L - M.total(s.k, s.n, s.lv).pop(); return { title: '$m$ を含まない区間の本数', rows: [
    ['今回の $40$ 本', { calc: 'now', label: '本数', ask: 'を数える', value: `$${L - r.hits}$ 本` }],
    [`$${s.k}$ 回目まで`, { calc: 'avg', label: '平均', value: `$\\dfrac{${c}}{${s.k}}${eq(c / s.k)}$ 本` }], ['区間の幅', { calc: 'w', label: `$2\\times${zc(s)}\\times\\dfrac{10}{${Number.isInteger(rt) ? rt : `\\sqrt{${s.n}}`}}$`, value: `${/=/.test(eq(2 * r.h)) ? '' : '約 '}$${num(2 * r.h)}$` }]] }; },
  readout: s => s.st < 2 ? [] : [['信頼区間', `$\\overline X-${D(s)}\\leqq m\\leqq\\overline X+${D(s)}$`, C.main]],
  points: [
    '信頼度 $95\\%$：$\\overline{X}-1.96\\dfrac{\\sigma}{\\sqrt n}\\leqq m\\leqq\\overline{X}+1.96\\dfrac{\\sigma}{\\sqrt n}$（$99\\%$ は $2.58$）',
    '$95\\%$ は「何度もくり返すと、作った区間の約 $95\\%$ が $m$ を含む」という意味。',
    '含まない本数の目安：$40\\times0.05=2$（本）。$99\\%$ なら $40\\times0.01=0.4$（本）',
    '$n$ を $4$ 倍にすると、区間の幅は $\\dfrac12$ 倍。$m$ を含む割合は変わらない。'
  ],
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
  thumb: { k: 5, n: 25, st: 5 }, thumbPlot: 0
});
})();
