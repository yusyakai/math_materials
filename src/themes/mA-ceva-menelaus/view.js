(() => {
const { C } = MA, M = MA.math['mA-ceva-menelaus'], N = M.N;
const S = s => s.mode === 'ceva' ? M.ceva(s.p, s.q) : M.mene(s.r, s.q);
const COL = [C.max, C.sub, C.min], NO = '①②③④⑤⑥', NAME = [['BP', 'PC'], ['CQ', 'QA'], ['AR', 'RB']];
const rm = x => `\\mathrm{${x}}`, fr = ([a, b]) => `\\dfrac{${rm(a)}}{${rm(b)}}`, fv = r => `\\dfrac{${r[0]}}{${r[1]}}`, GAP = '\\rule{0pt}{1.6em}';
const clampInt = v => MA.clamp(Math.round(v), 1, N - 1), tri = '\\triangle';
/** 点(x,y)に最も近い、線分p→qの6等分点の番号 */
const along = (p, q, x, y) => { const d = [q[0] - p[0], q[1] - p[1]]; return clampInt(N * ((x - p[0]) * d[0] + (y - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)); };
MA.define({
  id: 'mA-ceva-menelaus', subject: 'A', unit: '図形の性質',
  title: 'チェバの定理とメネラウスの定理',
  lead: '①から⑥まで三角形をひとまわり。3つの比を動かして、<b>変わらないもの</b>を見つけよう。',
  params: [
    { key: 'mode', type: 'choice', label: '図', init: 'ceva', options: [['ceva', 'チェバ（点 O）'], ['mene', 'メネラウス（直線 ℓ）']] },
    { key: 'p', label: `$${rm('BP')}:${rm('PC')}$`, name: 'BPの比', min: 1, max: 5, step: 1, init: 2, marks: [[1, '1:5'], [3, '3:3'], [5, '5:1']], show: v => `${v}:${N - v}`, when: s => s.mode === 'ceva' },
    { key: 'r', label: `$${rm('AR')}:${rm('RB')}$`, name: 'ARの比', min: 1, max: 5, step: 1, init: 3, marks: [[1, '1:5'], [3, '3:3'], [5, '5:1']], show: v => `${v}:${N - v}`, when: s => s.mode === 'mene' },
    { key: 'q', label: `$${rm('CQ')}:${rm('QA')}$`, name: 'CQの比', min: 1, max: 5, step: 1, init: 2, marks: [[1, '1:5'], [3, '3:3'], [5, '5:1']], show: v => `${v}:${N - v}` },
    { key: 'aux', type: 'toggle', label: '理由を見る（面積・平行線）', init: false }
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
        if (s.aux) [[A, B, 'OAB'], [B, K, 'OBC'], [K, A, 'OCA']].forEach(([u, v, k]) => g.text((r.O[0] + u[0] + v[0]) / 3, (r.O[1] + u[1] + v[1]) / 3, String(r.area[k]), { bold: true, size: 1.1, color: C.ink }));
      } else {
        g.line(B, K, { color: C.gray, w: 1.5, dash: true });
        g.line(r.Q, r.R, { color: C.main, w: 3.5 });
        if (s.aux && !r.none) { g.seg(r.side === 'C' ? K : B, r.D, { color: C.accent, w: 3, dash: true }); }
      }
      /** 6つの線分を、ひとまわりの向きの矢印でかく。n は図の外向きの単位ベクトル */
      const arc = (i, u, v, n, off = 0, k = .95) => { const d = off * px, a = [u[0] + n[0] * d, u[1] + n[1] * d], b = [v[0] + n[0] * d, v[1] + n[1] * d], c = COL[i >> 1];
        g.arrow(a, b, { color: c, w: i % 2 ? 2.6 : 5 }); g.text((a[0] + b[0]) / 2 + n[0] * g.fs * k * px, (a[1] + b[1]) / 2 + n[1] * g.fs * k * px, NO[i], { color: c, bold: true, fixed: true, anchor: 'm', dy: g.fs * .36 }); };
      const nrm = (u, v) => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [(v[1] - u[1]) / l, -(v[0] - u[0]) / l]; }, nb = [0, -1], nc = nrm(K, A), na = nrm(A, B);
      if (ce) { arc(0, B, r.P, nb); arc(1, r.P, K, nb); }
      else if (!r.none) { arc(0, B, r.P, nb, g.fs * 1.1, .8); arc(1, r.P, K, nb, g.fs * 3.1, .8); }
      /* ℓ が通る側をよけて番号を置く */ arc(2, K, r.Q, nc, 0, r.side === 'C' ? -.95 : .95); arc(3, r.Q, A, nc); arc(4, A, r.R, na); arc(5, r.R, B, na, 0, r.side === 'B' ? -.95 : .95);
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
  formula: s => { const r = S(s), L = NAME.map(fr); return r.none ? `$ℓ\\parallel ${rm('BC')}$ なので、点 $${rm('P')}$ はない` : `$${L.join('\\cdot ')}$`; },
  readout: s => { const r = S(s), rows = r.ratios.map((x, i) => [`${NO[2 * i]} ÷ ${NO[2 * i + 1]}`, x ? `$${GAP}${fr(NAME[i])}=${fv(x)}$` : `$${rm('P')}$ がないので比もない`, COL[i]]);
    return [...rows, ['3つの積', r.none ? '考えない' : `$${GAP}${r.ratios.map(fv).join('\\cdot ')}=1$`, C.main],
      ...(s.aux ? [['理由', s.mode === 'ceva' ? `面積 $${rm('OAB')}:${rm('OBC')}:${rm('OCA')}=${r.area.OAB}:${r.area.OBC}:${r.area.OCA}$` : r.none ? `$ℓ\\parallel${rm('BC')}$` : `$${rm(r.side === 'C' ? 'CD' : 'BD')}\\parallel ℓ$。比を直線 $${rm(r.side === 'C' ? 'AB' : 'CA')}$ 上に移す`, C.accent]] : [])]; },
  questions: [
    { q: 'チェバの図で、「結果をかくす」を押す。$\\mathrm{CQ}:\\mathrm{QA}$ は変えずに、$\\mathrm{P}$ を $\\mathrm{C}$ に近づける。$\\mathrm{R}$ は $\\mathrm{A}$ と $\\mathrm{B}$ のどちらへ動くだろう。理由も予想しよう。', set: { mode: 'ceva', p: 2, q: 2, aux: false },
      a: '<p>$\\mathrm{A}$ のほうへ動く。$\\mathrm{O}$ は線分 $\\mathrm{BQ}$ の上を $\\mathrm{Q}$ に近づくので、直線 $\\mathrm{CO}$ は $\\mathrm{A}$ の側へ傾く。</p><p>$\\mathrm{BP}:\\mathrm{PC}$ を $2:4$ から $4:2$ にすると $\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}$ は $4$ 倍、$\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}$ は $4$ から $1$ へ、$\\dfrac14$ 倍になる。</p><p>片方が増えた分だけもう片方が減り、積は $1$ のまま。</p>', show: { mode: 'ceva', p: 4, q: 2 } },
    { q: 'メネラウスの図で、$\\mathrm{CQ}:\\mathrm{QA}=2:4$ のまま $\\mathrm{R}$ を $\\mathrm{B}$ に近づけていく。点 $\\mathrm{P}$ はどう動くだろう。$\\mathrm{P}$ がなくなるのはどんなときか。', set: { mode: 'mene', r: 1, q: 2, aux: false },
      a: '<p>$\\mathrm{P}$ は $\\mathrm{C}$ の右を遠ざかっていき、$\\mathrm{AR}:\\mathrm{RB}=4:2$ のとき消え、そのあと $\\mathrm{B}$ の左側に現れる。</p><p>消えるのは $\\mathrm{AR}:\\mathrm{RB}=\\mathrm{AQ}:\\mathrm{QC}$ のとき。このとき $ℓ\\parallel\\mathrm{BC}$ で、交点がない。</p>', show: { mode: 'mene', r: 4, q: 2 } },
    { q: 'メネラウスの図で $\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=1$、$\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}=\\dfrac12$ にする。チェバの図でもこの2つの比を同じにすると、$\\mathrm{P}$ の位置は同じになるだろうか。', set: { mode: 'mene', r: 3, q: 2, aux: false },
      a: '<p>位置はちがうが、比は同じ $\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}=2$ になる。</p><p>チェバの $\\mathrm{P}$ は辺 $\\mathrm{BC}$ を $2:1$ に<b>内分</b>し、メネラウスの $\\mathrm{P}$ は $2:1$ に<b>外分</b>する。式だけでは2つの図を区別できない。</p>', show: { mode: 'ceva', p: 4, q: 2 } },
    { q: 'チェバの図で、$\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}$ は、$\\mathrm{O}$ を頂点にもつどの2つの三角形の面積の比と等しいだろう。残りの2つの比も同じように表すと、積はどうなるか。', set: { mode: 'ceva', p: 2, q: 3, aux: false },
      a: '<p>$\\triangle\\mathrm{OAB}$ と $\\triangle\\mathrm{OCA}$。共通の辺 $\\mathrm{OA}$ を底辺とみると、高さの比が $\\mathrm{BP}:\\mathrm{PC}$ になる。</p><p>$\\dfrac{\\triangle\\mathrm{OAB}}{\\triangle\\mathrm{OCA}}\\cdot\\dfrac{\\triangle\\mathrm{OBC}}{\\triangle\\mathrm{OAB}}\\cdot\\dfrac{\\triangle\\mathrm{OCA}}{\\triangle\\mathrm{OBC}}=1$</p><p>どの面積も分母と分子に1回ずつ現れて、すべて約分される。</p>', show: { mode: 'ceva', p: 2, q: 3, aux: true } }
  ],
  explain: `<h3>「頂点→分点→頂点」でひとまわり</h3><p>$\\mathrm{B}→\\mathrm{P}→\\mathrm{C}→\\mathrm{Q}→\\mathrm{A}→\\mathrm{R}→\\mathrm{B}$ と進み、通った順に 分子・分母・分子・分母… と置く。</p>
<p>$\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}\\cdot\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}\\cdot\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=1$</p>
<ul><li><b>チェバ</b>：3直線 $\\mathrm{AP}$、$\\mathrm{BQ}$、$\\mathrm{CR}$ が1点 $\\mathrm{O}$ で交わる。</li><li><b>メネラウス</b>：3点 $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ が1つの直線 $ℓ$ の上にある。</li></ul>
<h3>メネラウスの定理の理由</h3><p>$\\mathrm{P}$ が $\\mathrm{C}$ をこえる延長上にあるとき、$\\mathrm{C}$ を通り $ℓ$ に平行な直線と、直線 $\\mathrm{AB}$ の交点を $\\mathrm{D}$ とする（「理由を見る」で図に出る）。平行線の性質から、比を1本の直線 $\\mathrm{AB}$ の上に移せる。</p>
<p>$\\dfrac{\\mathrm{BP}}{\\mathrm{PC}}=\\dfrac{\\mathrm{BR}}{\\mathrm{RD}},\\quad\\dfrac{\\mathrm{CQ}}{\\mathrm{QA}}=\\dfrac{\\mathrm{DR}}{\\mathrm{RA}}$</p><p>よって $\\dfrac{\\mathrm{BR}}{\\mathrm{RD}}\\cdot\\dfrac{\\mathrm{DR}}{\\mathrm{RA}}\\cdot\\dfrac{\\mathrm{AR}}{\\mathrm{RB}}=1$ となる。$\\mathrm{P}$ が $\\mathrm{B}$ をこえる延長上にあるときは、$\\mathrm{B}$ を通る平行線で同じように示せる。</p>
<h3>逆も使える</h3><p>積が $1$ になることから、図の性質を示せる。辺の<b>延長上</b>にある分点の数を必ず確かめる。</p>
<table><tr><th>延長上の点</th><th>積が $1$ なら</th></tr><tr><td>0個（3点とも辺の上）</td><td>3直線 $\\mathrm{AP}$、$\\mathrm{BQ}$、$\\mathrm{CR}$ は1点で交わる</td></tr><tr><td>1個</td><td>3点 $\\mathrm{P}$、$\\mathrm{Q}$、$\\mathrm{R}$ は一直線上にある</td></tr></table>
<h3>つまずきやすい所</h3><ul><li>$\\mathrm{P}$ が $\\mathrm{BC}$ の延長上にあるときも、$\\mathrm{BP}$ は $\\mathrm{B}$ から $\\mathrm{P}$ まで、$\\mathrm{PC}$ は $\\mathrm{P}$ から $\\mathrm{C}$ まで。$\\mathrm{BC}$ の長さを式に入れない。</li><li>メネラウスは「どの三角形」を「どの直線」が切るかを先に決める。同じ図でも選び方で求まる比が変わる。</li></ul>`,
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
