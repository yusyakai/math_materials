(() => {
const { C } = MA, M = MA.math['mA-ceva-menelaus'], N = M.N;
const S = s => s.mode === 'ceva' ? M.ceva(s.p, s.q) : M.mene(s.r, s.q);
const COL = [C.max, C.sub, C.min], top = s => s.mode === 'ceva' ? M.A1 : M.A;
const rm = x => `\\mathrm{${x}}`, fr = ([a, b]) => `\\dfrac{${rm(a)}}{${rm(b)}}`, fv = v => `\\dfrac{${v}}{${N - v}}`;
const clampInt = v => MA.clamp(Math.round(v), 1, N - 1), tri = '\\triangle';
/** 点(x,y)に最も近い、線分p→qの6等分点の番号 */
const along = (p, q, x, y) => { const d = [q[0] - p[0], q[1] - p[1]]; return clampInt(N * ((x - p[0]) * d[0] + (y - p[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)); };
MA.define({
  id: 'mA-ceva-menelaus', subject: 'A', unit: '図形の性質',
  title: 'チェバの定理とメネラウスの定理',
  lead: '3つの辺の比は、2つを決めると残りが決まる。3つの比の積はいつも <b>$1$</b> になる。',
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
  plots: [{ ratio: .84, view: s => s.mode === 'ceva' ? { x: [-1.1, 7.1], y: [-1.05, 6.45], equal: true } : { x: [-7.2, 13.2], y: [-1.7, 11.1], equal: true },
    handles: s => { const r = S(s), hq = { x: r.Q[0], y: r.Q[1], name: '点Q', move: (x, y) => ({ q: along(M.C, top(s), x, y) }) };
      return s.mode === 'ceva' ? [{ x: r.P[0], y: r.P[1], name: '点P', move: x => ({ p: clampInt(x) }) }, hq, { x: r.O[0], y: r.O[1], name: '点O', move: (x, y) => {
        let best = { d: Infinity }; for (let p = 1; p < N; p++) for (let q = 1; q < N; q++) { const O = M.ceva(p, q).O, d = Math.hypot(O[0] - x, O[1] - y); if (d < best.d) best = { d, p, q }; } return { p: best.p, q: best.q }; } }]
        : [{ x: r.R[0], y: r.R[1], name: '点R', move: (x, y) => ({ r: along(M.A, M.B, x, y) }) }, hq]; },
    draw(g, s) {
      const r = S(s), ce = s.mode === 'ceva', A = top(s), { B } = M, K = M.C, f = g.fs, aux = s.aux && !r.none, away = r.side === 'B';
      g.poly([A, B, K], { fill: '#eef2f8', fop: 1, color: 'none' });
      if (ce && s.aux) [[A, B, C.main, .18], [B, K, C.gold, .3], [K, A, C.accent, .18]].forEach(([u, v, c, k]) => g.poly([r.O, u, v], { fill: c, fop: k, color: 'none' }));
      if (!ce) g.line(B, K, { color: C.gray, w: 1.5, dash: true });
      // 辺。比の前の項を太く、後の項を細く
      const part = (i, u, v, w) => g.seg(u, v, { color: COL[i], w: w ? 5.5 : 2.8 });
      if (r.none) g.seg(B, K, { color: C.gray, w: 2.8 }); else if (ce) { part(0, r.P, K); part(0, B, r.P, 1); } else g.seg(away ? r.P : B, away ? K : r.P, { color: COL[0], w: 3.5 });
      part(1, r.Q, A); part(1, K, r.Q, 1); part(2, r.R, B); part(2, A, r.R, 1);
      if (ce) [[A, r.P], [B, r.Q], [K, r.R]].forEach(([u, v]) => g.seg(u, v, { color: C.main, w: 2.5 })); else g.line(r.Q, r.R, { color: C.main, w: 3 });
      if (aux && !ce) g.seg(away ? B : K, r.D, { color: C.accent, w: 3, dash: true });
      // 辺の文字は三角形の外側。補助線で分かれた辺の文字は出さない
      const G = [(A[0] + 6) / 3, A[1] / 3], let4 = ce ? [['a', B, r.P, 0], ['b', r.P, K, 0], ['c', K, r.Q, 1], ['d', r.Q, A, 1]] : [['c', K, r.Q, 1], ['d', r.Q, A, 1], ['a', A, r.R, 2], ['b', r.R, B, 2]];
      let4.forEach(([t, u, v, i]) => { if (!(aux && !ce && t === (away ? 'c' : 'b'))) g.side(u, v, t, { from: G, color: COL[i], bold: true, size: 1.15, gap: 7 * g.u }); });
      /** 点vの名前を、向き u, w の間のまん中に置く。せまいときは離す */
      const dir = (v, q) => { const l = Math.hypot(q[0] - v[0], q[1] - v[1]) || 1; return [(q[0] - v[0]) / l, (q[1] - v[1]) / l]; };
      const name = (v, t, u, w, o) => { const e = [u[0] + w[0], u[1] + w[1]], l = Math.hypot(...e) || 1, h = Math.sqrt(Math.max(.02, 1 - l * l / 4)), D = u === w ? 8 * g.u + f * .62 : MA.clamp(.62 * f / h, 8 * g.u + f * .62, 2.3 * f); g.text(...v, t, { fixed: true, anchor: 'm', bold: true, dx: e[0] / l * D, dy: -e[1] / l * D, ...o }); };
      const at = (v, t, e, o) => name(v, t, e, e, o), ink = { color: C.ink }, main = { color: C.main }, out = (u, v) => { const e = dir(u, v), n = [-e[1], e[0]]; return n[0] * (G[0] - u[0]) + n[1] * (G[1] - u[1]) > 0 ? [-n[0], -n[1]] : n; };
      [A, B, K].forEach(v => g.pt(...v, { r: 4, color: C.ink })); at(A, 'A', [0, 1], ink);
      if (ce) {
        at(B, 'B', [-1, 0], ink); at(K, 'C', [1, 0], ink); at(r.P, 'P', [0, -1], main); at(r.Q, 'Q', out(K, A), main); at(r.R, 'R', out(A, B), main);
        const a = dir(r.O, A), q = dir(r.O, r.Q); if (a[0] * q[0] + a[1] * q[1] < .78) name(r.O, 'O', a, q, { color: C.accent }); else name(r.O, 'O', q, dir(r.O, K), { color: C.accent });
      } else {
        at(B, 'B', [0, -1], ink); at(K, 'C', [0, -1], ink); if (r.P) at(r.P, 'P', away ? [-.7, .7] : [.7, .7], main);
        const lq = dir(r.R, r.Q), lr = [-lq[0], -lq[1]], uq = r.none ? s.q > N / 2 : away, ur = r.none ? s.r > N / 2 : away; // ℓ と辺がつくる広い方の角へ
        name(r.Q, 'Q', lq, dir(r.Q, uq ? K : A), main); name(r.R, 'R', lr, dir(r.R, ur ? A : B), main);
        if (aux) name(r.D, 'D', dir(r.D, B), dir(r.D, K), { color: C.accent });
        let x = away ? 9.5 : -5; const sl = lq[1] / lq[0], Y = z => r.R[1] + sl * (z - r.R[0]); if (Y(x) > 10.2) x = r.R[0] + (10.2 - r.R[1]) / sl; g.side([x - .3, Y(x - .3)], [x + .3, Y(x + .3)], 'ℓ', { from: [x, Y(x) - 5], color: C.main, bold: true, size: 1.2 });
      }
      [...(r.P ? [r.P] : []), r.Q, r.R].forEach(v => g.pt(...v, { r: 6, color: C.main })); if (ce) g.pt(...r.O, { r: 7, color: C.accent }); else if (aux) g.pt(...r.D, { r: 5, color: C.accent });
    } }],
  table: (s, on) => {
    const r = S(s), ce = s.mode === 'ceva', a = ce ? s.p : s.r, given = `$${fr(ce ? ['BP', 'PC'] : ['AR', 'RB'])}=${fv(a)}$　$${fr(['CQ', 'QA'])}=${fv(s.q)}$`, note = [];
    if (r.none) return { rows: [[given]], note: `$ℓ\\parallel ${rm('BC')}$ なので、$${rm('P')}$ はない` };
    const x = r.ratios[ce ? 2 : 0];
    if (on('x') && on('m')) note.push('2つの比を変えても、積は $1$ のまま');
    if (s.aux) note.push(ce ? `$${rm('BP')}:${rm('PC')}=${tri}${rm('OAB')}:${tri}${rm('OCA')}$` : r.side === 'C' ? `$${rm('CD')}\\parallel ℓ$ より $${rm('BP')}:${rm('PC')}=${rm('BR')}:${rm('RD')}$` : `$${rm('BD')}\\parallel ℓ$ より $${rm('BP')}:${rm('PC')}=${rm('DQ')}:${rm('QC')}$`);
    return { rows: [[given], [{ calc: 'x', label: ce ? `$${rm('AR')}:${rm('RB')}$` : `$${rm('BP')}:${rm('PC')}$`, value: `$${x[0]}:${x[1]}$` }], [{ calc: 'm', label: `$${fr(['BP', 'PC'])}\\cdot${fr(['CQ', 'QA'])}\\cdot${fr(['AR', 'RB'])}$`, value: '$1$' }]], note: note.join('<br>') };
  },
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
