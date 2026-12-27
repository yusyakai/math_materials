(() => {
const { C, num } = MA, M = MA.math['mA-cube-section'], S = M.S, V = M.vert();
const EL = 27 * Math.PI / 180, AX = [C.max, C.min, C.main], AXN = ['橙', '緑', '青']; // 面の向き（AEHDとBFGC／ABFEとDCGH／ABCDとEFGH）ごとの色
const R3 = s => M.solve(s.p, s.q, s.r);
const cam = s => { const az = (45 + s.t) * Math.PI / 180, c = MA.cam(az, EL); return { at: ([a, b, h]) => c([S / 2 - a, S / 2 - b, S / 2 - h]).slice(0, 2), d: [Math.cos(EL) * Math.cos(az), Math.cos(EL) * Math.sin(az), Math.sin(EL)] }; };
/** 面 [軸,側] が見えるか */
const seen = (c, [i, k]) => (k ? -1 : 1) * c.d[i] > 1e-6;
const RAY = { p: [1, 0, 0], q: [0, 1, 0], r: [0, 0, 1] }, NAME = { p: 'P', q: 'Q', r: 'R' };
const EXS = { tri: [6, 6, 6], iso: [6, 6, 12], rhomb: [12, 12, 6], hex: [9, 9, 9] };
const KIND = { tri3: '正三角形', tri2: '二等辺三角形', tri: '三角形', rhomb: 'ひし形', para: '平行四辺形', isotrap: '等脚台形', trap: '台形', pent: '五角形', hexR: '正六角形', hex: '六角形' }, NG = ['', '', '', '三', '四', '五', '六'];
/** 平行の印。画面上の大きさをそろえ、同じ組は同じ向きに n 個 */
const chev = (g, p, q, n, dir, o) => {
  let a = [g.X(p[0]), g.Y(p[1])], b = [g.X(q[0]), g.Y(q[1])], x = b[0] - a[0], y = b[1] - a[1]; const L = Math.hypot(x, y), z = 6.5 * g.u; if (L < z * (n + 3)) return;
  if (x * dir[0] - y * dir[1] < 0) { x = -x; y = -y; } x /= L; y /= L; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], U = (u, v) => [g.ux(m[0] + x * u - y * v), g.uy(m[1] + y * u + x * v)];
  for (let i = 0; i < n; i++) { const c = (i - (n - 1) / 2) * z * .95 + z * .45; g.poly([U(c - z, -z), U(c, 0), U(c - z, z)], { close: false, w: 2.6, ...o }); }
};
const dirOf = (r, i) => i === 0 ? [r.Q, r.R] : i === 1 ? [r.P, r.R] : [r.Q, r.P];

const solidView = s => { const c = cam(s), h = S / 2 * Math.SQRT2, v = S / 2 * Math.cos(EL) + h * Math.sin(EL); let a = -h, b = h, d = -v, e = v;
  for (const k of 'pqr') { const [x, y] = c.at(RAY[k].map(z => z * s[k])); a = Math.min(a, x); b = Math.max(b, x); d = Math.min(d, y); e = Math.max(e, y); }
  const m = Math.max(b - a, e - d) * .035; return { x: [a - m, b + m], y: [d - m, e + m], equal: true, pad: [20, 22, 20, 22] }; };
const drawSolid = (g, s) => {
  const r = R3(s), c = cam(s), P = c.at, hid = [], vis = [];
  for (const e of M.EDGES) { const [a, b] = e.map(k => V[k]), on = [0, 1, 2].flatMap(i => [0, 1].filter(k => a[i] === k * S && b[i] === k * S).map(k => [i, k])); (on.some(f => seen(c, f)) ? vis : hid).push([P(a), P(b)]); }
  for (const f of [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]]) if (seen(c, f)) { const o = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => { const p = [0, 0, 0]; p[f[0]] = f[1] * S; p[(f[0] + 1) % 3] = u * S; p[(f[0] + 2) % 3] = v * S; return P(p); }); g.poly(o, { fill: '#94a3b8', fop: f[0] === 2 ? .06 : .12, color: 'none' }); }
  for (const [a, b] of hid) g.seg(a, b, { color: C.gray, w: 1.8, dash: true });
  g.poly(r.ps.map(P), { fill: C.gold, fop: .3, color: 'none' });
  g.poly([r.P, r.Q, r.R].map(P), { color: C.gold, w: 1.7 });
  for (const k of 'pqr') if (s[k] > S) g.seg(P(RAY[k].map(z => z * S)), P(RAY[k].map(z => z * s[k])), { color: C.ink, w: 1.6, dash: '2 5' });
  for (const [a, b] of vis) g.seg(a, b, { color: C.ink, w: 2.8 });
  for (const back of [true, false]) for (const e of r.edges) if (seen(c, e.face) !== back) g.seg(P(e.a), P(e.b), { color: AX[e.face[0]], w: back ? 3.4 : 5.5, dash: back });
  for (const e of r.edges) if (r.par.includes(e.face[0])) { const [a, b] = dirOf(r, e.face[0]).map(P); chev(g, P(e.a), P(e.b), e.face[0] + 1, [b[0] - a[0], b[1] - a[1]], { color: AX[e.face[0]] }); }
  for (const p of r.ps) g.pt(...P(p), { r: 4.5, color: C.ink });
  for (const k in V) { const [x, y] = P(V[k]), dir = Math.abs(x) < 1.4 ? (y > 0 ? 'n' : 's') : x > 0 ? (y > 0 ? 'ne' : 'se') : (y > 0 ? 'nw' : 'sw'); g.text(x, y, k, { dir, gap: 7, size: .92, color: '#334155' }); }
  for (const k of 'pqr') { const [x, y] = P(RAY[k].map(z => z * s[k])); g.pt(x, y, { r: 7.5, color: C.accent, label: NAME[k], bold: true, dir: x < -.5 ? 'nw' : x > .5 ? 'ne' : 'w' }); }
};

