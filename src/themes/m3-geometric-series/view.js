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
const small = v => v !== 0 && Math.abs(v) < .0005 ? `${v < 0 ? '-' : ''}0.0005\\text{ より小さい}` : null;
const ap = v => eq(v).replace('\\fallingdotseq ', '≒');
const par = r => r < 0 ? `(${num(r)})` : num(r);
const fsOf = (w, h) => MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24);
const name = k => k === 1 ? 'a' : k === 2 ? 'ar' : `ar^{${k - 1}}`;
const col = t => t >= 0 ? C.main : C.sub;
MA.define({
  id: 'm3-geometric-series', subject: '3', unit: '極限',
  title: '無限等比級数',
  lead: '正の数を<b>限りなく</b>たし続けると、和はどこまでも大きくなるだろうか。$n$ を増やし、次に $r$ を変えて確かめよう。',
  params: [
    { key: 'n', label: 'たした項の数 $n$', name: 'n', min: 1, max: NMAX, step: 1, init: 3, marks: [1, 5, 10, 15, 20] },
    { key: 'r', label: '公比 $r$', name: 'r', min: -1.3, max: 1.3, step: 0.05, init: 0.75, marks: [-1, 0, 1] },
    { key: 'a', type: 'choice', label: '初項 $a$', init: 2, options: [[0, '0'], [1, '1'], [2, '2'], [3, '3']] },
    { key: 'tri', type: 'toggle', label: '残りの部分を全体と比べる', init: false }
  ],
  layout: 'col',
  plots: [
    { ratio: .56, title: '横の長さが各項の長方形（<b style="color:#7c3aed">負の項</b>は左へ戻る）',
      view: (s, w, h) => {
        let [lo, hi] = span(s); hi = nice(hi); lo = lo < 0 ? -nice(-lo) : 0; const m = (hi - lo) * .035;
        const t = s.a === 0 ? [1] : [s.a, s.r < 0 ? s.a * s.r : 0, ...S(s).B.map(b => b.t)], top = Math.max(...t), bot = Math.min(0, ...t), P = 4.1 * fsOf(w, h) - 12, k = (h - 24 - P) / (top - bot);
        return { x: [lo - m, hi + m], y: [bot - P / k, top] };
      },
      draw(g, s) {
        const { ok, T, Sn, rest, B } = S(s), f = g.fs, last = B[B.length - 1], next = M.term(s.a, s.r, s.n + 1), yb = g.uy(g.h - 2 * f), px = (u, v) => Math.abs(g.X(u) - g.X(v));
        // 目盛つきの横軸（下の帯）
        const st = [1, 2, 5, 10, 20, 50, 100, 200, 500].map(v => v / 100).find(v => v * g.kx > f * 3.2) || g._step(g.kx, f * 3.2);
        g.seg([g.x0, yb], [g.x1, yb], { color: C.ink, w: 1.6 });
        for (let i = Math.ceil(g.x0 / st - 1e-9); i * st <= g.x1 + 1e-9; i++) { const x = i * st; g.seg([x, g.uy(g.h - 2 * f - 4)], [x, g.uy(g.h - 2 * f + 4)], { color: C.ink, w: 1.6 }); if (T === null || px(x, T) > f * 2.6) g.text(x, 0, num(x), { fixed: true, dy: g.h - .8 * f - g.Y(0), color: '#334155', size: .82 }); }
        g.seg([g.x0, 0], [g.x1, 0], { color: C.ink, w: 1.6 });
        if (s.a === 0) { g.pt(0, yb, { color: C.main, r: 7 }).text(.5, .5, 'a=0：どの項も 0 で、和も 0', { fixed: true, bold: true, color: C.main }); return; }
        // 長方形
        B.forEach(b => { const now = b === last; g.poly([[b.x0, 0], [b.x1, 0], [b.x1, b.t], [b.x0, b.t]], { fill: col(b.t), fop: now ? .5 : .17, color: col(b.t), w: now ? 3 : 1.8 }); });
        // 残りの三角形と全体の三角形
        if (s.tri && ok) { g.poly([[0, 0], [0, s.a], [T, 0]], { color: C.min, w: 4 });
          if (Math.abs(rest) > 1e-6) g.poly([[Sn, 0], [Sn, next], [T, 0]], { color: C.max, w: 4, fill: C.max, fop: .3 }); }
        // 角を結ぶ直線 y=a-(1-r)x
        const cx = [...B.map(b => b.x0), Sn, ...(ok ? [T] : [])], l = Math.min(...cx), r = Math.max(...cx), L = x => s.a - (1 - s.r) * x;
        g.seg([l, L(l)], [r, L(r)], { color: C.accent, w: 2.4, dash: true });
        B.forEach(b => { if (B.length < 9 || px(b.x0, b.x1) > 9) g.pt(b.x0, b.t, { color: C.accent, r: 4 }); });
        // 項の名前：重なりのない長方形にだけ書く
        const H = 1.35 * f / g.ky, wd = k => f * (k < 3 ? 1.7 : 2.2);
        B.forEach(b => { if (px(b.x0, b.x1) < wd(b.k) + 4 || Math.abs(b.t) < (s.r > 0 ? 1.7 : 1) * H) return;
          if (s.r < 0 && B.some(q => q !== b && q.t * b.t > 0 && (Math.abs(q.t) > Math.abs(b.t) - H && Math.abs(q.t) < Math.abs(b.t) - 1e-9 || Math.abs(q.t - b.t) < 1e-9 && q.k < b.k))) return;
          const mx = (b.x0 + b.x1) / 2;
          g.text(mx, s.r > 0 ? b.t * .3 : b.t - Math.sign(b.t) * H * .62, name(b.k), { fixed: true, bold: true, color: col(b.t) }); });
        // 下の帯：S_n と残り
        g.seg([0, yb], [Sn, yb], { color: C.main, w: 7 });
        if (ok && Math.abs(rest) > 1e-6) g.secret(g => { g.seg([Sn, yb], [T, yb], { color: C.max, w: 7 }); if (px(Sn, T) > f * 6.5) g.text((Sn + T) / 2, yb, '残り', { fixed: true, dy: -f * .95, color: C.max, bold: true }); });
        g.seg([Sn, yb], [Sn, 0], { color: C.main, w: 1.8, dash: true });
        g.pt(Sn, yb, { color: C.main, r: 6 }).text(Sn, yb, `S_{${s.n}}`, { fixed: true, dy: -f * .95, dx: s.r < 0 && Sn < g.x0 + (g.x1 - g.x0) * .05 ? f * .9 : 0, color: C.main, bold: true });
        if (T !== null) g.secret(g => g.pt(T, yb, { color: C.min, r: 6, open: true }).text(T, yb, `和 ${ap(T).replace('=', '')}`, { fixed: true, dy: f * 1.2, color: C.min, bold: true, size: .95 }));
      } },
    { ratio: .48, title: '横軸は $n$、縦軸は部分和 $S_n$',
      view: s => { const [lo, hi] = span(s), H = nice(hi * 1.12), l = lo < 0 ? -nice(-lo * 1.12) : 0; return { x: [-.9, NMAX + 1.6], y: [l - (H - l) * (l < 0 ? .03 : .13), H] }; },
      handles: s => [{ x: s.n, y: M.sum(s.a, s.r, s.n), name: 'n', move: x => ({ n: MA.clamp(Math.round(x), 1, NMAX) }) }],
      draw(g, s) {
        const { ok, T, Sn, rest } = S(s), all = MA.range(1, NMAX).map(k => [k, M.sum(s.a, s.r, k)]), inn = p => p[1] >= g.y0 && p[1] <= g.y1;
        const q = g._step(g.ky, g.fs * 1.7), ys = []; for (let i = Math.ceil(g.y0 / q); i * q <= g.y1; i++) if (i) ys.push([i * q, num(i * q, 4)]);
        g.grid({ step: [1, q] }).axes({ x: 'n', y: '', origin: false, yticks: ys, xticks: [5, 10, 15, 20].map(i => [i, String(i)]) });
        if (T !== null) g.secret(g => g.seg([0, T], [NMAX + 1.6, T], { color: C.min, w: 3, dash: true }).text(NMAX - .6, T, `S${ap(T)}`, { color: C.min, bold: true, dir: 'n' }));
        g.poly(all.slice(0, s.n), { close: false, color: C.main, w: 1.8, op: .55 });
        if (ok && Math.abs(rest) > 1e-6) g.secret(g => g.seg([s.n, Sn], [s.n, T], { color: C.max, w: 5 }));
        all.forEach(p => { if (p[0] > s.n) { if (inn(p)) g.secret(g => g.pt(p[0], p[1], { color: '#93a4c3', r: 4, open: true })); } else if (p[0] < s.n) g.pt(p[0], p[1], { color: C.main, r: 5 }); });
        g.pt(s.n, Sn, { color: C.main, r: 8, label: `S_{${s.n}}`, bold: true, dir: T !== null && Sn <= T ? 'se' : Sn < 0 ? 'e' : 'n' });
      } }
  ],
  formula: s => { const t = k => MA.num(M.term(s.a, s.r, k), 3), g = k => { const v = t(k); return v[0] === '-' ? v : '+' + v; }; return s.a === 0 ? '$0+0+0+\\cdots$' : `$${t(1)}${g(2)}${g(3)}+\\cdots+${num(s.a)}\\cdot${par(s.r)}^{n-1}+\\cdots$`; },
  readout: s => { const { ok, T, Sn, rest } = S(s), sm = v => small(v) ? (v < 0 ? `$-0.0005$ と $0$ の間` : `$0.0005$ より小さい`) : `$${eq(v).replace(/^=/, '')}$`; return [
    [`部分和 $S_{${s.n}}$`, `$${eq(Sn).replace(/^=/, '')}$`, C.main],
    ['無限級数', s.a === 0 ? '和 $0$（$r$ によらない）' : T !== null ? `和 $a/(1-r)${eq(T)}$` : '発散する（和はない）', C.min],
    ['残り', s.a === 0 ? '$0$' : ok ? `${sm(rest)}（全体の $${par(s.r)}^{${s.n}}$ 倍）` : 'ない', C.max]]; },
  cases: s => { const k = M.kind(s.a, s.r); return { groups: [{ title: '場合分けの現在地（$r$ で分かれるのは $a\\neq0$ のとき）', items: [
    ['a=0', '和は $0$ に収束', 0], ['r\\geqq1', '正の無限大に発散（$r=1$ なら $S_n=na$）', 1], ['0\\leqq r<1', '一方向に近づいて収束', 3], ['-1<r<0', '行きすぎて戻りながら収束', 4], ['r=-1', '$a,\\ 0,\\ a,\\ 0,\\cdots$ と振動', 5], ['r<-1', '幅が広がりながら振動', 6]
  ].map(([w, t, i]) => ({ when: `$${w}$`, then: t, on: i === (k === 2 ? 1 : k) })) }] }; },
  questions: [
    { q: '$r=0.75$ のまま $n$ を増やすと、長方形はいくらでも増える。横の長さの合計も、いくらでも長くなるだろうか。「結果をかくす」を押してから、増やす前に予想し、そう考えた根拠を<b>図の中から</b>探そう。', set: { r: .75, a: 2, n: 3, tri: false },
      a: '長くならない。長方形はどれも相似な形なので、左上の角は<b>1本の下がる直線</b>の上に並ぶ。だから、どの長方形も、直線が横軸とぶつかる点の手前に収まる。その点が $8$ なので、合計は $8$ をこえず、$8$ にいくらでも近づく。', show: { r: .75, a: 2, n: 20, tri: false } },
    { q: '最初の長方形を1個取り除く。<b>残った図</b>は、もとの図とどんな関係にあるだろう。この関係だけを使って、全体の長さ $L$ を求める式を作れるだろうか。', set: { r: .75, a: 2, n: 1, tri: false },
      a: '残った図は、もとの図を $r$ 倍に縮めたものと同じ形になる。だから残りの長さは $rL$ で、$L=a+rL$。ここから $L=\\dfrac{a}{1-r}$。図の2つの直角三角形が相似で、相似比が $1:r$ であることが、この式の意味になる。', show: { r: .75, a: 2, n: 1, tri: true } },
    { q: '$r$ を負にすると、$S_n$ は和 $S$ の高さに対してどのように並ぶだろう。$0<r<1$ のときとの違いを、「残り」の<b>符号</b>を使って説明しよう。', set: { r: -.75, a: 2, n: 1, tri: false },
      a: '和の線（破線）の上側と下側に交互に現れる。残りは $S-S_n=r^nS$ なので、$r<0$ なら符号が $n$ ごとに変わる。$S_1$ は行きすぎ、$S_2$ は戻りすぎ、をくり返し、幅が $|r|$ 倍ずつ縮むので1点に近づく。', show: { r: -.75, a: 2, n: 8, tri: false } },
    { q: '$r=-1$ のときも、角を結ぶ直線は横軸と $\\dfrac{a}{2}$ で交わる。$\\dfrac{a}{1-r}$ に $r=-1$ を代入しても $\\dfrac{a}{2}$ になる。では、この級数の和は $\\dfrac{a}{2}$ と言ってよいだろうか。', set: { r: -1, a: 2, n: 5, tri: false },
      a: '言えない。和とは<b>部分和 $S_n$ の極限</b>のこと。$S_n$ は $a,\\ 0,\\ a,\\ 0,\\cdots$ をくり返し、$\\dfrac a2$ との差はいつまでも $\\dfrac a2$ のまま縮まない。直線の交点に近づくのは、残りが $r^n$ 倍で $0$ に近づくとき、つまり $|r|<1$ のときだけ。', show: { r: -1.1, a: 2, n: 8, tri: false } }
  ],
  explain: `<h3>無限級数の和は「部分和の極限」</h3><p>無限個のたし算は、いきなりは計算できない。まず $n$ 個で止めた $S_n=a+ar+\\cdots+ar^{n-1}$ を作り、$n\\to\\infty$ とする。$r\\neq1$ のとき</p><p>$$S_n=\\frac{a(1-r^n)}{1-r}=\\frac{a}{1-r}-\\frac{a}{1-r}\\,r^n$$</p><p>右の式は、図の<b>「全体」－「残り」</b>そのもの。残りは全体の $r^n$ 倍だから、$|r|<1$ なら $0$ に近づき、和は $\\dfrac{a}{1-r}$ になる。</p>
<h3>収束・発散のまとめ</h3><table><tr><th>条件</th><th>$a+ar+ar^2+\\cdots$</th></tr><tr><td>$a=0$</td><td>収束し、和は $0$（$r$ は何でもよい）</td></tr><tr><td>$a\\neq0,\\ |r|<1$</td><td>収束し、和は $\\dfrac{a}{1-r}$</td></tr><tr><td>$a\\neq0,\\ |r|\\geqq1$</td><td>発散する</td></tr></table>
<h3>つまずきやすい所</h3><ul><li><b>初項が $0$ の場合を忘れる。</b>初項と公比の両方に文字 $x$ が入る問題では、「初項 $=0$ または $|公比|<1$」と書く。</li><li><b>公式を先に使う。</b>$\\dfrac{a}{1-r}$ は $r=2$ でも計算だけはできるが、和ではない。先に $|r|<1$ を確かめる。</li><li><b>「項が $0$ に近づけば収束する」と思い込む。</b>これは逆が成り立たない。</li></ul>
<h3>項が 0 に近づいても、和が収束するとは限らない</h3><p>収束する級数の項は必ず $0$ に近づく。しかし $1+\\dfrac12+\\dfrac13+\\dfrac14+\\cdots$ は、項が $0$ に近づくのに発散する。</p><p>$$\\frac13+\\frac14>\\frac12,\\qquad \\frac15+\\frac16+\\frac17+\\frac18>\\frac12$$</p><p>のように、$2$ 個、$4$ 個、$8$ 個、…とまとめると、どのまとまりも $\\dfrac12$ より大きく、$\\dfrac12$ を何回でもたせるから。等比級数が収束するのは、項が $0$ に近づくうえに、残り全体が同じ割合で縮んでいくためである。</p>`,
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
