(() => {
const { C, num, clamp, prog } = MA, M = MA.math['mB-normal'];
const S = s => M.solve(s), f4 = v => v.toFixed(4);
/** 軸の下に「目盛り」「範囲の端」の2段を置けるだけの余白をとる */
const below = (top, w, h) => { const r = 3.5 * clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24); return [-top * r / Math.max(60, h - 24 - r), top]; };
/** 軸の下の2段の文字は、余白に入る大きさにおさえる（文字を大きくしたとき） */
const low = g => Math.min(g.fs, (g.h - g.Y(0)) / 3.6);
/** 範囲の両端の名前を2段目に。近いときは左右に振り分けて重ねない */
const ends = (g, L) => {
  const f = low(g), frac = L.some(l => /frac/.test(l[1])), y = (frac ? 2.55 : 2.05) * f;
  const p = L.map(([x, t]) => { const w = (/frac/.test(t) ? 2.2 : t.length * .62 + .2) * f; return { t, w, c: clamp(g.X(x), w / 2 + 3, g.w - w / 2 - 3) }; });
  if (p.length === 2) { const need = (p[0].w + p[1].w) / 2 + f * .4, d = need - (p[1].c - p[0].c); if (d > 0) { p[0].c -= d / 2; p[1].c += d / 2; const l = p[0].w / 2 + 3 - p[0].c, r = p[1].c + p[1].w / 2 + 3 - g.w; if (l > 0) { p[0].c += l; p[1].c += l; } if (r > 0) { p[0].c -= r; p[1].c -= r; } } }
  p.forEach(q => g.text(g.ux(q.c), 0, q.t, { fixed: true, anchor: 'm', dy: y, size: f / g.fs, color: C.gold, bold: true }));
};
/** 表のボタンの中で場所をとらないように、記号の前後のすき間をつめる */
const tight = x => x.replace(/\\[lg]eqq|[+-]/g, c => `{${c}}`);
/** 範囲の端の名前。i=0：もとの図、1：m だけ動かしたあと、2：標準化したあと */
const name = (s, i) => +s.mode ? ['-', '+'].map(e => { const k = s.mode === '1' ? '' : s.mode; return i === 0 ? `m${e}${k}σ` : `${e === '-' ? '-' : ''}${i === 1 ? `${k}σ` : s.mode}`; }) : ['a', 'b'].map(t => i === 0 ? t : i === 1 ? `${t}-m` : `\\frac{${t}-m}{σ}`);
const END = s => +s.mode ? `$\\pm${s.mode}$` : s.mode === 'u' ? '$\\dfrac{a-m}{\\sigma}$' : '$\\dfrac{a-m}{\\sigma},\\ \\dfrac{b-m}{\\sigma}$';
/** 標準化してよい理由：細い長方形1本の「幅×高さ」が、もとと同じになることを追う */
const STEPS = s => ['求めるのは、色の部分の面積。でも、面積の表があるのは $N(0,\\ 1)$ だけ。', '色の部分を細く切る。1本は長方形とみて、面積は 幅 $w$ × 高さ $h$', 'まず $m$ だけ左へ動かす。形は変わらないので、面積も同じ。',
  '次に、横を $\\dfrac1\\sigma$ 倍に縮める。幅は $\\dfrac w\\sigma$ になり、面積も全体が $\\dfrac1\\sigma$ 倍に減ってしまう。', '全体の確率は $1$ なので、高さを $\\sigma$ 倍に戻す。${\\dfrac w\\sigma\\times\\sigma h=wh}$ で、面積はもとと同じ。', `これが $N(0,\\ 1)$ の曲線。範囲の端は ${END(s)}。同じ面積を、表で求められる。`];
const free = s => s.mode === 'f' || s.mode === 'u';
const toFree = (v, s) => { const r = S(s); return +s.mode && (v === 'f' || v === 'u') ? { a: r.lo, b: r.hi } : {}; };
const rng = (v, l, h) => h === null ? `${v}\\geqq ${l}` : `${l}\\leqq ${v}\\leqq ${h}`;
/** 求める確率の範囲を文字で書いた端 */
const tex = s => +s.mode ? ['-', '+'].map(e => `m${e}${s.mode === '1' ? '' : s.mode}\\sigma`) : ['a', s.mode === 'f' ? 'b' : null];
MA.define({
  id: 'mB-normal', subject: 'B', unit: '統計的な推測',
  title: '正規分布と確率（標準化）',
  lead: '平均 $m$ と標準偏差 $\\sigma$ を動かして、曲線を $N(0,\\ 1)$ に移しても<b>面積が変わらない理由</b>を確かめる。',
  problem: s => `確率変数 $X$ が正規分布 $N(m,\\ \\sigma^2)$ に従うとき、確率 $P(${rng('X', ...tex(s))})$ を求めよ。`,
  vary: s => `平均 $m$、標準偏差 $\\sigma$${s.mode === 'f' ? '、範囲の両端 $a,\\ b$' : s.mode === 'u' ? '、範囲の端 $a$' : ''}`,
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '範囲', init: 'f', onset: toFree, options: [['f', '$a\\leqq X\\leqq b$'], ['u', '$X\\geqq a$'], ['1', '$m\\pm\\sigma$'], ['2', '$m\\pm2\\sigma$']] },
    { key: 'st', type: 'step', init: 0, ms: 1700, steps: STEPS },
    { key: 'm', label: '$m$', name: '平均', min: 4, max: 8, step: .5, init: 6, marks: [4, 6, 8] },
    { key: 'sd', label: '$\\sigma$', name: '標準偏差', min: 1.5, max: 3, step: .5, init: 2, marks: [1.5, 2, 3] },
    { key: 'a', label: '$a$', name: 'a', min: M.LO, max: M.HI - .5, step: .5, init: 4, marks: [0, 5, 10], when: free },
    { key: 'b', label: '$b$', name: 'b', min: M.LO + .5, max: M.HI, step: .5, init: 9, marks: [0, 5, 10], when: s => s.mode === 'f' }
  ],
  normalize: s => s.b < s.a + .5 ? { b: s.a + .5 } : {},
  thumb: { st: 5 },
  plots: [
    { ratio: .74, view: (s, w, h) => ({ x: [-4.3, 15.7], y: below(.44, w, h), pad: [6, 14, 6, 14] }),
      handles: s => { if (s.st > 1) return []; const r = S(s), h = [{ x: s.m, y: r.top, name: '平均 m', move: x => ({ m: x }) }]; if (free(s)) h.push({ x: s.a, y: 0, name: 'a', move: (x, y, q) => ({ a: q.mode === 'f' ? Math.min(x, q.b - .5) : x }) }); if (s.mode === 'f') h.push({ x: s.b, y: 0, name: 'b', move: (x, y, q) => ({ b: Math.max(x, q.a + .5) }) }); return h; },
      draw(g, s) {
        const r = S(s), st = s.st, P = i => prog(st, i), { m, sd } = s, T = M.move(s, P(2), P(3), P(4)), f = x => M.pdf(x, m, sd), u = g.u, fs = g.fs, c = M.cuts({ ...r, m, sd }), hi = r.hi ?? m + 4.5 * sd, now = st === Math.round(st), i = st >= 3 ? 2 : st >= 2 ? 1 : 0;
        const curve = (V, o) => g.param(x => [V.X(x), V.Y(f(x))], { from: m - 4.5 * sd, to: m + 4.5 * sd, ...o }), fill = (V, o) => g.poly([[V.X(r.lo), 0], ...MA.range(0, 80).map(k => { const x = r.lo + (hi - r.lo) * k / 80; return [V.X(x), V.Y(f(x))]; }), [V.X(hi), 0]], { color: 'none', ...o });
        // もとの図の跡
        if (st > 1) { const V = M.move(s, 0, 0, 0); fill(V, { fill: C.max, fop: .13 }); curve(V, { color: '#94a3b8', w: 2, dash: true }); if (st < 5) g.rect(c.x, 0, c.w, c.h, { fill: C.gold, fop: .22, color: C.gold, w: 2, dash: true }); if (now && (st === 3 || st === 4)) g.text(c.x + c.w / 2, c.h, 'w', { fixed: true, dy: -fs, color: C.gold }).text(c.x + c.w, c.h * .3, 'h', { fixed: true, anchor: 'l', dx: 5 * u, color: C.gold }); }
        g.arrow([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.8, head: 8 });
        fill(T, { fill: C.max, fop: .34 });
        if (st > 0) { const o = MA.round(P(1), 3); for (const x of c.list) g.seg([T.X(x), 0], [T.X(x), T.Y(f(x))], { color: C.max, w: 1.3, op: o }); g.rect(T.X(c.x), 0, c.w * T.kx, T.Y(c.h), { fill: C.gold, fop: MA.round(.6 * o, 3), color: C.gold, w: 3, op: o }); }
        g.seg([T.X(m), 0], [T.X(m), T.Y(r.top)], { color: C.gray, w: 1.8, dash: true });
        curve(T, { w: 4.5 });
        const a = T.X(r.lo), b = T.X(hi); g.seg([a, 0], [Math.min(b, g.x1), 0], { color: C.max, w: 6 }); g.pt(a, 0, { color: C.max, r: 6.5 }); if (r.hi !== null) g.pt(b, 0, { color: C.max, r: 6.5 });
        if (!now) return;
        const nm = name(s, i), L = [[a, nm[0]]]; if (r.hi !== null) L.push([b, nm[1]]); ends(g, L);
        const row = (x, t, col) => g.text(x, 0, t, { fixed: true, anchor: 'm', dy: low(g) * .98, size: low(g) / fs, bold: true, color: col });
        row(T.X(m), i ? '0' : 'm', '#334155'); if (i) row(m, 'm', '#94a3b8');
        // σ の長さ（もとの図と、できあがりの図）
        if (st === 0 || st === 5) { const y = T.Y(f(m + sd)), e = T.X(m + sd); g.seg([T.X(m), y], [e, y], { color: C.sub, w: 3.6 }).text(e, y, st ? '1' : 'σ', { fixed: true, anchor: 'l', dx: 10 * u, dy: -.35 * fs, color: C.sub, bold: true }); }
        // 長方形1本の幅と高さ
        if (st > 0 && st < 5) { const x = T.X(c.x), w = c.w * T.kx, h = T.Y(c.h), fr = st >= 3, lf = c.x + c.w / 2 < m; g.text(x + w / 2, h, fr ? '\\frac{w}{σ}' : 'w', { fixed: true, anchor: lf ? 'r' : 'l', dx: (lf ? 1 : -1) * w * g.kx / 2 + (lf ? -4 : 4) * u, dy: -(fr ? 1.2 : .85) * fs, color: C.gold, bold: true }).text(x + w, h * .3, st === 4 ? 'σh' : 'h', { fixed: true, anchor: 'l', dx: 5 * u, color: C.gold, bold: true }); }
        if (st >= 4) g.text(T.X(m + 1.15 * sd), T.Y(f(m + .8 * sd)), 'N(0, 1)', { fixed: true, anchor: 'l', dx: 6 * u, dy: -fs, color: C.main, bold: true });
      } }
  ],
  table: (s, on) => { if (s.st < 4) return null; const r = S(s), up = f4(M.area(r.lo, r.hi, s.m, s.sd)), dn = f4(M.area(r.z[0], r.z[1])), p = i => `p(${num(Math.abs(r.zr[i]))})`;
    const how = { tail: () => `0.5-${p(0)}`, big: () => `0.5+${p(0)}`, both: () => `${p(0)}+${p(1)}`, right: () => `${p(1)}-${p(0)}`, left: () => `${p(0)}-${p(1)}` }[r.how](), zs = i => (Math.abs(r.zr[i]) < 1e-9 ? '0' : num(r.zr[i]));
    return { rows: [['もとの面積', { calc: 'up', label: `$${tight(`P(${rng('X', ...tex(s))})`)}$`, value: `$${up}$` }], ['移した面積', { calc: 'dn', label: `$${tight(`P(${rng('Z', zs(0), r.hi === null ? null : zs(1))})`)}$`, value: `$${dn}$` }], ['表で計算', { calc: 'tab', label: `$${how}$`, value: `$${f4(r.P)}$` }]],
      note: `$p(z)=P(0\\leqq Z\\leqq z)$${r.exact ? (on('tab') && f4(r.P) !== up ? '。表の値は四捨五入なので少しずれる' : '') : '。$z$ は小数第2位に四捨五入'}` }; },
  points: [
    '標準化：$Z=\\dfrac{X-m}{\\sigma}$ は標準正規分布 $N(0,\\ 1)$ に従う。',
    '横を $\\dfrac1\\sigma$ 倍、縦を $\\sigma$ 倍にするので、面積（確率）は変わらない。',
    '範囲の端が、平均から<b>標準偏差いくつ分</b>かで確率が決まる。',
    '$P(m-\\sigma\\leqq X\\leqq m+\\sigma)\\fallingdotseq0.68$、$P(m-2\\sigma\\leqq X\\leqq m+2\\sigma)\\fallingdotseq0.95$'
  ],
  exercises: [
    { level: '基本', q: '$Z$ が標準正規分布 $N(0,\\,1)$ に従うとき、次の確率を求めよ。ただし $p(0.5)=0.1915,\\ p(1.5)=0.4332,\\ p(2)=0.4772$（$p(z)=P(0\\leqq Z\\leqq z)$、以下の問題も同じ）とする。<br>(1) $P(Z\\geqq 1.5)$　(2) $P(-0.5\\leqq Z\\leqq 2)$', hint: '曲線をかいて、求める所に色をぬる。右半分の面積は $0.5$。',
      a: '(1) 右半分から $0\\leqq Z\\leqq 1.5$ を除く。$0.5-0.4332=0.0668$<br>(2) $0$ で左右に分け、左側は対称に移す。$p(0.5)+p(2)=0.1915+0.4772=0.6687$' },
    { level: '基本', q: '$X$ が正規分布 $N(60,\\,25)$ に従うとき、次の確率を求めよ。$p(1)=0.3413,\\ p(2)=0.4772$ とする。<br>(1) $P(55\\leqq X\\leqq 70)$　(2) $P(65\\leqq X\\leqq 70)$', hint: '$25$ は分散なので $\\sigma=5$。',
      a: '$Z=\\dfrac{X-60}{5}$ とおくと $Z$ は $N(0,\\,1)$ に従う。<br>(1) $P(-1\\leqq Z\\leqq 2)=0.3413+0.4772=0.8185$<br>(2) $P(1\\leqq Z\\leqq 2)=0.4772-0.3413=0.1359$' },
    { level: '標準', q: 'ある工場の袋づめの重さは、平均 $200$ g、標準偏差 $4$ g の正規分布に従う。$194$ g 以上 $208$ g 以下を合格とするとき、$1000$ 袋のうち不合格はおよそ何袋か。一の位を四捨五入して答えよ。$p(1.5)=0.4332,\\ p(2)=0.4772$ とする。', hint: '先に合格の確率を求める。',
      a: '$\\dfrac{194-200}{4}=-1.5,\\ \\dfrac{208-200}{4}=2$ から、合格の確率は $0.4332+0.4772=0.9104$。<br>不合格の確率は $1-0.9104=0.0896$ なので、$1000\\times0.0896=89.6$。およそ $90$ 袋。' },
    { level: '標準', q: '得点が正規分布に従うとみなせる2つのテストがある。国語は平均 $58$ 点、標準偏差 $12$ 点、数学は平均 $44$ 点、標準偏差 $16$ 点。ある生徒は国語が $76$ 点、数学が $72$ 点だった。受験者全体の中での位置が高いのはどちらか。それぞれ上位およそ何％かも求めよ。$p(1.5)=0.4332,\\ p(1.75)=0.4599$ とする。', hint: '平均から標準偏差いくつ分だけ上かをくらべる。',
      a: '<p>国語：$z=\\dfrac{76-58}{12}=1.5$、$P(Z\\geqq1.5)=0.5-0.4332=0.0668$ で上位約 $6.7$％。</p><p>数学：$z=\\dfrac{72-44}{16}=1.75$、$P(Z\\geqq1.75)=0.5-0.4599=0.0401$ で上位約 $4.0$％。</p><p>点数は低いが、位置が高いのは<b>数学</b>。</p>' },
    { level: '発展', q: 'あるテストの得点は平均 $55$ 点、標準偏差 $15$ 点の正規分布に従うとみなせる。上位 $10$％に入るには、およそ何点以上とればよいか。得点は整数とし、$p(1.28)=0.3997,\\ p(1.29)=0.4015$ のうち近い方を使え。', hint: '確率から $z$ を逆に読む。$P(Z\\geqq z)=0.1$ となる $z$ では $p(z)$ はいくつか。',
      a: '$P(Z\\geqq z)=0.5-p(z)=0.1$ から $p(z)=0.4$。近いのは $p(1.28)=0.3997$ なので $z\\fallingdotseq1.28$。<br>$X=m+z\\sigma=55+1.28\\times15=74.2$。整数の得点なので $75$ 点以上。' }
  ]
});
})();