/** 長さの表示。全部が (k√n) か (k√n)/2 の形のときだけ根号、そうでなければ小数にそろえる */
const root = l => { for (const m of [1, 2]) { const q = (l * m) ** 2; if (Math.abs(q - Math.round(q)) < 1e-7) { const t = MA.sqrtTex(q), n = +(t.match(/\\sqrt\{(\d+)\}/) || [0, 1])[1]; if (n < 60) return m === 1 ? t : `\\frac{${t}}{2}`; } } return null; };
const lens = r => { const t = r.edges.map(e => root(e.l)); return t.every(Boolean) ? t : r.edges.map(e => num(e.l)); };
const flatView = s => { const r = R3(s), F = M.flat(r.P, r.Q, r.R), p = [r.P, r.Q, r.R].map(F), x = p.map(q => q[0]), y = p.map(q => q[1]); return { x: [Math.min(...x), Math.max(...x)], y: [Math.min(...y), Math.max(...y)], equal: true, pad: [44, 48, 40, 48] }; };
const drawFlat = (g, s) => {
  const r = R3(s), F = M.flat(r.P, r.Q, r.R), T = [r.P, r.Q, r.R].map(F), ps = r.ps.map(F), o = [0, 1].map(i => ps.reduce((t, p) => t + p[i], 0) / r.n), L = lens(r);
  if (r.out) g.poly(T, { color: C.gold, w: 1.7 });
  g.poly(ps, { fill: C.gold, fop: .3, color: 'none' });
  r.edges.forEach((e, i) => { const a = F(e.a), b = F(e.b), k = e.face[0]; g.seg(a, b, { color: AX[k], w: 5.5 }); if (r.par.includes(k)) { const [u, v] = dirOf(r, k).map(F); chev(g, a, b, k + 1, [v[0] - u[0], v[1] - u[1]], { color: AX[k] }); }
    let nx = b[1] - a[1], ny = a[0] - b[0]; const l = Math.hypot(nx, ny), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if ((m[0] - o[0]) * nx + (m[1] - o[1]) * ny < 0) { nx = -nx; ny = -ny; }
    if (e.face[1] && Math.hypot(T[k][0] - m[0], T[k][1] - m[1]) * g.kx < g.fs * 3.4) { nx = -nx; ny = -ny; } // 切り落とした角が小さいときは、点の名前に重ならないよう内側に書く
    if (l * g.kx > g.fs * 1.7) g.text(...m, L[i], { fixed: true, anchor: 'm', dx: nx / l * g.fs * (L[i].length > 4 ? 1.95 : 1.6), dy: -ny / l * g.fs * (/frac/.test(L[i]) ? 1.6 : 1.25), color: AX[k], bold: true }); });
  ps.forEach(p => g.pt(...p, { r: 4.5, color: C.ink }));
  [['P', T[0], 'e'], ['Q', T[1], 'w'], ['R', T[2], 's']].forEach(([n, p, dir]) => g.pt(...p, { r: 6.5, color: C.accent, label: n, bold: true, dir }));
  for (const k of r.thru) if (!r.ps.some(p => p === V[k]) || ![r.P, r.Q, r.R].some(p => M.len(M.sub(p, V[k])) < 1e-7)) { const p = F(V[k]); g.text(...p, k, { gap: 8, color: '#334155', dir: Math.abs(p[0] - o[0]) < .5 ? (p[1] > o[1] ? 'n' : 's') : p[0] > o[0] ? 'e' : 'w' }); }
};
const slider = (k, to, on) => ({ key: k, label: `$\\mathrm{A${NAME[k]}}$`, name: 'A' + NAME[k], min: 1, max: 12, step: .5, init: { p: 9, q: 8, r: 4 }[k], marks: [1, [6, to], 9, 12], when: on });
const all = v => ({ p: v, q: v, r: v });

