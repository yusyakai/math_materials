(() => {
const { C, clamp, prog } = MA, M = MA.math['mA-shortest-path'];
const S = s => M.solve(s), VIA = s => M.solve({ ...s, mode: 'via' });
const cb = (n, k) => n ? `{}_{${n}}\\mathrm{C}_{${k}}` : '1';
const R = C.main, U = C.max, ROAD = '#cfd8e6', DEAD = '#eef2f7', PALE = '#9db7f2';
const LAST = s => s.mode === 'look' ? 5 : 4;
/** 図の寸法(px)：下に並びの列、その上に道。k は1区画の長さ */
const box = (s, w, h) => { const f = clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24), b = Math.min((w - 20) / (s.m + s.n), f * 2), L = f * 2.4, Rr = f * 1.9, top = f * 2, bot = b + f * 3.4, k = Math.min((w - L - Rr) / s.m, (h - top - bot) / s.n, f * 9);
  return { f, b, k, ox: L + (w - L - Rr - k * s.m) / 2, oy: h - bot - Math.max(0, h - top - bot - k * s.n) / 2, by: h - b - f * .35 }; };
const part = (x, y) => x + y ? `→ $${x}$ 個と ↑ $${y}$ 個の並べ方で` : '1点なので';
const STEPS = s => { const { m, n, px: a, py: b } = s, p1 = cb(a + b, a), p2 = cb(m - a + n - b, m - a);
  if (s.mode === 'look') return [
    '遠回りしないので、進む向きは右と上だけ。',
    `1本の道を、右は →、上は ↑ と順に書く。どの道も、→ が $${m}$ 個と ↑ が $${n}$ 個になる。`,
    '隣りあう → と ↑ を入れかえると、角が折れかわって別の道になる。1つの並びが、1本の道を表す。',
    `$${m + n}$ か所のうち、→ を置く $${m}$ か所を選べば、道が1本決まる。よって $${cb(m + n, m)}$ 通り。`,
    '別の数え方。$\\mathrm{Q}$ へ来る道は、左の点を通るか、下の点を通るかのどちらか。だから2つの数を足す。',
    '$\\mathrm{S}$ から順に、左の数と下の数を足して書きこむ。$\\mathrm{G}$ の数が、道順の総数。'];
  const one = `$\\mathrm{S}$ から $\\mathrm{P}$ まで：${part(a, b)}、$${p1}$ 通り。`, two = `$\\mathrm{P}$ から $\\mathrm{G}$ まで：${part(m - a, n - b)}、$${p2}$ 通り。`;
  if (s.mode === 'via') return ['$\\mathrm{P}$ を通る道は、$\\mathrm{P}$ の前と後に分けられる。', one, two,
    `前半のどの1本にも、後半が $${p2}$ 通りずつ続く。よって $${p1}\\times ${p2}$ 通り。`,
    '書きこみで数えるときは、$\\mathrm{P}$ を通る道の上の点だけに、左の数と下の数を足して書く。'];
  return ['$\\mathrm{P}$ を通らない道は、全部の道から $\\mathrm{P}$ を通る道を引いて数える。', `まず、$\\mathrm{P}$ のことを考えずに全部の道を数える。$${cb(m + n, m)}$ 通り。`,
    `その中で $\\mathrm{P}$ を通る道は、前半 $${p1}$ 通り、後半 $${p2}$ 通りで、$${p1}\\times ${p2}$ 通り。`,
    `全部の道から、$\\mathrm{P}$ を通る道を引く。$\{${cb(m + n, m)}-${p1}\\times ${p2}}$ 通り。`,
    '書きこみで数えるときは、$\\mathrm{P}$ を $0$ として、左の数と下の数を足していく。']; };
MA.define({
  id: 'mA-shortest-path', subject: 'A', unit: '場合の数と確率',
  title: '最短経路と組合せ',
  lead: '$\\mathrm{S}$ から $\\mathrm{G}$ へ遠回りせずに行く道を矢印の列に書きかえると、道順の数が組合せで求められる。',
  problem: s => `横 $m$ 区画、縦 $n$ 区画の碁盤の目の道で、左下の $\\mathrm{S}$ から${{ look: '', via: '$\\mathrm{P}$ を通って', block: '$\\mathrm{P}$ を通らずに' }[s.mode]}右上の $\\mathrm{G}$ まで遠回りしない道順は何通りか。`,
  vary: s => `横 $m$、縦 $n$（$1$ から $6$ まで）${s.mode === 'look' ? '' : 'と、交差点 $\\mathrm{P}$ の位置'}`,
  params: [
    { key: 'st', type: 'step', init: 0, ms: 2200, steps: STEPS },
    { key: 'm', label: '横の区画 $m$', name: '横の区画の数', min: 1, max: 6, step: 1, init: 4, marks: [1, 2, 3, 4, 5, 6] },
    { key: 'n', label: '縦の区画 $n$', name: '縦の区画の数', min: 1, max: 6, step: 1, init: 3, marks: [1, 2, 3, 4, 5, 6] },
    { key: 'mode', type: 'choice', pick: true, label: '条件', init: 'look', options: [['look', 'なし'], ['via', '$\\mathrm{P}$ を通る'], ['block', '$\\mathrm{P}$ を通らない']], onset: () => ({ st: 0 }) },
    { key: 'px', label: '$\\mathrm{P}$ の位置（右へ）', name: 'Pの横の位置', min: 0, max: 6, step: 1, init: 2, marks: [0, 1, 2, 3, 4, 5, 6], when: s => s.mode !== 'look' },
    { key: 'py', label: '$\\mathrm{P}$ の位置（上へ）', name: 'Pの縦の位置', min: 0, max: 6, step: 1, init: 1, marks: [0, 1, 2, 3, 4, 5, 6], when: s => s.mode !== 'look' },
    { key: 't', label: '道を選ぶ', name: '道順', min: 1, max: M.T, step: 1, init: 12, show: (v, s) => { const r = S(s); return r.N ? `${r.no}\\ \\text{番目}` : '\\text{なし}'; }, when: s => s.mode === 'block' ? s.st === 3 : s.st >= 1 && s.st <= 3 }
  ],
  normalize: s => ({ px: Math.min(s.px, s.m), py: Math.min(s.py, s.n) }),
  plots: [
    { ratio: .98,
      view: (s, w, h) => { const q = box(s, w, h); return { pad: [6, 6, 6, 6], x: [(6 - q.ox) / q.k, (w - 6 - q.ox) / q.k], y: [(q.oy - h + 6) / q.k, (q.oy - 6) / q.k] }; },
      handles: s => s.mode === 'look' ? [] : [{ x: s.px, y: s.py, name: '交差点P', move: (x, y, q) => ({ px: clamp(Math.round(x), 0, q.m), py: clamp(Math.round(y), 0, q.n) }) }],
      draw(g, s) {
        const r = S(s), q = box(s, g.w, g.h), u = g.u, { m, n, px: a, py: b, st, mode } = s, look = mode === 'look', via = mode === 'via', block = mode === 'block', P = (i, f, t) => prog(st, i, f, t), L = m + n, last = LAST(s), shut = block && (st < 1 || st > 2);
        for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) g.rect(i + .1, j + .1, .8, .8, { fill: '#eef2f7', fop: .55, color: 'none' });
        const ok = (i, j) => via && st > 0 || shut ? r.ok(i, j) : true;
        const roads = (f, w, cond, op) => { for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) for (const [x, y] of [[i + 1, j], [i, j + 1]]) if (x <= m && y <= n && cond(i, j, x, y)) g.seg([i, j], [x, y], { color: f(i, j, x, y), w, op }); };
        roads((i, j, x, y) => ok(i, j) && ok(x, y) ? ROAD : DEAD, 6, () => true);
        const area = (x0, y0, x1, y1, color, op) => op > 0 && roads(() => color, 6, (i, j, x, y) => i >= x0 && j >= y0 && x <= x1 && y <= y1, op);
        // 太い道と、その向きを書いた矢印
        const slot = i => [(g.w - q.b * L) / 2 + (i + .5) * q.b, q.by + q.b / 2], px = (x, y) => [g.ux(x), g.uy(y)], col = v => v ? R : U;
        const tile = (cx, cy, v, op = 1, fop = .12) => { const h = q.b * .45, c = q.b * .28; g.poly([px(cx - h, cy - h), px(cx + h, cy - h), px(cx + h, cy + h), px(cx - h, cy + h)], { fill: '#fff', fop: op, color: 'none' }).poly([px(cx - h, cy - h), px(cx + h, cy - h), px(cx + h, cy + h), px(cx - h, cy + h)], { fill: col(v), fop: fop * op, color: col(v), w: 1.6, op });
          g.arrow(v ? px(cx - c, cy) : px(cx, cy + c), v ? px(cx + c, cy) : px(cx, cy - c), { color: col(v), w: Math.min(4, q.b * .11 / u), head: 4, op }); };
        const road = (p, t, v, op = 1) => g.seg(p, t, { color: col(v), w: 9, op });
        /** i 番目の1歩：k が 0→1 で、道に色がつき、矢印が下の列へ移る */
        const lay = (i, k, p, v, op = 1) => { if (k <= 0) return; const d = Math.min(1, k * 2.5), e = clamp((k - .3) / .7, 0, 1), [x0, y0] = p[i], [x1, y1] = p[i + 1], [sx, sy] = slot(i), mx = g.X((x0 + x1) / 2), my = g.Y((y0 + y1) / 2); road([x0, y0], [x0 + (x1 - x0) * d, y0 + (y1 - y0) * d], v, op); if (k > .3) tiles.push([mx + (sx - mx) * e, my + (sy - my) * e, v, op]); };
        const tiles = [], run = (from, to, p, seq, w) => { const N = to - from; for (let i = from; i < to; i++) lay(i, clamp(w * (N + 1.5) - (i - from), 0, 2.5) / 2.5, p, seq[i]); };
        const frame = op => { for (let i = 0; i < L; i++) { const [cx, cy] = slot(i), h = q.b * .45; g.poly([px(cx - h, cy - h), px(cx + h, cy - h), px(cx + h, cy + h), px(cx - h, cy + h)], { color: ROAD, w: 1.6, op }); } };
        const raw = i => clamp(st - i + 1, 0, 1), above = q.by - g.fs * .62;
        const say = (x, t, o) => g.text(g.ux(x), g.uy(above), t, { fixed: true, bold: true, ...o });
        if (look && st > 0 && st <= 4) { const op = 1 - P(4, 0, .3), w = M.swap(r.seq), k = raw(2), e = P(2, .15, .9);
          if (op > 0) { frame(op);
            if (st <= 1) run(0, L, r.pts, r.seq, raw(1));
            else { const i = w.i, now = k >= 1 ? w.seq : r.seq, p = M.walk(r.seq), z = M.walk(w.seq);
              if (st <= 2) { const [A, Q, B] = [p[i], p[i + 1], p[i + 2]], N = z[i + 1], d = [N[0] - A[0], N[1] - A[1]], f = [Q[0] - A[0], Q[1] - A[1]]; g.seg(A, Q, { color: C.gray, w: 3, dash: true }).seg(Q, B, { color: C.gray, w: 3, dash: true });
                r.seq.forEach((v, j) => { if (j === i) road([A[0] + d[0] * e, A[1] + d[1] * e], [Q[0] + d[0] * e, Q[1] + d[1] * e], v); else if (j === i + 1) road([Q[0] - f[0] * e, Q[1] - f[1] * e], [B[0] - f[0] * e, B[1] - f[1] * e], v); else road(p[j], p[j + 1], v);
                  const [cx, cy] = slot(j), t = j === i ? e : j === i + 1 ? -e : 0; tiles.push([cx + t * q.b, cy - Math.sin(Math.PI * e) * (j === i ? .9 : 0) * q.b * (t ? 1 : 0), v, 1]); }); const x0 = slot(i)[0] - q.b * .5, x1 = slot(i + 1)[0] + q.b * .5; if (k >= 1) g.seg(px(x0, q.by - 5 * u), px(x1, q.by - 5 * u), { color: C.accent, w: 3.5 }); }
              else { const p3 = P(3); now.forEach((v, j) => { road(z[j], z[j + 1], v, op); const [cx, cy] = slot(j); tiles.push([cx, cy, v, op * (v ? 1 : 1 - .65 * p3), v ? .12 + .25 * p3 : .12]); if (p3 > .5 && op === 1) g.text(g.ux(cx), g.uy(above), String(j + 1), { fixed: true, size: v ? 1 : .85, bold: v, color: v ? R : '#94a3b8' }); }); } } } }
        if (via && st > 0 && st < 4 || block && st > 1 && st < 3) { const v = via ? r : VIA(s), i0 = via ? 1 : 2, k1 = via ? raw(1) : clamp(raw(2) * 2, 0, 1), k2 = via ? raw(2) : clamp(raw(2) * 2 - 1, 0, 1), op = block ? 1 - P(3, 0, .4) : 1, h = a + b, X = slot(0)[0] - q.b / 2 + h * q.b;
          area(0, 0, a, b, PALE, k1 * op); area(a, b, m, n, PALE, k2 * op); if (op === 1) { frame(1); run(0, h, v.pts, v.seq, k1); if (k2 > 0) run(h, L, v.pts, v.seq, k2);
            g.seg(px(X, q.by - 5 * u), px(X, q.by + q.b + 2 * u), { color: C.accent, w: 4 }); say(X, st >= (via ? 3 : 2) && st === Math.round(st) ? '×' : 'P', { size: .95, color: C.accent }); if (k1 >= 1) say(X - g.fs * .9, `${v.toP}通り`, { anchor: 'r', color: C.ink }); if (k2 >= 1) say(X + g.fs * .9, `${v.fromP}通り`, { anchor: 'l', color: C.ink }); } }
        if (block && st > 0 && st <= 2) { const op = MA.round((1 - P(2, 0, .3)) * P(1), 3); area(0, 0, m, n, PALE, op); if (op > .5) g.text(g.ux(g.w / 2), g.uy(q.by + q.b / 2), `全部で ${r.total} 通り`, { fixed: true, bold: true, size: 1.1 }); }
        if (block && st > 2 && st < 4) { const op = P(3, .4, 1); if (op > 0 && r.N) { r.seq.forEach((v, i) => { road(r.pts[i], r.pts[i + 1], v, op); tiles.push([...slot(i), v, op]); }); } if (st === 3) g.text(g.ux(g.w / 2), g.uy(above), `全部 ${r.total} − P を通る ${r.via}`, { fixed: true, bold: true }); if (!r.N && st === 3) g.text(g.ux(g.w / 2), g.uy(q.by + q.b / 2), a + b ? 'G に入れないので、道は1本もない' : 'S から出られないので、道は1本もない', { fixed: true, bold: true, color: C.accent }); }
        // 左から・下から
        const [qa, qb] = M.spot(m, n), at = [-10 * u, -14 * u], num = (i, j, o = {}) => g.text(i, j, String(r.up[i][j]), { fixed: true, anchor: 'r', dx: at[0], dy: at[1], bold: true, color: '#334155', ...o });
        if (look && st > 3 && st < 5) { const p = raw(4), f = 1 - P(5, 0, .3), l = clamp(p * 3 - .3, 0, 1), d = clamp(p * 3 - 1.2, 0, 1), go = .24;
          area(0, 0, qa - 1, qb, PALE, f * l * (1 - d)); area(0, 0, qa, qb - 1, '#f3b08f', f * d * clamp(3 * (1 - p) * 2, 0, 1));
          if (l > 0) { g.arrow([qa - 1 + go * .4, qb], [qa - 1 + (1 - go) * l + .01, qb], { color: R, w: 7, op: f }); } if (d > 0) { g.arrow([qa, qb - 1 + go * .4], [qa, qb - 1 + (1 - go) * d + .01], { color: U, w: 7, op: f }); }
          if (f > .5) { if (l > .5) num(qa - 1, qb, { color: R, size: 1.15 }); if (d > .5) num(qa, qb - 1, { color: U, size: 1.15 }); if (p === 1) g.text(g.ux(g.w / 2), g.uy(q.by + q.b / 2), `Q までの道は ${r.up[qa - 1][qb]}+${r.up[qa][qb - 1]} 通り`, { fixed: true, bold: true, size: 1.1 }); } }
        const wave = st > last - 1 ? P(last, 0, 1) * (L + .5) : -1;
        for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const onP = !look && i === a && j === b, end = i === m && j === n;
          if (!(onP && shut)) g.pt(i, j, { r: 4, color: ok(i, j) ? '#64748b' : '#cbd5e1' });
          if (wave >= i + j && (r.ok(i, j) || onP)) num(i, j, { size: end ? 1.12 : .98, bold: end, color: end ? '#111827' : onP ? C.accent : '#334155' }); }
        for (const [i, j] of [[0, 0], [m, n]]) if (!(shut && i === a && j === b)) g.pt(i, j, { r: 8, color: C.ink });
        tiles.forEach(t => tile(...t));
        g.text(0, 0, 'S', { fixed: true, dx: -15 * u, dy: 16 * u, bold: true, size: 1.2 }).text(m, n, 'G', { fixed: true, dx: 17 * u, dy: -15 * u, bold: true, size: 1.2 });
        if (look && st > 3 && st < 5 && !(qa === m && qb === n)) g.pt(qa, qb, { r: 9, color: C.accent }).text(qa, qb, 'Q', { fixed: true, dx: 19 * u, dy: 17 * u, bold: true, size: 1.1, color: C.accent }); else if (look && st > 3 && st < 5) g.text(qa, qb, '（Q）', { fixed: true, dx: 17 * u, dy: 14 * u, bold: true, color: C.accent });
        if (shut) { const d = 9 * u / g.kx; g.circle([a, b], 13 * u / g.kx, { fill: '#fff', fop: 1, color: C.accent, w: 2.5 }); for (const e of [1, -1]) g.seg([a - d * .75, b - e * d * .75], [a + d * .75, b + e * d * .75], { color: C.accent, w: 4 }); }
        else if (!look) g.pt(a, b, { r: 9, color: C.accent });
        if (!look) g.text(a, b, 'P', { fixed: true, dx: 19 * u, dy: 17 * u, bold: true, size: 1.1, color: C.accent });
      } }
  ],
  thumb: { m: 4, n: 3, t: 12, mode: 'look', st: 3 }, thumbPlot: 0,
  table: (s, on) => { const last = LAST(s); if (s.st < 3) return null; const r = S(s), { m, n, px: a, py: b } = s, all = cb(m + n, m), p1 = cb(a + b, a), p2 = cb(m - a + n - b, m - a), shut = s.mode === 'block' && a === m && b === n, end = s.st >= last;
    const f = s.mode === 'look' ? all : s.mode === 'via' ? `${p1}\\times ${p2}` : `${all}-${p1}\\times ${p2}`, rows = [['矢印の並べ方', { calc: 'c', label: `$${f}$`, value: `$${r.N}$` }]];
    if (end) rows.push(['$\\mathrm{G}$ の左の数と下の数', shut ? '$\\mathrm{G}$ に入れない' : { calc: 'u', label: `$${r.up[m - 1][n]}+${r.up[m][n - 1]}$`, value: `$${r.up[m - 1][n] + r.up[m][n - 1]}$` }]);
    return { rows, note: end && on('c') && (shut || on('u')) ? `$\\mathrm{S}$ から $\\mathrm{G}$ まで $${r.N}$ 通り。${shut ? '' : 'どちらで数えても同じ。'}` : '' }; },
  points: [
    '道順は、→ $m$ 個と ↑ $n$ 個の並べ方と1対1に対応し、${}_{m+n}\\mathrm{C}_m$ 通り。',
    '$\\mathrm{P}$ を通る：（$\\mathrm{S}$ から $\\mathrm{P}$）$\\times$（$\\mathrm{P}$ から $\\mathrm{G}$）。',
    '$\\mathrm{P}$ を通らない：（すべて）$-$（$\\mathrm{P}$ を通る）。',
    '書き込みで数えるときは、左の数と下の数を足していく。'
  ],
  exercises: [
    { level: '基本', q: '横に5区画、縦に2区画の碁盤の目の形をした町がある。左下の角から右上の角まで、遠回りをせずに行く道は何通りあるか。', hint: '→ と ↑ をそれぞれ何個並べるか。',
      a: '<p>→5個と↑2個の並べ方の数と同じ。7つの場所から↑を置く2か所を選んで</p><p>${}_7\\mathrm{C}_2=\\dfrac{7\\cdot6}{2\\cdot1}=21$（通り）</p>', show: { m: 5, n: 2, mode: 'look', px: 5, py: 2, t: 1, st: 5 } },
    { level: '標準', q: '横に5区画、縦に4区画の町で、左下の角を $\\mathrm{S}$、右上の角を $\\mathrm{G}$ とする。$\\mathrm{S}$ から右へ2区画、上へ2区画の交差点を $\\mathrm{P}$ とするとき、$\\mathrm{S}$ から $\\mathrm{G}$ までの最短経路について、次の数を求めよ。<br>(1) $\\mathrm{P}$ を通るもの<br>(2) $\\mathrm{P}$ を通らないもの', hint: '$\\mathrm{P}$ から $\\mathrm{G}$ までは、右へ何区画、上へ何区画か。',
      a: '<p>(1) $\\mathrm{S}$ から $\\mathrm{P}$ は ${}_4\\mathrm{C}_2=6$ 通り。$\\mathrm{P}$ から $\\mathrm{G}$ は右へ3、上へ2なので ${}_5\\mathrm{C}_2=10$ 通り。よって $6\\times10=60$（通り）</p><p>(2) すべての最短経路は ${}_9\\mathrm{C}_4=126$ 通り。よって $126-60=66$（通り）</p>', show: { m: 5, n: 4, mode: 'via', px: 2, py: 2, t: 1, st: 3 } },
    { level: '標準', q: '白玉5個と黒玉3個を左から横1列に並べる。同じ色の玉は区別しない。左から4個目までの中に、黒玉がちょうど1個ある並べ方は何通りあるか。また、この並べ方を最短経路に置きかえると、どんな道を数えていることになるか。', hint: '白を →、黒を ↑ と読みかえる。4個並べ終えたとき、どの交差点にいるか。',
      a: '<p>白を →、黒を ↑ と読む。横5区画、縦3区画の町で、4歩進んだときに黒が1個なら、右へ3、上へ1の交差点にいる。つまり<b>その交差点を通る最短経路</b>を数えることになる。</p><p>前の4個は白3個と黒1個で ${}_4\\mathrm{C}_1=4$ 通り、後の4個は白2個と黒2個で ${}_4\\mathrm{C}_2=6$ 通り。よって $4\\times6=24$（通り）</p>', show: { m: 5, n: 3, mode: 'via', px: 3, py: 1, t: 1, st: 3 } },
    { level: '標準', q: '横に4区画、縦に4区画の町で、左下の角を $\\mathrm{S}$、右上の角を $\\mathrm{G}$ とする。$\\mathrm{S}$ から右へ $x$ 区画、上へ $y$ 区画の交差点を $(x,\\ y)$ と書く。次の場合に、$\\mathrm{S}$ から $\\mathrm{G}$ までの最短経路は何通りあるか。<br>(1) $(2,\\ 2)$ と $(3,\\ 2)$ を結ぶ道が通れない<br>(2) (1) に加えて、交差点 $(1,\\ 3)$ も通れない', hint: '(1) 通れない道を通る経路の数を引く。(2) 1つの経路が、通れない道と $(1,\\ 3)$ の両方を通ることはあるか。',
      a: '<p>(1) すべての経路は ${}_8\\mathrm{C}_4=70$ 通り。このうち $(2,\\ 2)$ から $(3,\\ 2)$ へ進むものは、$\\mathrm{S}$ から $(2,\\ 2)$ が ${}_4\\mathrm{C}_2=6$ 通り、$(3,\\ 2)$ から $\\mathrm{G}$ が ${}_3\\mathrm{C}_1=3$ 通りなので $6\\times3=18$ 通り。よって $70-18=52$（通り）</p><p>(2) $(1,\\ 3)$ を通るものは ${}_4\\mathrm{C}_1\\times{}_4\\mathrm{C}_1=16$ 通り。$(1,\\ 3)$ を通ると、もう下へはもどれないので、(1) の道は通らない。重なりがないから $52-16=36$（通り）</p><p>(1) では交差点 $(2,\\ 2)$ は通れるので、$(2,\\ 2)$ を通る経路を全部引いてはいけない。</p>' },
    { level: '発展', q: '→5個と↑3個を1列に並べる。左から何個目までを見ても、<b>→ の個数が ↑ の個数以上</b>になっている並べ方は何通りあるか。', hint: '横5、縦3の町に直す。右へ $x$、上へ $y$ の交差点のうち、通ってよいのは $x\\geqq y$ の所だけ。数を書き込もう。',
      a: '<p>通ってよい交差点は $x\\geqq y$ の所だけなので、そのほかを $0$ と考えて、左と下の数を足していく。</p><table><tr><th></th><th>$x=0$</th><th>$1$</th><th>$2$</th><th>$3$</th><th>$4$</th><th>$5$</th></tr><tr><th>$y=3$</th><td></td><td></td><td></td><td>5</td><td>14</td><td><b>28</b></td></tr><tr><th>$y=2$</th><td></td><td></td><td>2</td><td>5</td><td>9</td><td>14</td></tr><tr><th>$y=1$</th><td></td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr><tr><th>$y=0$</th><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td></tr></table><p>よって $28$ 通り。</p>' }
  ]
});
})();
