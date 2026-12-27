(() => {
const { C } = MA, M = MA.math['mA-ceva-menelaus'], N = M.N;
const S = s => s.mode === 'ceva' ? M.ceva(s.p, s.q) : M.mene(s.r, s.q);
const COL = [C.max, C.sub, C.min], NAME = [['BP', 'PC'], ['CQ', 'QA'], ['AR', 'RB']];
const rm = x => `\\mathrm{${x}}`, fr = ([a, b]) => `\\dfrac{${rm(a)}}{${rm(b)}}`, fv = v => `\\dfrac{${v}}{${N - v}}`;
const clampInt = v => MA.clamp(Math.round(v), 1, N - 1), tri = '\\triangle';
/** 点(x,y)に最も近い、線分p→qの6等分点の番号 */
const along = (p, q, x, y) => { const d = [q[0] - p[0], q[1] - p[1]]; return clampInt(N * ((x - p[0]) * d[0] + (y - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)); };
MA.define({
  id: 'mA-ceva-menelaus', subject: 'A', unit: '図形の性質',
  title: 'チェバの定理とメネラウスの定理',
  lead: '①から⑥まで三角形をひとまわり。3つの比を動かして、<b>変わらないもの</b>を見つけよう。',
  problem: s => s.mode === 'ceva'
    ? `$${tri}\\mathrm{ABC}$ の内部の点 $\\mathrm{O}$ を通る直線 $\\mathrm{AO}$、$\\mathrm{BO}$、$\\mathrm{CO}$ が、対辺と $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ で交わる。$\{\\mathrm{BP}:\\mathrm{PC}=a:b}$、$\{\\mathrm{CQ}:\\mathrm{QA}=c:d}$ のとき、$\{\\mathrm{AR}:\\mathrm{RB}}$ を求めよ。`
    : `直線 $ℓ$ が、$${tri}\\mathrm{ABC}$ の辺 $\\mathrm{AB}$、$\\mathrm{CA}$ と $\\mathrm{R}$、$\\mathrm{Q}$ で、辺 $\\mathrm{BC}$ の延長と $\\mathrm{P}$ で交わる。$\{\\mathrm{AR}:\\mathrm{RB}=a:b}$、$\{\\mathrm{CQ}:\\mathrm{QA}=c:d}$ のとき、$\{\\mathrm{BP}:\\mathrm{PC}}$ を求めよ。`,
  vary: '$a:b$ と $c:d$（それぞれ $1:5$ から $5:1$ まで）',
  params: [
    { key: 'mode', type: 'choice', pick: true, label: '図', init: 'ceva', options: [['ceva', 'チェバ'], ['mene', 'メネラウス']] },
    { key: 'p', label: `$a:b$（$${rm('BP')}:${rm('PC')}$）`, name: 'BPの比', min: 1, max: 5, step: 1, init: 2, marks: [[1, '1:5'], [3, '3:3'], [5, '5:1']], show: v => `${v}:${N - v}`, when: s => s.mode === 'ceva' },
    { key: 'r', label: `$a:b$（$${rm('AR')}:${rm('RB')}$）`, name: 'ARの比', min: 1, max: 5, step: 1, init: 3, marks: [[1, '1:5'], [3, '3:3'], [5, '5:1']], show: v => `${v}:${N - v}`, when: s => s.mode === 'mene' },
    { key: 'q', label: `$c:d$（$${rm('CQ')}:${rm('QA')}$）`, name: 'CQの比', min: 1, max: 5, step: 1, init: 2, marks: [[1, '1:5'], [3, '3:3'], [5, '5:1']], show: v => `${v}:${N - v}` },
    { key: 'aux', type: 'toggle', label: '証明の図（面積・平行線）', init: false }
  ],
  plots: [{ ratio: .84, view: s => s.mode === 'ceva' ? { x: [-2, 8], y: [-1.5, 11], equal: true } : { x: [-7, 13], y: [-4.2, 11.4], equal: true },
    handles: s => { const r = S(s), hq = { x: r.Q[0], y: r.Q[1], name: '点Q', move: (x, y) => ({ q: along(M.C, M.A, x, y) }) };
      return s.mode === 'ceva' ? [{ x: r.P[0], y: r.P[1], name: '点P', move: x => ({ p: clampInt(x) }) }, hq, { x: r.O[0], y: r.O[1], name: '点O', move: (x, y) => {
        let best = { d: Infinity }; for (let p = 1; p < N; p++) for (let q = 1; q < N; q++) { const O = M.ceva(p, q).O, d = Math.hypot(O[0] - x, O[1] - y); if (d < best.d) best = { d, p, q }; } return { p: best.p, q: best.q }; } }]
        : [{ x: r.R[0], y: r.R[1], name: '点R', move: (x, y) => ({ r: along(M.A, M.B, x, y) }) }, hq]; },
    draw(g, s) {
      const r = S(s), ce = s.mode === 'ceva', { A, B } = M, K = M.C, px = 1 / Math.abs(g.X(1) - g.X(0));
      g.poly([A, B, K], { fill: '#eef2f8', fop: 1, close: true, color: C.gray, w: 1.5 });
      if (ce) {
        if (s.aux) { g.poly([r.O, A, B], { fill: C.main, fop: .16, close: true, color: 'none' }); g.poly([r.O, B, K], { fill: C.gold, fop: .28, close: true, color: 'none' }); g.poly([r.O, K, A], { fill: C.accent, fop: .16, close: true, color: 'none' }); }
        [[A, r.P], [B, r.Q], [K, r.R]].forEach(([u, v]) => g.seg(u, v, { color: C.main, w: 2.5 }));
      } else {
        g.line(B, K, { color: C.gray, w: 1.5, dash: true });
        g.line(r.Q, r.R, { color: C.main, w: 3.5 });
        if (s.aux && !r.none) { g.seg(r.side === 'C' ? K : B, r.D, { color: C.accent, w: 3, dash: true }); }
      }
      /** 6つの線分を、ひとまわりの向きの矢印でかく。問題文の a, b, c, d を添える。n は図の外向きの単位ベクトル */
      const LET = ce ? ['a', 'b', 'c', 'd'] : ['BP', 'PC', 'c', 'd', 'a', 'b'];
      const arc = (i, u, v, n, off = 0, k = .95) => { const d = off * px, a = [u[0] + n[0] * d, u[1] + n[1] * d], b = [v[0] + n[0] * d, v[1] + n[1] * d], c = COL[i >> 1];
        g.arrow(a, b, { color: c, w: i % 2 ? 2.6 : 5 }); if (LET[i] && (LET[i].length < 2 || Math.hypot(b[0] - a[0], b[1] - a[1]) > 40 * px)) g.text((a[0] + b[0]) / 2 + n[0] * g.fs * k * px, (a[1] + b[1]) / 2 + n[1] * g.fs * k * px, LET[i], { color: c, bold: true, fixed: true, anchor: 'm', dy: g.fs * .1, size: 1.2 }); };
      const nrm = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [(v[1] - u[1]) / l, -(v[0] - u[0]) / l]; }, nb = [0, -1], nc = nrm(K, A), na = nrm(A, B);
      if (ce) { arc(0, B, r.P, nb); arc(1, r.P, K, nb); }
      else if (!r.none) { arc(0, B, r.P, nb, g.fs * 1, .8); arc(1, r.P, K, nb, g.fs * 3, .8); }
      /* ℓ が通る側をよけて文字を置く */ arc(2, K, r.Q, nc, 0, r.side === 'C' ? -.95 : .95); arc(3, r.Q, A, nc); arc(4, A, r.R, na); arc(5, r.R, B, na, 0, r.side === 'B' ? -.95 : .95);
      const v = { r: 4, bold: true, color: C.ink };
      g.pt(...A, { ...v, label: 'A', dir: 'n' }); g.pt(...B, { ...v, label: 'B', dir: ce ? 'w' : 'nw' }); g.pt(...K, { ...v, label: 'C', dir: ce ? 'e' : 'ne' });
      const w = { r: 6, bold: true, color: C.main };
      if (r.P) g.pt(...r.P, { ...w, label: 'P', dir: ce ? 'ne' : 'n' }); g.pt(...r.Q, { ...w, label: 'Q', dir: 'e' }); g.pt(...r.R, { ...w, label: 'R', dir: 'w' });
      if (ce) g.pt(...r.O, { r: 7, bold: true, color: C.accent, label: 'O', dir: 'ne' });
      else { if (s.aux && !r.none) g.pt(...r.D, { r: 5, bold: true, color: C.accent, label: 'D', dir: r.side === 'C' ? 'w' : 'e' });
        const e = r.side === 'B' ? 1 : -1, sl = (r.Q[1] - r.R[1]) / (r.Q[0] - r.R[0]); let x = e > 0 ? 9.5 : -4.5, y = r.R[1] + sl * (x - r.R[0]); if (y > 10) { y = 10; x = r.R[0] + (y - r.R[1]) / sl; }
        g.text(x, y, 'ℓ', { color: C.main, bold: true, size: 1.2, gap: 7, dir: r.none ? 'n' : e > 0 ? 'nw' : 'ne' });
        if (r.none) g.text(3, 0, 'ℓ // BC（交点 P はない）', { color: C.max, bold: true, dir: 's' }); }
    } }],
  readout: s => { const r = S(s), ce = s.mode === 'ceva', ask = ce ? r.ratios[2] : r.ratios[0], g = [fv(ce ? s.p : s.r), fv(s.q)], x = fr(NAME[ce ? 2 : 0]);
    return r.none ? [[`$${rm('BP')}:${rm('PC')}$`, `$ℓ\\parallel ${rm('BC')}$ なので $${rm('P')}$ がない`, C.max]]
      : [[ce ? 'チェバの定理' : 'メネラウスの定理', `$${ce ? `${g[0]}\\cdot ${g[1]}\\cdot ${x}` : `${x}\\cdot ${g[1]}\\cdot ${g[0]}`}=1$`, C.main], [`$${rm(ce ? 'AR' : 'BP')}:${rm(ce ? 'RB' : 'PC')}$`, `$${ask[0]}:${ask[1]}$`, ce ? COL[2] : COL[0]]]; },
  points: [
    '$\\mathrm{B}→\\mathrm{P}→\\mathrm{C}→\\mathrm{Q}→\\mathrm{A}→\\mathrm{R}→\\mathrm{B}$ とひとまわりし、分子・分母の順に置く。',
    'どちらの定理も $\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}\\cdot\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}\\cdot\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=1$。',
    'チェバ：3直線が1点で交わる。メネラウス：3点が一直線上にある。',
    '逆を使うときは、辺の延長上にある点の数を確かめる（$0$個→チェバ、$1$個→メネラウス）。'
  ],
  exercises: [
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ の内部の点 $\\mathrm{O}$ と頂点を結ぶ直線 $\\mathrm{AO}$、$\\mathrm{BO}$、$\\mathrm{CO}$ が、対辺とそれぞれ $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ で交わる。$\\mathrm{BP}:\\mathrm{PC}=3:4$、$\\mathrm{CQ}:\\mathrm{QA}=2:5$ のとき、$\\mathrm{AR}:\\mathrm{RB}$ を求めよ。', hint: '$\\mathrm{B}$ から出発してひとまわりする。',
      a: '<p>チェバの定理より $\\dfrac34\\cdot\\dfrac25\\cdot\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=1$。</p><p>$\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=\\dfrac{10}3$ より $\\mathrm{AR}:\\mathrm{RB}=10:3$。</p>' },
    { level: '基本', q: '$\\triangle\\mathrm{ABC}$ の辺 $\\mathrm{AB}$ を $2:3$ に内分する点を $\\mathrm{R}$ とし、辺 $\\mathrm{BC}$ の $\\mathrm{C}$ をこえる延長上に $\\mathrm{BC}:\\mathrm{CP}=3:2$ となる点 $\\mathrm{P}$ をとる。直線 $\\mathrm{PR}$ と辺 $\\mathrm{CA}$ の交点を $\\mathrm{Q}$ とするとき、$\\mathrm{CQ}:\\mathrm{QA}$ を求めよ。', hint: '式に使うのは $\\mathrm{BC}:\\mathrm{CP}$ ではなく $\\mathrm{BP}:\\mathrm{PC}$。',
      a: '<p>$\\mathrm{BP}:\\mathrm{PC}=(3+2):2=5:2$。</p><p>メネラウスの定理より $\\dfrac52\\cdot\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}\\cdot\\dfrac23=1$。</p><p>$\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}=\\dfrac35$ より $\\mathrm{CQ}:\\mathrm{QA}=3:5$。</p>' },
    { level: '標準', q: '$\\triangle\\mathrm{ABC}$ の辺 $\\mathrm{AB}$ を $3:2$ に内分する点を $\\mathrm{R}$、辺 $\\mathrm{AC}$ を $2:1$ に内分する点を $\\mathrm{Q}$ とする。$\\mathrm{BQ}$ と $\\mathrm{CR}$ の交点を $\\mathrm{O}$、直線 $\\mathrm{AO}$ と $\\mathrm{BC}$ の交点を $\\mathrm{P}$ とする。$\\mathrm{BP}:\\mathrm{PC}$、$\\mathrm{AO}:\\mathrm{OP}$、$\\triangle\\mathrm{OBC}:\\triangle\\mathrm{ABC}$ を求めよ。', hint: '$\\mathrm{AO}:\\mathrm{OP}$ は、$\\triangle\\mathrm{ABP}$ と直線 $\\mathrm{RC}$ にメネラウスの定理を使う。',
      a: '<p>チェバの定理より $\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}\\cdot\\dfrac12\\cdot\\dfrac32=1$。よって $\\mathrm{BP}:\\mathrm{PC}=4:3$。</p><p>$\\triangle\\mathrm{ABP}$ と直線 $\\mathrm{RC}$ で $\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}\\cdot\\dfrac{\\mathrm{BC}}{\\mathrm{CP}}\\cdot\\dfrac{\\mathrm{PO}}{\\mathrm{OA}}=1$。</p><p>$\\dfrac32\\cdot\\dfrac73\\cdot\\dfrac{\\mathrm{PO}}{\\mathrm{OA}}=1$ より $\\mathrm{AO}:\\mathrm{OP}=7:2$。</p><p>底辺 $\\mathrm{BC}$ が共通なので $\\triangle\\mathrm{OBC}:\\triangle\\mathrm{ABC}=\\mathrm{OP}:\\mathrm{AP}=2:9$。</p>' },
    { level: '標準', q: '$\\triangle\\mathrm{ABC}$ の内接円が辺 $\\mathrm{BC}$、$\\mathrm{CA}$、$\\mathrm{AB}$ と接する点をそれぞれ $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ とする。3直線 $\\mathrm{AP}$、$\\mathrm{BQ}$、$\\mathrm{CR}$ は1点で交わることを証明せよ。', hint: '円の外の点から引いた2本の接線の長さは等しい。',
      a: '<p>接線の長さは等しいので、$\\mathrm{AQ}=\\mathrm{AR}=x$、$\\mathrm{BR}=\\mathrm{BP}=y$、$\\mathrm{CP}=\\mathrm{CQ}=z$ とおける。</p><p>$\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}\\cdot\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}\\cdot\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=\\dfrac yz\\cdot\\dfrac zx\\cdot\\dfrac xy=1$</p><p>$\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ は3点とも辺の上にあるから、チェバの定理の逆より、3直線は1点で交わる。</p>' },
    { level: '発展', q: '$\\mathrm{AB}>\\mathrm{AC}$ である $\\triangle\\mathrm{ABC}$ で、$\\angle\\mathrm{A}$ の外角の二等分線と直線 $\\mathrm{BC}$ の交点を $\\mathrm{P}$、$\\angle\\mathrm{B}$、$\\angle\\mathrm{C}$ の二等分線と対辺の交点をそれぞれ $\\mathrm{Q}$、$\\mathrm{R}$ とする。3点 $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ は一直線上にあることを証明せよ。', hint: '角の二等分線は、対辺を、角をはさむ2辺の比に分ける（外角なら外分）。',
      a: '<p>$\\mathrm{BC}=a$、$\\mathrm{CA}=b$、$\\mathrm{AB}=c$ とおく。角の二等分線の性質より</p><p>$\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}=\\dfrac cb,\\quad\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}=\\dfrac ac,\\quad\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=\\dfrac ba$</p><p>この3つの積は $1$。</p><p>$\\mathrm{Q}$、$\\mathrm{R}$ は辺の上、$\\mathrm{P}$ は辺 $\\mathrm{BC}$ の延長上にあるから、メネラウスの定理の逆より、3点は一直線上にある。</p>' }
  ]
});
})();
