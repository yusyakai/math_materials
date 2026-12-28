(() => {
const { C, num } = MA, M = MA.math['m3-geometric-series'], NMAX = 20;
/** 枠の大きさ：v が入る切りのよい値 */
const nice = v => { if (v < 1e-9) return 1; const e = 10 ** Math.floor(Math.log10(v) + 1e-9); return MA.round([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(m => m * e).find(w => w >= v - 1e-9), 9); };
const S = s => { const k = M.kind(s.a, s.r); return { k, ok: M.conv(s.a, s.r), T: M.total(s.a, s.r), Sn: M.sum(s.a, s.r, s.n), rest: M.rest(s.a, s.r, s.n), B: M.boxes(s.a, s.r, s.n) }; };
/** 図に入れる和の範囲。収束するときは n によらない */
const span = s => { const d = S(s); if (s.a === 0) return [0, 1]; if (d.ok) return [0, Math.max(d.T, s.a)]; const v = [0, s.a, ...d.B.map(b => b.x1)]; return [Math.min(...v), Math.max(...v)]; };
/** 表示の桁で書ききれないときは ≒ */
const dg = v => Math.abs(v) < 10 ? 3 : Math.abs(v) < 1000 ? 2 : 0, val = v => num(v, dg(v));
const eq = v => `${Math.abs(MA.round(v, dg(v)) - v) < 1e-9 ? '=' : '\\fallingdotseq '}${val(v)}`;
const small = v => v !== 0 && Math.abs(v) < .0005;
const fsOf = (w, h) => MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
const name = k => k === 1 ? 'a' : k === 2 ? 'ar' : `ar^{${k - 1}}`;
const col = t => t >= 0 ? C.main : C.sub;
MA.define({
  id: 'm3-geometric-series', subject: '3', unit: '極限',
  title: '無限等比級数',
  lead: '正の数を<b>限りなく</b>たし続けると、和はどこまでも大きくなるだろうか。$n$ を増やし、次に $r$ を変えて確かめよう。',
  problem: '$a\\geqq0$ とする。初項 $a$、公比 $r$ の無限等比級数 $a+ar+ar^2+\\cdots$ の収束・発散を調べ、収束するときは和 $S$ を求めよ。',
  vary: '$n$（足した項の数）、$r$（公比）、$a$（初項）',
  params: [
    { key: 'n', label: '足した項の数 $n$', name: 'n', min: 1, max: NMAX, step: 1, init: 3, marks: [1, 5, 10, 15, 20] },
    { key: 'r', label: '公比 $r$', name: 'r', min: -1.3, max: 1.3, step: 0.05, init: 0.75, marks: [-1, 0, 1] },
    { key: 'a', type: 'choice', label: '初項 $a$', init: 2, options: [[2, '2'], [0, '0']] },
    { key: 'tri', type: 'toggle', label: '残りの部分を全体と比べる', init: false }
  ],
  layout: 'col',
  plots: [
    { ratio: .56, title: '横の長さが各項の長方形（<b style="color:#7c3aed">負の項</b>は左へ戻る）',
      view: (s, w, h) => {
        let [lo, hi] = span(s); hi = nice(hi); lo = lo < 0 ? -nice(-lo) : 0; const m = (hi - lo) * .045;
        const t = s.a === 0 ? [1] : [s.a, s.r < 0 ? s.a * s.r : 0, ...S(s).B.map(b => b.t)], top = Math.max(...t), bot = Math.min(0, ...t), P = 3.1 * fsOf(w, h) - 12, k = (h - 24 - P) / (top - bot);
        return { x: [lo - m, hi + m], y: [bot - P / k, top] };
      },
      draw(g, s) {
        const { ok, T, Sn, rest, B } = S(s), f = g.fs, last = B[B.length - 1], next = M.term(s.a, s.r, s.n + 1), px = (u, v) => Math.abs(g.X(u) - g.X(v));
        // 軸の下の文字は2段。上の段に S_n と残り、下の段に S（いちばん下の長方形より下）
        const y0 = g.Y(Math.min(0, s.a ? s.a * Math.min(s.r, 0) : 0, ...B.map(b => b.t))), y1 = g.uy(y0 + f * .95), y2 = g.uy(y0 + f * 2.2);
        g.seg([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.6 }).text(0, y2, '0', { fixed: true, color: '#334155', size: .9 });
        if (s.a === 0) { g.pt(0, 0, { color: C.main, r: 7 }).text(.5, .5, 'a=0：どの項も 0 で、和も 0', { fixed: true, bold: true, color: C.main }); return; }
        // 長方形
        B.forEach(b => { const now = b === last; g.poly([[b.x0, 0], [b.x1, 0], [b.x1, b.t], [b.x0, b.t]], { fill: col(b.t), fop: now ? .5 : .17, color: col(b.t), w: now ? 3 : 1.8 }); });
        // 残りの三角形と全体の三角形
        if (s.tri && ok) { g.poly([[0, 0], [0, s.a], [T, 0]], { color: C.min, w: 4 });
          if (Math.abs(rest) > 1e-6) g.poly([[Sn, 0], [Sn, next], [T, 0]], { color: C.max, w: 4, fill: C.max, fop: .3 }); }
        // 角を結ぶ直線 y=a-(1-r)x
        const cx = [...B.map(b => b.x0), ...(ok ? [Sn, T] : [])], l = Math.min(...cx), r = Math.max(...cx), L = x => s.a - (1 - s.r) * x;
        if (!s.tri || !ok) g.seg([l, L(l)], [r, L(r)], { color: C.accent, w: 2.4, dash: true });
        B.forEach(b => { if (B.length < 9 || px(b.x0, b.x1) > 9) g.pt(b.x0, b.t, { color: C.accent, r: 4 }); });
        // 項の名前：重なりのない長方形にだけ書く
        const H = 1.35 * f / g.ky, wd = k => f * (k < 3 ? 1.7 : 2.2);
        B.forEach(b => { if (px(b.x0, b.x1) < wd(b.k) + 4 || Math.abs(b.t) < (s.r > 0 ? 1.7 : 1) * H) return;
          if (s.r < 0 && B.some(q => q !== b && q.t * b.t > 0 && (Math.abs(q.t) > Math.abs(b.t) - H && Math.abs(q.t) < Math.abs(b.t) - 1e-9 || Math.abs(q.t - b.t) < 1e-9 && q.k < b.k))) return;
          const mx = (b.x0 + b.x1) / 2;
          g.text(mx, s.r > 0 ? b.t * .3 : b.t - Math.sign(b.t) * H * .62, name(b.k), { fixed: true, bold: true, color: col(b.t) }); });
        // 軸の上：0 から S_n までと、残り
        g.seg([0, 0], [Sn, 0], { color: C.main, w: 7 });
        if (ok && Math.abs(rest) > 1e-6) g.secret(g => { g.seg([Sn, 0], [T, 0], { color: C.max, w: 7 }); if (px(Sn, T) > f * 2.8) g.text((Sn + T) / 2, y1, '残り', { fixed: true, color: C.max, bold: true }); });
        if (T !== null) g.secret(g => g.seg([T, 0], [T, g.uy(y0 + f * 1.6)], { color: C.min, w: 1.8, dash: true }).pt(T, 0, { color: C.min, r: 6, open: true }).text(T, y2, 'S', { fixed: true, color: C.min, bold: true }));
        if (s.r < 0) g.seg([Sn, 0], [Sn, g.uy(y0 + f * 1.3)], { color: C.main, w: 1.8, dash: true });
        const left = (T === null || Sn <= T) && g.X(Sn) > f * 2.6; // S_n の文字は、S と反対の側へ
        g.pt(Sn, 0, { color: C.main, r: 6 }).text(Sn, y1, 'S_{n}', { fixed: true, anchor: left ? 'r' : 'l', dx: (left ? -1 : 1) * f * .3, color: C.main, bold: true });
      } },
    { ratio: .48, title: '横軸は $n$、縦軸は部分和 $S_n$',
      view: s => { const [lo, hi] = span(s), H = nice(hi * 1.12), l = lo < 0 ? -nice(-lo * 1.12) : 0; return { x: [-.9, NMAX + 1.6], y: [l - (H - l) * (l < 0 ? .03 : .13), H] }; },
      handles: s => [{ x: s.n, y: M.sum(s.a, s.r, s.n), name: 'n', move: x => ({ n: MA.clamp(Math.round(x), 1, NMAX) }) }],
      draw(g, s) {
        const { ok, T, Sn, rest } = S(s), all = MA.range(1, NMAX).map(k => [k, M.sum(s.a, s.r, k)]), inn = p => p[1] >= g.y0 && p[1] <= g.y1;
        g.axes({ x: 'n', y: '', origin: false, yticks: false, xticks: false });
        if (T !== null) g.secret(g => g.seg([0, T], [NMAX + 1.6, T], { color: C.min, w: 3, dash: true }).text(NMAX - .6, T, 'S', { color: C.min, bold: true, dir: 'n', keep: true }));
        g.poly(all.slice(0, s.n), { close: false, color: C.main, w: 1.8, op: .55 });
        if (ok && Math.abs(rest) > 1e-6) g.secret(g => g.seg([s.n, Sn], [s.n, T], { color: C.max, w: 5 }));
        all.forEach(p => { if (p[0] > s.n) { if (inn(p)) g.secret(g => g.pt(p[0], p[1], { color: '#93a4c3', r: 4, open: true })); } else if (p[0] < s.n) g.pt(p[0], p[1], { color: C.main, r: 5 }); });
        g.pt(s.n, Sn, { color: C.main, r: 8 }).text(s.n, Sn, 'S_{n}', { fixed: true, anchor: 'm', color: C.main, bold: true, dy: (T !== null ? Sn <= T && s.a : s.r < 0 && s.n % 2 === 0) ? g.fs * 1.75 : -g.fs * 1.5 }); // S の線と反対の側
      } }
  ],
  // 部分和と a/(1-r) を並べる。|r|<1 のときだけ、n を大きくするとそろう
  table: (s, on) => { const { ok, Sn } = S(s), v = w => { const d = Math.abs(w) < 100 ? 4 : 1, e = MA.round(w, d); return `$${Math.abs(e - w) < 1e-9 ? num(e, d) : `${w < 0 ? '-' : ''}${(Math.trunc(Math.abs(w) * 10 ** d + 1e-7) / 10 ** d).toFixed(d)}\\cdots`}$`; };
    const flat = Math.abs(s.r - 1) < 1e-9, a = s.a, both = on('Sn') && (flat || on('S'));
    return { rows: [['部分和 $S_n$', { calc: 'Sn', label: flat ? '$na$' : '$\\dfrac{a(1-r^n)}{1-r}$', value: v(Sn) }], ['$r^n\\to0$ なら', flat ? '$1-r=0$ で割れない' : { calc: 'S', label: '$\\dfrac{a}{1-r}$', value: v(M.limitForm(a, s.r)) }]],
      note: !both ? '' : !a ? 'どの項も $0$ なので、$S_n$ はいつも $0$。' : ok ? '$n$ を大きくすると $S_n$ は $\\dfrac{a}{1-r}$ に近づく。' : flat ? '$S_n$ は限りなく大きくなる。' : '$n$ を大きくしても $S_n$ は $\\dfrac{a}{1-r}$ に近づかない。' }; },
  readout: s => { const { ok, T, rest } = S(s); return !s.tri || !s.a ? [] : [['残り（小さい三角形）', ok ? `$S-S_n=r^nS${small(rest) ? '$（ほぼ $0$）' : `${eq(rest)}$`}` : '和がないので、残りもない', C.max]]; },
  cases: s => { const k = M.kind(s.a, s.r), i = k === 2 ? 1 : k === 6 ? 5 : k; return { groups: [{ title: '$S_n$ の動き方', items: [
    ['a=0', '和は $0$ に収束', 0], ['a>0,\\ r\\geqq1', '正の無限大に発散', 1], ['a>0,\\ 0\\leqq r<1', '下から近づいて収束', 3], ['a>0,\\ -1<r<0', '行きすぎて戻りながら収束', 4], ['a>0,\\ r\\leqq-1', '振動（発散）', 5]
  ].map(([w, t, j]) => ({ when: `$${w}$`, then: t, on: j === i })) }] }; },
  points: [
    '$a\\neq0$ のとき：$|r|<1$ なら収束して $S=\\dfrac{a}{1-r}$、$|r|\\geqq1$ なら発散。',
    '$a=0$ のとき：$r$ が何でも収束し、和は $0$。',
    '残り $S-S_n=r^nS$ が $0$ に近づくのは $|r|<1$ のとき。',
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
