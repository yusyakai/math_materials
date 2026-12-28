(() => {
const { C, num } = MA, M = MA.math['m3-geometric-series'], NMAX = 20;
/** 枠の大きさ：v が入る切りのよい値 */
const nice = v => { if (v < 1e-9) return 1; const e = 10 ** Math.floor(Math.log10(v) + 1e-9); return MA.round([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(m => m * e).find(w => w >= v - 1e-9), 9); };
const S = s => { const k = M.kind(s.a, s.r); return { k, ok: M.conv(s.a, s.r), T: M.total(s.a, s.r), Sn: M.sum(s.a, s.r, s.n), rest: M.rest(s.a, s.r, s.n), B: M.boxes(s.a, s.r, s.n) }; };
/** 図に入れる和の範囲。収束するときは n によらない */
const span = s => { const d = S(s); if (s.a === 0) return [0, 1]; if (d.ok) return [0, Math.max(d.T, s.a)]; const v = [0, s.a, M.sum(s.a, s.r, s.n + 1), ...d.B.map(b => b.x1)]; return [Math.min(...v), Math.max(...v)]; };
const fsOf = (w, h) => MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
const name = k => k === 1 ? 'a' : k === 2 ? 'ar' : `ar^{${k - 1}}`;
const col = t => t >= 0 ? C.main : C.sub;
const P = (s, i, a, b) => MA.prog(s.st, i, a, b), one = s => Math.abs(s.r - 1) < 1e-9, two = s => s.st > 2;
const STEPS = s => { const z = '$a=0$ なら、どの項も $0$。$S_n$ はいつも $0$ で、和は $0$（収束）。', k = S(s).k; if (!s.a) return [z, z, z, z];
  const end = { 1: '$r^n$ が限りなく大きくなるので、$S_n$ も限りなく大きくなる。発散する。', 2: '$S_n=na$ は、$n$ を大きくすると限りなく大きくなる。発散する。', 5: '$r^n$ は $-1$ と $1$ をくり返すので、$S_n$ は $a$ と $0$ をくり返す。発散する。', 6: '$r^n$ は符号を変えながら大きくなり、$S_n$ は1つの値に近づかない。発散する。' };
  return [`$${s.r < 0 ? '正の項は右へ、負の項は左へ進む' : '横の長さが各項の長方形を、左から順に並べる'}$。$n$ 番目までの合計が $S_n$`.replace(/^\$([^$]*)\$/, '$1'),
    one(s) ? '$r=1$ なので、全部を $r$ 倍しても大きさは同じ。$a$ だけ右へずらした図になる。' : `図の全部を $r$ 倍${s.r < 0 ? '（負なので向きは逆）' : ''}して、左端を $a$ に置く。2番目から先にぴったり重なり、$ar^n$ が1つふえる。`,
    one(s) ? '右端は同じ所。$a+S_n=S_n+a$ となって、$S_n$ は求められない。足し算から $S_n=na$' : '右端は同じ所だから $a+rS_n=S_n+ar^n$。よって $S_n=\\dfrac{a(1-r^n)}{1-r}$',
    end[k] || '$|r|<1$ なので $n\\to\\infty$ のとき $r^n\\to0$。残りがなくなり、$S_n\\to\\dfrac{a}{1-r}$（収束）']; };
MA.define({
  id: 'm3-geometric-series', subject: '3', unit: '極限',
  title: '無限等比級数',
  lead: '図の全部を $r$ 倍すると、2番目から先に重なる。ここから $S_n$ の式が出て、$|r|<1$ のときだけ和が決まる。',
  problem: '$a\\geqq0$ とする。初項 $a$、公比 $r$ の無限等比級数 $a+ar+ar^2+\\cdots$ の収束・発散を調べ、収束するときは和 $S$ を求めよ。',
  vary: '$n$（足した項の数）、$r$（公比）、$a$（初項）',
  params: [
    { key: 'n', label: '足した項の数 $n$', name: 'n', min: 1, max: NMAX, step: 1, init: 3, marks: [1, 5, 10, 15, 20] },
    { key: 'r', label: '公比 $r$', name: 'r', min: -1.3, max: 1.3, step: 0.05, init: 0.75, marks: [-1, 0, 1] },
    { key: 'a', type: 'choice', label: '初項 $a$', init: 2, options: [[2, '2'], [0, '0']] },
    { key: 'st', type: 'step', init: 0, ms: 1800, steps: STEPS }
  ],
  layout: 'col',
  plots: [
    { ratio: .62, title: '横の長さが各項の長方形（<b style="color:#7c3aed">負の項</b>は左へ戻る）',
      view: (s, w, h) => {
        let [lo, hi] = span(s); hi = nice(hi); lo = lo < 0 ? -nice(-lo) : 0; const m = (hi - lo) * .045;
        const t = s.a === 0 ? [1] : [s.a, s.r < 0 ? s.a * s.r : 0, M.term(s.a, s.r, s.n + 1), ...S(s).B.map(b => b.t)], top = Math.max(...t), bot = Math.min(0, ...t), p = (two(s) ? 3.1 : 5.6) * fsOf(w, h) - 12, k = (h - 24 - p) / (top - bot);
        return { x: [lo - m, hi + m], y: [bot - p / k, top] };
      },
      draw(g, s) {
        const { ok, T, Sn, rest, B } = S(s), f = g.fs, last = B[B.length - 1], px = (u, v) => Math.abs(g.X(u) - g.X(v)), [p1, p2, p3] = [1, 2, 3].map(i => P(s, i)), end = M.sum(s.a, s.r, s.n + 1);
        // 軸の下の文字は、いちばん下の長方形よりさらに下
        const y0 = g.Y(Math.min(0, s.a ? s.a * Math.min(s.r, 0) : 0, M.term(s.a, s.r, s.n + 1), ...B.map(b => b.t))), row = k => g.uy(y0 + f * k), y1 = row(.95), y2 = row(2.2);
        g.seg([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.6 }); if (!p2 || two(s)) g.text(0, y1, '0', { fixed: true, color: '#334155', size: .9 });
        if (s.a === 0) { g.pt(0, 0, { color: C.main, r: 7 }).text(.5, .5, 'a=0：どの項も 0', { fixed: true, bold: true, color: C.main }); return; }
        const box = (b, o) => g.poly([[b.x0, 0], [b.x1, 0], [b.x1, b.t], [b.x0, b.t]], o);
        // 段階3：n+1 番目から先も、うすくかく
        if (p3 && ok) { let x = Sn, t = M.term(s.a, s.r, s.n + 1); for (let i = 0; i < 80 * p3 && Math.abs(t) * g.kx > .4; i++) { box({ x0: x, x1: x + t, t }, { fill: C.max, fop: .12, color: C.max, w: 1, op: .7 }); x += t; t *= s.r; } }
        B.forEach(b => { const now = b === last && s.st < 1; box(b, { fill: col(b.t), fop: now ? .45 : .2, color: col(b.t), w: now ? 3 : 1.8 }); });
        // 段階1：全部の写しを r 倍して、a の右へ
        if (p1 && s.st <= 2) { const E = M.copy(s.a, s.r, s.n, p1); E.forEach((b, i) => box(b, { fill: C.max, fop: p1 === 1 ? (i === s.n - 1 ? .4 : .08) : .2, color: C.max, w: 3.4 })); if (p1 === 1 && !p2) g.text(E[0].x0, y1, 'a', { fixed: true, anchor: 'm', color: C.max, bold: true }); }
        // 項の名前：重なりのない長方形にだけ書く
        const H = 1.35 * f / g.ky, wd = k => f * (k < 3 ? 1.7 : 2.2), named = p1 === 1 && s.st <= 2 ? [...B, { k: s.n + 1, x0: Sn, x1: end, t: M.term(s.a, s.r, s.n + 1), nw: true }] : B;
        named.forEach(b => { if (px(b.x0, b.x1) < wd(b.k) + 4 || Math.abs(b.t) < (s.r > 0 ? 1.7 : 1) * H) return;
          if (s.r < 0 && named.some(q => q !== b && q.t * b.t > 0 && (Math.abs(q.t) > Math.abs(b.t) - H && Math.abs(q.t) < Math.abs(b.t) - 1e-9 || Math.abs(q.t - b.t) < 1e-9 && q.k < b.k))) return;
          g.text((b.x0 + b.x1) / 2, s.r > 0 ? b.t * .4 : b.t - Math.sign(b.t) * H * .62, b.nw ? 'ar^{n}' : name(b.k), { fixed: true, bold: true, color: b.nw ? C.max : col(b.t) }); });
        // 段階2：右端までの2通りの行き方
        if (p2 && !two(s)) { const way = (k, m, c1, n1, c2, n2) => { const y = row(k), one = (p, q, c, n) => { if (px(p, q) < 2) return; const y = row(k + (q < p ? .5 : 0)); g.arrow([p, y], [q, y], { color: c, w: 5, head: 2.6 }); if (p2 > .6 && px(p, q) > f * 1.6) g.text((p + q) / 2, y, n, { fixed: true, anchor: 'm', dy: -f * (.85 + (q < p ? .5 : 0)), color: c, bold: true }); };
            const L = Math.abs(m) + Math.abs(end - m), go = L * p2, u = Math.min(1, go / Math.abs(m)); one(0, m * u, c1, n1); if (go > Math.abs(m)) one(m, m + (end - m) * (go - Math.abs(m)) / Math.max(1e-12, L - Math.abs(m)), c2, n2); };
          g.seg([0, 0], [0, row(5)], { color: C.gray, w: 1.4, dash: true }).seg([end, 0], [end, row(5)], { color: C.gray, w: 1.4, dash: true });
          way(2.3, s.a, C.ink, 'a', C.max, 'rS_{n}'); if (Math.abs(Sn) > 1e-9) way(4.5, Sn, C.main, 'S_{n}', C.max, 'ar^{n}'); }
        if (p2 && !two(s)) return;
        // 軸の上：0 から S_n までと、残り
        g.seg([0, 0], [Sn, 0], { color: C.main, w: 7 });
        if (p3 > .6 && ok && Math.abs(rest) > 1e-6) { g.seg([Sn, 0], [T, 0], { color: C.max, w: 7 }); if (px(Sn, T) > f * 2.8) g.text((Sn + T) / 2, y1, '残り', { fixed: true, color: C.max, bold: true }); }
        if (p3 > .6 && ok) g.seg([T, 0], [T, row(1.6)], { color: C.min, w: 1.8, dash: true }).pt(T, 0, { color: C.min, r: 6, open: true }).text(T, y2, 'S', { fixed: true, color: C.min, bold: true });
        if (p1 && !two(s)) return;
        if (s.r < 0) g.seg([Sn, 0], [Sn, row(1.3)], { color: C.main, w: 1.8, dash: true });
        const left = (T === null || Sn <= T) && g.X(Sn) > f * 3.4; // S_n の文字は、S と反対の側へ
        g.pt(Sn, 0, { color: C.main, r: 6 }).text(Sn, y1, 'S_{n}', { fixed: true, anchor: left ? 'r' : 'l', dx: (left ? -1 : 1) * f * .3, color: C.main, bold: true });
      } },
    { ratio: .48, title: '横軸は $n$、縦軸は部分和 $S_n$', when: two,
      view: s => { const [lo, hi] = span(s), H = nice(hi * 1.12), l = lo < 0 ? -nice(-lo * 1.12) : 0; return { x: [-.9, NMAX + 1.6], y: [l - (H - l) * (l < 0 ? .03 : .13), H] }; },
      handles: s => [{ x: s.n, y: M.sum(s.a, s.r, s.n), name: 'n', move: x => ({ n: MA.clamp(Math.round(x), 1, NMAX) }) }],
      draw(g, s) {
        const { ok, T, Sn, rest } = S(s), all = MA.range(1, NMAX).map(k => [k, M.sum(s.a, s.r, k)]), inn = p => p[1] >= g.y0 && p[1] <= g.y1;
        g.axes({ x: 'n', y: '', origin: false, yticks: false, xticks: false });
        const p3 = P(s, 3); if (ok && p3 > .6) g.seg([0, T], [NMAX + 1.6, T], { color: C.min, w: 3, dash: true }).text(NMAX - .6, T, 'S', { color: C.min, bold: true, dir: 'n', keep: true });
        g.poly(all.slice(0, s.n), { close: false, color: C.main, w: 1.8, op: .55 });
        if (ok && p3 > .6 && Math.abs(rest) > 1e-6) g.seg([s.n, Sn], [s.n, T], { color: C.max, w: 5 });
        all.forEach(p => { if (p[0] > s.n) { if (inn(p) && p[0] <= NMAX * p3) g.pt(p[0], p[1], { color: '#93a4c3', r: 4, open: true }); } else if (p[0] < s.n) g.pt(p[0], p[1], { color: C.main, r: 5 }); });
        g.pt(s.n, Sn, { color: C.main, r: 8 }).text(s.n, Sn, 'S_{n}', { fixed: true, anchor: 'm', color: C.main, bold: true, dy: (T !== null ? Sn <= T && s.a : s.r < 0 && s.n % 2 === 0) ? g.fs * 1.75 : -g.fs * 1.5 }); // S の線と反対の側
      } }
  ],
  // 部分和と a/(1-r) を並べる。|r|<1 のときだけ、n を大きくするとそろう
  table: (s, on) => { if (s.st < 2) return null; const { ok, Sn } = S(s), v = w => { const d = Math.abs(w) < 100 ? 4 : 1, e = MA.round(w, d); return `$${Math.abs(e - w) < 1e-9 ? num(e, d) : `${w < 0 ? '-' : ''}${(Math.trunc(Math.abs(w) * 10 ** d + 1e-7) / 10 ** d).toFixed(d)}\\cdots`}$`; };
    const flat = Math.abs(s.r - 1) < 1e-9, a = s.a, both = on('Sn') && (flat || on('S'));
    return { rows: [['部分和 $S_n$', { calc: 'Sn', label: flat ? '$na$' : '$\\dfrac{a(1-r^n)}{1-r}$', value: v(Sn) }], s.st < 3 ? null : ['$r^n\\to0$ なら', flat ? '$1-r=0$ で割れない' : { calc: 'S', label: '$\\dfrac{a}{1-r}$', value: v(M.limitForm(a, s.r)) }]].filter(Boolean),
      note: !both || s.st < 3 ? '' : !a ? 'どの項も $0$ なので、$S_n$ はいつも $0$。' : ok ? '$n$ を大きくすると $S_n$ は $\\dfrac{a}{1-r}$ に近づく。' : flat ? '$S_n$ は限りなく大きくなる。' : '$n$ を大きくしても $S_n$ は $\\dfrac{a}{1-r}$ に近づかない。' }; },
  cases: s => { const k = M.kind(s.a, s.r), i = k === 2 ? 1 : k === 6 ? 5 : k; if (s.st < 3) return { groups: [] }; return { groups: [{ title: '$S_n$ の動き方', items: [
    ['a=0', '和は $0$ に収束', 0], ['a>0,\\ r\\geqq1', '正の無限大に発散', 1], ['a>0,\\ 0\\leqq r<1', '下から近づいて収束', 3], ['a>0,\\ -1<r<0', '行きすぎて戻りながら収束', 4], ['a>0,\\ r\\leqq-1', '振動（発散）', 5]
  ].map(([w, t, j]) => ({ when: `$${w}$`, then: t, on: j === i })) }] }; },
  points: [
    '$a\\neq0$ のとき：$|r|<1$ なら収束して $S=\\dfrac{a}{1-r}$、$|r|\\geqq1$ なら発散。',
    '$a=0$ のとき：$r$ が何でも収束し、和は $0$。',
    '$S_n=\\dfrac{a(1-r^n)}{1-r}\\ (r\\neq1)$ で、$r^n\\to0$ となるのは $|r|<1$ のとき。',
    '無限級数の和とは、部分和 $S_n$ の<b>極限</b>のこと。'
  ],
  exercises: [
    { level: '基本', q: '次の無限等比級数の収束・発散を調べ、収束するときは和を求めよ。<br>(1) $6-4+\\dfrac83-\\cdots$　(2) $1-\\sqrt2+2-\\cdots$', hint: 'となりの項の比から公比を求め、$|r|$ を $1$ と比べる。',
      a: '(1) 公比は $\\dfrac{-4}{6}=-\\dfrac23$ で $|r|<1$ だから収束する。和は $\\dfrac{6}{1+\\frac23}=\\dfrac{18}{5}$。<br>(2) 公比は $-\\sqrt2$ で $|r|>1$、初項は $0$ でないから発散する。' },
    { level: '基本', q: '循環小数 $0.2\\dot3\\dot6$ を、無限等比級数を利用して分数で表せ。', hint: '$0.2$ と、$0.036+0.00036+\\cdots$ に分ける。',
      a: '$0.2\\dot3\\dot6=0.2+(0.036+0.00036+\\cdots)$。かっこの中は初項 $0.036$、公比 $0.01$ なので、和は $\\dfrac{0.036}{1-0.01}=\\dfrac{36}{990}=\\dfrac{2}{55}$。よって $\\dfrac15+\\dfrac{2}{55}=\\dfrac{13}{55}$。' },
    { level: '標準', q: '無限級数 $x+x(3-x)+x(3-x)^2+\\cdots$ が収束するような実数 $x$ の値の範囲と、そのときの和を求めよ。', hint: '初項は $x$、公比は $3-x$。初項が $0$ になることもある。',
      a: '収束するのは、$x=0$ または $|3-x|<1$ のとき。<br>$|3-x|<1$ から $2<x<4$。よって <b>$x=0,\\ 2<x<4$</b>。<br>和は、$x=0$ のとき $0$、$2<x<4$ のとき $\\dfrac{x}{1-(3-x)}=\\dfrac{x}{x-2}$。' },
    { level: '標準', q: '$\\angle\\mathrm{B}=90^\\circ,\\ \\mathrm{AB}=2,\\ \\mathrm{BC}=6$ の直角三角形 $\\mathrm{ABC}$ がある。点 $\\mathrm{B}$ を1つの頂点とし、1辺が $\\mathrm{BC}$ 上、その向かいの頂点の1つが辺 $\\mathrm{AC}$ 上にある正方形を切り取る。残った部分のうち頂点 $\\mathrm{C}$ を含む直角三角形から、同じように正方形を切り取ることを限りなくくり返す。正方形の<b>面積</b>の総和を求めよ。', hint: '最初の正方形の1辺を $x$ とし、相似な三角形で $x$ を求める。面積の公比は、長さの比の2乗。',
      a: '最初の正方形の1辺を $x$ とすると、頂点 $\\mathrm{C}$ を含む残りの三角形は $\\triangle\\mathrm{ABC}$ と相似で、$x:(6-x)=2:6$。よって $x=\\dfrac32$。<br>残る三角形の底辺は $\\dfrac92$ で、相似比は $\\dfrac92:6=3:4$。正方形の1辺は $\\dfrac34$ 倍、面積は $\\dfrac9{16}$ 倍ずつになる。<br>面積の総和は $\\dfrac{\\left(\\frac32\\right)^2}{1-\\frac9{16}}=\\dfrac94\\cdot\\dfrac{16}7=\\dfrac{36}{7}$。（三角形の面積 $6$ より小さいことも確かめられる。）' },
    { level: '発展', q: '初項 $4$、公比 $\\dfrac34$ の無限等比級数の和を $S$、第 $n$ 項までの和を $S_n$ とする。$S-S_n<0.01$ となる最小の自然数 $n$ を求めよ。ただし $\\log_{10}2=0.3010,\\ \\log_{10}3=0.4771$ とする。', hint: '残りは $S\\cdot r^n$。不等式の両辺の常用対数をとる。',
      a: '$S=\\dfrac{4}{1-\\frac34}=16$、$S-S_n=16\\left(\\dfrac34\\right)^n$。<br>$16\\left(\\dfrac34\\right)^n<\\dfrac1{100}$ から $\\left(\\dfrac43\\right)^n>1600$。両辺の常用対数をとると<br>$n(2\\log_{10}2-\\log_{10}3)>4\\log_{10}2+2$、つまり $0.1249\\,n>3.2040$。<br>$n>25.6\\cdots$ より、最小の $n$ は $26$。' }
  ]
});
})();