MA.define({
  id: 'mA-cube-section', subject: 'A', unit: '図形の性質（空間図形）',
  title: '立方体の切り口',
  lead: '1辺 $6$ の立方体を、半直線 $\\mathrm{AB},\\ \\mathrm{AD},\\ \\mathrm{AE}$ 上の点 $\\mathrm{P},\\ \\mathrm{Q},\\ \\mathrm{R}$ を通る平面で切る。点を動かして、切り口が<b>何角形</b>になるかを見よう。',
  params: [
    { key: 'ex', type: 'choice', label: '例', init: 'free', options: [['free', '自由'], ['tri', '正三角形'], ['iso', '台形'], ['rhomb', 'ひし形'], ['hex', '正六角形']],
      onset: (v, s) => { const [p, q, r] = EXS[v] || [9, 8, 4]; return { p, q, r, mv: s.mv === 'all' && (p !== q || q !== r) ? 'r' : s.mv }; } },
    { key: 'mv', type: 'choice', label: '動かす点', init: 'p', options: [['p', '$\\mathrm{P}$'], ['q', '$\\mathrm{Q}$'], ['r', '$\\mathrm{R}$'], ['all', '3点をそろえて']] },
    slider('p', 'B', s => s.mv === 'p' || s.mv === 'all'), slider('q', 'D', s => s.mv === 'q'), slider('r', 'E', s => s.mv === 'r'),
    { key: 't', label: '見る向き', name: '見る向き', min: -180, max: 180, step: 5, init: -15, marks: [[-180, 'G側'], [-90, ''], [0, 'A側'], [90, ''], [180, 'G側']], show: v => `${v}^{\\circ}` }
  ],
  // 「例」は3点の位置から決める（位置を動かしたら「自由」に戻る）。そろえるときは P に合わせる
  normalize: s => { const o = s.mv === 'all' ? { q: s.p, r: s.p } : {}, w = { ...s, ...o }; o.ex = ['tri', 'iso', 'rhomb', 'hex'].find(k => 'pqr'.split('').every((c, i) => w[c] === EXS[k][i])) || 'free'; return o; },
  layout: 'row',
  plots: [
    { ratio: .74, title: '見取り図（破線は見えない線）', view: solidView, draw: drawSolid, handles: s => { const c = cam(s), O = c.at(V.A); return [...'pqr'].map(k => { const e = c.at(RAY[k]), d = [e[0] - O[0], e[1] - O[1]], z = d[0] ** 2 + d[1] ** 2, at = c.at(RAY[k].map(v => v * s[k])); return { x: at[0], y: at[1], name: '点' + NAME[k], move: (x, y, n) => { const v = ((x - O[0]) * d[0] + (y - O[1]) * d[1]) / z; return n.mv === 'all' ? all(v) : { [k]: v, mv: k }; } }; }); } },
    { ratio: .7, title: '切り口を正面から見た形（数は辺の長さ）', view: flatView, draw: drawFlat }
  ],
  thumb: { p: 9, q: 9, r: 9, t: -15 }, thumbPlot: 0,
  formula: s => `$\\mathrm{AP}=${num(s.p)},\\quad \\mathrm{AQ}=${num(s.q)},\\quad \\mathrm{AR}=${num(s.r)}$`,
  readout: s => { const r = R3(s), a = root(r.area), v = r.thru, k = KIND[r.kind], n = NG[r.n] + '角形'; return [
    ['切り口', k === n ? n : `${n}（${k}）`, C.gold],
    ['平行な辺', r.par.length ? `${r.par.length}組（${r.par.map(i => AXN[i] + 'どうし').join('、')}）` : 'なし'],
    ['通る頂点', v.length ? `$${v.map(k => `\\mathrm{${k}}`).join(',\\ ')}$` : 'なし'],
    ['切り口の面積', a ? `$${a.replace('\\frac', '\\dfrac')}${Number.isInteger(MA.round(r.area, 6)) ? '' : `\\fallingdotseq ${num(r.area)}`}$` : `約 $${num(r.area)}$`]]; },
  cases: s => { const r = R3(s), sp = r.touch, k = sp ? 4 : r.out; return [
    ['3点とも辺の上（$6$ 以下）', '三角形'], ['1点だけ延長上（$6$ より大）', '四角形（平行1組）'], ['2点が延長上', '五角形（平行2組）'], ['3点とも延長上', '六角形（平行3組）'],
    ['2点以上が $12$', sp ? `面の対角線の端を通る。いまは${NG[r.n]}角形` : '頂点を通り、角の数が減る']
  ].map(([when, then], i) => ({ when, then, on: i === k })); },
  questions: [
    { q: '3点を $\\mathrm{AP}=\\mathrm{AQ}=\\mathrm{AR}$ にそろえたまま、$5$ から $12$ まで動かす。切り口の形はどのように変わっていくだろう。「結果をかくす」を押し、形の名前を順にあげて予想しよう。', set: { mv: 'all', ...all(5) },
      a: '正三角形 → 六角形 → 正三角形。$6$ までは正三角形が大きくなり、$\\triangle\\mathrm{BDE}$ を過ぎると3つの角が立方体の外に出て切り落とされ、六角形になる。ちょうど $9$ で正六角形。$12$ では元の三角形の辺がなくなり、逆向きの正三角形 $\\mathrm{CFH}$ になる。', show: { mv: 'all', ...all(9) } },
    { q: '図の中で、同じ色の2本の辺は平行に見える。見る向きや点の位置を変えても、必ず平行だろうか。面の名前を使って理由を説明しよう。', set: { p: 9, q: 8, r: 4, t: 30 },
      a: 'いつも平行。同じ色の辺は、向かい合う面（たとえば面 $\\mathrm{ABCD}$ と面 $\\mathrm{EFGH}$）と切る平面との交線。2本は同じ平面の上にあり、平行な2つの面の上にあるので交わらない。同じ平面上で交わらない2直線は平行である。', show: { p: 9, q: 8, r: 4, t: -40 } },
    { q: '正五角形の切り口は作れるだろうか。七角形の切り口はどうだろう。理由も考えよう。', set: { p: 9, q: 9, r: 5 },
      a: 'どちらも作れない。切り口の辺は1つの面に多くて1本なので、辺は多くて6本。五角形では、6つの面のうち5つを使うので、向かい合う面の組が必ず2組入り、平行な辺が2組できる。正五角形には平行な辺がないから、正五角形にはならない。', show: { p: 9, q: 9, r: 5, t: 0 } },
    { q: '$\\mathrm{AP}=\\mathrm{AQ}=12,\\ \\mathrm{AR}=6$ の切り口は、4辺の長さが等しい。これは正方形だろうか。計算する前に予想し、確かめ方を考えよう。', set: { p: 12, q: 12, r: 6, t: -30 },
      a: '正方形ではなく、ひし形。対角線を比べるとよい。1本は $\\mathrm{EC}=6\\sqrt3$（立方体の対角線）、もう1本は辺 $\\mathrm{BF},\\ \\mathrm{DH}$ の中点を結ぶ線分で、$\\mathrm{BD}$ と等しく $6\\sqrt2$。長さがちがうので正方形でない。', show: { p: 12, q: 12, r: 6, t: 0 } }
  ],
  explain: `<h3>切り口をかく3つの決まり</h3><ul><li><b>同じ面の上の2点は結べる。</b>切り口の辺は、立方体の面と切る平面との交線だから、面の上にしかない。</li><li><b>向かい合う面の切り口は平行。</b>平行な2平面にほかの平面が交わってできる2本の交線は平行になる。</li><li><b>結べる2点がなくなったら、延長する。</b>同じ面の上にある直線どうしを延ばし、交点を見つけると、となりの面に進める。</li></ul>
<h3>切り口は $\\triangle\\mathrm{PQR}$ から角を切り取った形</h3><p>$\\mathrm{P}$ が辺 $\\mathrm{AB}$ の延長上に出ると、$\\triangle\\mathrm{PQR}$ の角 $\\mathrm{P}$ が立方体の外にはみ出し、面 $\\mathrm{BFGC}$ で切り落とされる。角が1つ切れると辺が1本ふえる。だから、延長上の点が $0,\\ 1,\\ 2,\\ 3$ 個のとき、三角形、四角形、五角形、六角形となる。</p>
<p>切り落とす面 $\\mathrm{BFGC}$ は面 $\\mathrm{AEHD}$ と平行なので、新しい辺は $\\mathrm{QR}$ と平行。切り落とした小さい三角形は $\\triangle\\mathrm{PQR}$ と相似で、相似比は $\\mathrm{PB}:\\mathrm{PA}$。面積もここから求められる。</p>
<h3>この動かし方の特別な位置</h3><table><tr><th>$\\mathrm{AP},\\ \\mathrm{AQ},\\ \\mathrm{AR}$</th><th>切り口</th></tr><tr><td>$6,\\ 6,\\ 6$</td><td>正三角形 $\\mathrm{BDE}$</td></tr><tr><td>$6,\\ 6,\\ 12$</td><td>等脚台形（頂点は $\\mathrm{B},\\ \\mathrm{D}$ と、$\\mathrm{EF},\\ \\mathrm{EH}$ の中点）</td></tr><tr><td>$12,\\ 12,\\ 6$</td><td>ひし形（$\\mathrm{C},\\ \\mathrm{E}$ と、$\\mathrm{BF},\\ \\mathrm{DH}$ の中点）</td></tr><tr><td>$9,\\ 9,\\ 9$</td><td>正六角形（6本の辺の中点）</td></tr><tr><td>$12,\\ 12,\\ 12$</td><td>正三角形 $\\mathrm{CFH}$</td></tr></table>
<h3>つまずきやすい所</h3><ul><li>見えている3点をそのまま結んでも、切り口とは限らない。線分が立方体の<b>内部</b>を通っていたら、それは切り口の辺ではない。</li><li>見取り図では長さや角がゆがむ。形を答えるときは、辺の長さや対角線を三平方の定理で求めて確かめる。</li><li>正方形や長方形の切り口は、切る平面が立方体のどれかの辺に平行なときにできる。ここでの3点の置き方では、平面はどの辺とも平行にならない。</li></ul>`,
  exercises: [
    { level: '基本', q: '1辺の長さが $4$ の立方体 $\\mathrm{ABCD\\text{-}EFGH}$ を、3点 $\\mathrm{B},\\ \\mathrm{D},\\ \\mathrm{E}$ を通る平面で切る。切り口の形と面積を求めよ。', hint: '3つの辺はどれも正方形の面の対角線。',
      a: '$\\mathrm{BD}=\\mathrm{DE}=\\mathrm{EB}=4\\sqrt2$ だから正三角形。面積は $\\dfrac{\\sqrt3}{4}\\times(4\\sqrt2)^2=8\\sqrt3$' },
    { level: '標準', q: '1辺の長さが $4$ の立方体 $\\mathrm{ABCD\\text{-}EFGH}$ で、辺 $\\mathrm{AB},\\ \\mathrm{AD}$ の中点を $\\mathrm{M},\\ \\mathrm{N}$ とする。4点 $\\mathrm{M},\\ \\mathrm{N},\\ \\mathrm{H},\\ \\mathrm{F}$ が同じ平面上にあることを示し、この平面による切り口の形と面積を求めよ。', hint: '$\\mathrm{MN}$ と $\\mathrm{FH}$ は、それぞれ $\\mathrm{BD}$ とどんな関係にあるか。',
      a: '中点連結定理から $\\mathrm{MN}\\parallel\\mathrm{BD}$、また $\\mathrm{FH}\\parallel\\mathrm{BD}$ なので $\\mathrm{MN}\\parallel\\mathrm{FH}$。平行な2直線は1つの平面上にあるから、4点は同じ平面上にある。<br>$\\mathrm{MN}=2\\sqrt2,\\ \\mathrm{FH}=4\\sqrt2,\\ \\mathrm{MF}=\\mathrm{NH}=\\sqrt{2^2+4^2}=2\\sqrt5$ の等脚台形。<br>高さは $\\sqrt{(2\\sqrt5)^2-(\\sqrt2)^2}=3\\sqrt2$ だから、面積は $\\dfrac12(2\\sqrt2+4\\sqrt2)\\times3\\sqrt2=18$' },
    { level: '標準', q: '1辺の長さが $4$ の立方体 $\\mathrm{ABCD\\text{-}EFGH}$ を、2点 $\\mathrm{A},\\ \\mathrm{G}$ と辺 $\\mathrm{BF}$ の中点 $\\mathrm{M}$ を通る平面で切る。切り口の形と面積を求めよ。', hint: '辺 $\\mathrm{DH}$ との交点を $\\mathrm{N}$ とする。向かい合う面の切り口は平行。',
      a: '$\\mathrm{AM}\\parallel\\mathrm{NG},\\ \\mathrm{MG}\\parallel\\mathrm{AN}$ だから、切り口は平行四辺形。$\\mathrm{AM}=\\mathrm{MG}=2\\sqrt5$ なのでひし形で、$\\mathrm{N}$ は $\\mathrm{DH}$ の中点。<br>対角線は $\\mathrm{AG}=4\\sqrt3,\\ \\mathrm{MN}=\\mathrm{BD}=4\\sqrt2$。面積は $\\dfrac12\\times4\\sqrt3\\times4\\sqrt2=8\\sqrt6$' },
    { level: '標準', q: '1辺の長さが $12$ の立方体 $\\mathrm{ABCD\\text{-}EFGH}$ を、辺 $\\mathrm{BC},\\ \\mathrm{CD}$ の中点 $\\mathrm{M},\\ \\mathrm{N}$ と頂点 $\\mathrm{E}$ を通る平面で切る。切り口は何角形か。また、この平面と辺 $\\mathrm{BF}$ の交点を $\\mathrm{S}$ とするとき、$\\mathrm{BS}$ の長さを求めよ。', hint: '直線 $\\mathrm{MN}$ と直線 $\\mathrm{AB}$ の交点 $\\mathrm{T}$ をとり、面 $\\mathrm{ABFE}$ の上で $\\mathrm{T}$ と $\\mathrm{E}$ を結ぶ。',
      a: '$\\triangle\\mathrm{MBT}\\equiv\\triangle\\mathrm{MCN}$ より $\\mathrm{BT}=\\mathrm{CN}=6$。面 $\\mathrm{ABFE}$ 上で直線 $\\mathrm{TE}$ と $\\mathrm{BF}$ の交点が $\\mathrm{S}$ で、$\\mathrm{BS}:\\mathrm{AE}=\\mathrm{TB}:\\mathrm{TA}=6:18$ だから $\\mathrm{BS}=4$。<br>$\\mathrm{DH}$ の側も同じように交わり、切り口は $\\mathrm{M},\\ \\mathrm{S},\\ \\mathrm{E},\\ \\mathrm{S\'},\\ \\mathrm{N}$ を頂点とする<b>五角形</b>。' },
    { level: '発展', q: '1辺の長さが $4$ の立方体 $\\mathrm{ABCD\\text{-}EFGH}$ で、辺 $\\mathrm{AB},\\ \\mathrm{AD},\\ \\mathrm{AE}$ の延長上に $\\mathrm{AP}=\\mathrm{AQ}=\\mathrm{AR}=6$ となる点をとる。平面 $\\mathrm{PQR}$ による切り口の面積と、切り分けた2つの立体のうち $\\mathrm{A}$ を含むほうの体積を求めよ。', hint: '三角形 $\\mathrm{PQR}$ と三角すい $\\mathrm{A\\text{-}PQR}$ から、はみ出した3つの角を引く。相似比は $2:6$。',
      a: '$\\triangle\\mathrm{PQR}$ は1辺 $6\\sqrt2$ の正三角形で面積 $18\\sqrt3$。はみ出す3つの三角形は相似比 $1:3$ なので、面積はそれぞれ $2\\sqrt3$。切り口は正六角形で、面積は $18\\sqrt3-3\\times2\\sqrt3=12\\sqrt3$。<br>三角すいの体積は $\\dfrac16\\times6^3=36$、はみ出す3つの三角すいはそれぞれ $36\\times\\dfrac1{27}=\\dfrac43$。求める体積は $36-3\\times\\dfrac43=32$ で、立方体のちょうど半分。' }
  ]
});
})();
