/* 立体の見取り図を読む：見取り図から「実際の長さ・角」を計算し、取り出した図形を平面に置き直す。DOMは使わない。
   考え方（docs/FIGURE_TOOL.md の「立体の見取り図」）
   1. 見取り図は平行投影なので、平行な線の長さの比・線分上の内分の比は、図のままで正しい。
      この関係だけで、各点を「4つの点の一次結合」で表す（位置の関係。長さはまだ使わない）。
   2. 3方向のベクトルどうしの内積（6つの数）を未知数にすると、長さの2乗・直角・等しい長さは、どれも1次式になる。
      書かれた長さや印を連立し、ある長さが「決まる／決まらない」を正確に判定する。
   見かけの角や長さから、実際の値を作ることはしない。 */
(function (root) {
'use strict';
const Fig = root.Fig, S = Fig.solid = {}, DEG = 180 / Math.PI;
const NAME = p => (p && p.name) || '○';
const pairKey = (a, b) => (a < b ? a + '|' + b : b + '|' + a);

/* ---------- 1次式の集まり（掃き出し法） ---------- */
/** n個の未知数の1次式を、たがいに独立なものだけ残して持つ */
const Lin = n => {
  const rows = [], piv = [];
  const reduce = v => {
    const w = Float64Array.from(v);
    rows.forEach((r, i) => { const c = w[piv[i]]; if (c) for (let j = 0; j < w.length; j++) w[j] -= c * r[j]; });
    return w;
  };
  const top = w => { let m = 0; for (let j = 1; j < n; j++) if (Math.abs(w[j]) > Math.abs(w[m])) m = j; return m; };
  const add = v => { // 独立なら加えて true
    const w = reduce(v), p = top(w), size = Math.max(1e-300, ...Array.from(v).slice(0, n).map(Math.abs));
    if (Math.abs(w[p]) < 1e-7 * size) return false;
    const c = w[p]; for (let j = 0; j < w.length; j++) w[j] /= c;
    for (const r of rows) { const q = r[p]; if (q) for (let j = 0; j < w.length; j++) r[j] -= q * w[j]; }
    rows.push(w); piv.push(p); return true;
  };
  const copy = () => { const L = Lin(n); rows.forEach((r, i) => L.push(Float64Array.from(r), piv[i])); return L; };
  return { rows, reduce, add, copy, push: (r, p) => { rows.push(r); piv.push(p); }, max: w => Math.abs(w[top(w)]) };
};
const rankOf = V => { const L = Lin(V[0].length); return V.filter(v => L.add(v)).length; };

/* ---------- 数の表し方 ---------- */
/** 図から読んだ比を、近い簡単な分数にそろえる（0〜1） */
const nice = t => {
  if (Math.abs(t - .5) < .02) return .5;
  for (const q of [3, 4, 5, 6]) { const p = Math.round(t * q); if (p > 0 && p < q && Math.abs(t - p / q) < .011) return p / q; }
  return t;
};
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** 2乗が d2 の長さを 4√2、3√2/2 の形で。表せなければ null */
S.surd = (d2, unit = '') => {
  if (!(d2 > 0)) return null;
  for (let q = 1; q <= 144; q++) {
    const p = Math.round(d2 * q); if (!p || Math.abs(d2 * q - p) > 1e-9 * Math.max(1, d2 * q)) continue;
    let n = p * q, k = 1; for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { n /= i * i; k = i; break; }
    const g = gcd(k, q), a = k / g, b = q / g; if (n > 2000 || b > 24) return null;
    const up = (a > 1 || n === 1 ? a : '') + (n > 1 ? `√${n}` : '');
    if (!unit) return b > 1 ? `${up}/${b}` : up;
    return b > 1 ? `\\frac{${Fig.tex(up)}}{${b}}${unit}` : (up === '1' ? '' : up) + unit;
  }
  return null;
};
/** 長さの文字 → {v, sym}。a や 2√3a は文字つき、読めなければ v は NaN */
const readLen = t => {
  const v = Fig.value(t); if (Number.isFinite(v)) return { v, sym: '' };
  const m = String(t).trim().match(/^(.*?)\s*([a-zA-Zα-ω])$/), k = m && (m[1] === '' ? 1 : Fig.value(m[1]));
  return m && Number.isFinite(k) ? { v: k, sym: m[2] } : { v: NaN, sym: '' };
};

/* ---------- 三角形を解く（辺 s[i] は角 A[i] の向かい） ---------- */
const solveTri = (s, A) => {
  s = [...s]; A = [...A]; const ok = v => Number.isFinite(v) && v > 0, R = d => d / DEG;
  for (let n = 0; n < 5; n++) {
    if (A.filter(ok).length === 2) { const i = A.findIndex(v => !ok(v)); A[i] = 180 - A.filter(ok).reduce((x, y) => x + y, 0); }
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3, l = (i + 2) % 3; if (!ok(A[i])) continue; const c = Math.cos(R(A[i]));
      if (!ok(s[i]) && ok(s[j]) && ok(s[l])) s[i] = Math.sqrt(s[j] ** 2 + s[l] ** 2 - 2 * s[j] * s[l] * c);
      for (const [x, y] of [[j, l], [l, j]]) {
        if (ok(s[x]) || !ok(s[i])) continue;
        if (ok(A[x])) s[x] = s[i] * Math.sin(R(A[x])) / Math.sin(R(A[i]));
        else if (ok(s[y]) && s[i] >= s[y]) s[x] = s[y] * c + Math.sqrt(Math.max(0, s[i] ** 2 - (s[y] * Math.sin(R(A[i]))) ** 2)); // 2通りにならないときだけ
      }
    }
  }
  return s;
};

/** 取り込んだ図では、図の上で線が重なっただけの所にも名前のない点が入り、線が切れている。その点を除いて線をつなぎ直す */
S.clean = f => {
  const drop = [], size = Fig.size(f), M = new Map(f.points.map(p => [p.id, p])); let segs = f.segs;
  for (const p of f.points) {
    if (p.name || p.def || f.labels.some(l => [l.v, l.a, l.b].includes(p.id)) || f.circles.some(c => c.o === p.id || c.through === p.id)) continue;
    const E = segs.filter(s => s.a === p.id || s.b === p.id); if (![0, 2, 4].includes(E.length)) continue; if (!E.length && segs.filter(s => { const q = Fig.onLine(p, M.get(s.a), M.get(s.b)); return Math.abs(q.d) < .006 * size && q.t > 0 && q.t < 1; }).length < 2) continue;
    const far = E.map(s => (s.a === p.id ? s.b : s.a)), twin = far.map((v, i) => far.findIndex((w, j) => j !== i && Fig.ang(p, M.get(v), M.get(w)) > 178)); if (twin.some((j, i) => j < 0 || twin[j] !== i)) continue;
    segs = segs.filter(s => !E.includes(s)); twin.forEach((j, i) => { if (i < j) segs.push({ ...E[i], a: far[i], b: far[j], style: E[i].style === E[j].style ? E[i].style : 'solid' }); }); drop.push(p.id);
  }
  return drop.length ? { ...f, points: f.points.filter(p => !drop.includes(p.id)), segs } : f;
};

/* ================= 見取り図を読む ================= */
let last = null;
/** 図全体を読む。結果は、図が変わらない間は使い回す */
S.read = f => {
  const k = JSON.stringify([f.points, f.segs, f.labels, f.solid]);
  if (!last || last.k !== k) last = { k, v: readAll(S.clean(f)) };
  return last.v;
};
const readAll = f => {
  const G = Fig.graph(f), P = G.pts, n = P.length, ix = new Map(P.map((p, i) => [p.id, i])), id = i => P[i].id;
  const size = Fig.size(f), vec = (a, b) => [P[b].x - P[a].x, P[b].y - P[a].y], len = v => Math.hypot(...v);
  const joined = P.map((p, i) => P.map((q, j) => i !== j && G.conn(p.id, q.id)));
  const edges = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (joined[i][j]) edges.push([i, j]);
  const labs = k => f.labels.filter(l => l.kind === k && (l.kind === 'text' || (ix.has(l.a) && ix.has(l.b) && (!l.v || ix.has(l.v))))).map(l => ({ l, a: ix.get(l.a), b: ix.get(l.b), v: l.v && ix.get(l.v) }));

  /* 書かれた長さ。数が1つもなく文字が1種類だけなら、その文字を長さの単位とみる（1辺 a の立方体など） */
  const lens = labs('len').filter(q => q.l.text && !q.l.meas).map(q => ({ ...q, ...readLen(q.l.text) }));
  const syms = [...new Set(lens.filter(q => q.sym).map(q => q.sym))], unit = !lens.some(q => q.v > 0 && !q.sym) && syms.length === 1 ? syms[0] : '';
  lens.forEach(q => { if (q.sym && q.sym !== unit) q.v = NaN; });
  const ticks = labs('tick'), rights = labs('right'), angs = labs('angle').filter(q => !q.l.meas).map(q => ({ ...q, deg: Fig.value(q.l.text) })).filter(q => q.deg > 0 && q.deg < 180), eqs = labs('eqang');

  /* ----- 1. 位置の関係 ----- */
  const rel = Lin(n), one = i => { const v = new Float64Array(n); v[i] = 1; return v; }, comb = L => { const v = new Float64Array(n); for (const [i, c] of L) v[i] += c; return v; };
  let rows, body; // rows[i]：点iを自由な点の一次結合で表したもの、body：位置の関係が1つに決まった点の集まり
  const refresh = () => {
    rows = P.map((_, i) => rel.reduce(one(i))); const free = n - rel.rows.length; body = null;
    if (free === 4) { body = new Set(P.keys()); return; } if (free < 4) return;
    let seen = 0, heavy = 0; for (let v = 0; v < n && seen < 1500; v++) { const N = [...P.keys()].filter(j => joined[v][j]);
      for (let a = 0; a < N.length; a++) for (let b = a + 1; b < N.length; b++) for (let c = b + 1; c < N.length && seen < 1500; c++) {
        const L = Lin(n); seen++; if (![v, N[a], N[b], N[c]].every(i => L.add(rows[i]))) continue;
        const B = [...P.keys()].filter(i => L.max(L.reduce(rows[i])) < 1e-7); const w = B.length * 1000 + B.reduce((m, i) => m + B.filter(j => joined[i][j]).length, 0); if (!body || w > heavy) { heavy = w; body = new Set(B); } } }
  };
  refresh();
  /** 関係を1つ加える。すでに決まった立体をつぶしてしまう関係（見かけだけの平行など）は入れない */
  const relate = (L, weak = false) => {
    const w = rel.reduce(comb(L)), m = rel.max(w); if (m < 1e-7) return 'same';
    if (body && body.size >= (weak ? 4 : 5) && L.every(([i]) => body.has(i))) return m < .05 ? 'same' : 'no';
    if (n - rel.rows.length <= 4) return m < .05 ? 'same' : 'no';
    rel.add(w); refresh(); return 'new';
  };
  const sameVec = (a, b, c, d) => { const v = comb([[a, 1], [b, -1], [c, -1], [d, 1]]), w = comb([[a, 1], [b, -1], [c, 1], [d, -1]]); return rel.max(rel.reduce(v)) < 1e-7 || rel.max(rel.reduce(w)) < 1e-7; };
  /** 書かれた長さ（平行移動で移るものも含む） */
  const written = (a, b) => (lens.find(q => q.v > 0 && ((q.a === a && q.b === b) || (q.a === b && q.b === a))) || lens.find(q => q.v > 0 && sameVec(a, b, q.a, q.b)))?.v;
  const lab = (L, a, b) => L.find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a));

  // (a) 平行四辺形になっている4点（箱の面、角錐の底面など）
  const near = (u, v, s) => Math.hypot(u[0] - s * v[0], u[1] - s * v[1]) < Math.min(.02 * size, .07 * len(u));
  const cls = edges.map(e => edges.filter(g => { const u = vec(...e), v = vec(...g); return near(u, v, 1) || near(u, v, -1); }).length), quads = [];
  edges.forEach((e, i) => edges.forEach((g, j) => {
    if (j <= i || new Set([...e, ...g]).size < 4) return; const [a, b] = e, u = vec(a, b); let [c, d] = g; if (near(u, vec(c, d), -1)) [c, d] = [d, c]; else if (!near(u, vec(c, d), 1)) return;
    if (!joined[a][c] || !joined[b][d]) return; if (Math.abs(u[0] * vec(a, c)[1] - u[1] * vec(a, c)[0]) < .02 * size * len(u)) return;
    const x = lab(lens, a, b)?.v, y = lab(lens, c, d)?.v; if (x > 0 && y > 0 && Math.abs(x - y) > 1e-6 * x) return;
    quads.push({ q: [a, b, d, c], w: cls[i] });
  }));
  quads.sort((a, b) => b.w - a.w); const faces = quads.filter(({ q: [a, b, d, c] }) => relate([[a, 1], [b, -1], [d, 1], [c, -1]]) !== 'no').map(q => q.q);

  // (b) 線分の途中の点。2本の線の交点なら計算で、1本だけなら書かれた長さ・印・図の比で
  const lines = P.map(() => []), guess = new Map(), feet = new Set(), hang = new Map();
  for (const s of f.segs) { const M = G.members.get(s.id); if (!M || s.ext) continue; for (const m of M.slice(1, -1)) lines[ix.get(m)].push([ix.get(M[0]), ix.get(M[M.length - 1])]); }
  edges.forEach(([a, b]) => { if (f.segs.some(s => (G.members.get(s.id) || []).includes(id(a)) && G.members.get(s.id).includes(id(b)))) return; (G.path(id(a), id(b)) || []).slice(1).forEach(e => { const m = ix.get(e.a); lines[m].push([a, b]); }); });
  const ratio = (p, a, b) => {
    const ta = lab(ticks, a, p), tb = lab(ticks, p, b); if (ta && tb && (ta.l.n || 1) === (tb.l.n || 1)) return { t: .5 };
    const x = written(a, p), y = written(p, b), z = written(a, b); if (x > 0 && y > 0) return { t: x / (x + y) }; if (x > 0 && z > x) return { t: x / z }; if (y > 0 && z > y) return { t: 1 - y / z };
    if ([[a, p], [p, b]].some(e => { const q = lab(lens, ...e); return q && !(q.v > 0); })) return null; // 「x」などと書かれた所は、図の比で決めない
    const D = P[p].def, k = D && (D.type === 'mid' ? .5 : D.type === 'onseg' ? D.k ?? .5 : NaN); if (k > 0 && k < 1 && D.of[0] === id(a) && D.of[1] === id(b)) return { t: k, drawn: D.type !== 'mid' && !rights.some(q => q.v === p) }; // 道具でかいた点は、その比をそのまま使う
    const u = vec(a, b), v = vec(a, p); return { t: nice((u[0] * v[0] + u[1] * v[1]) / (u[0] ** 2 + u[1] ** 2)), drawn: true };
  };
  const cut = (a, b, c, d) => { // 2直線の交点（位置の関係の中で）。同じ平面になければ null
    const z = [...rows[b]].map((v, j) => v - rows[a][j]), w = [...rows[d]].map((v, j) => v - rows[c][j]), y = [...rows[c]].map((v, j) => v - rows[a][j]);
    const m = Lin(2); for (let j = 0; j < n; j++) { const r = [z[j], -w[j], y[j]]; if (!m.add(r)) { const e = m.reduce(r); if (Math.abs(e[2]) > 1e-7) return null; } } if (m.rows.length < 2) return null;
    const s = m.reduce([1, 0, 0]); return -s[2];
  };
  const placeOn = () => { const todo = new Set([...P.keys()].filter(i => lines[i].length && !(body && body.size >= 5 && body.has(i)))), deg = i => f.segs.filter(s => s.a === id(i) || s.b === id(i)).length;
    for (let go = true; go;) { go = false;
      for (const p of [...todo].sort((x, y) => deg(x) - deg(y))) { const L = lines[p].filter(e => e.every(i => !todo.has(i) && !hang.has(i))); if (!L.length) continue;
        let t = null, e = L[0], r = null; for (const g of L.slice(1)) { const c = cut(...e, ...g); if (c !== null && c > 0 && c < 1) { t = c; break; } }
        if (t === null) { r = ratio(p, ...e); if (!r) { todo.delete(p); hang.set(p, e); go = true; continue; } t = r.t; }
        todo.delete(p); go = true; const was = relate([[p, 1], [e[0], t - 1], [e[1], -t]]); if (was === 'new' && r?.drawn) guess.set(p, { a: e[0], b: e[1], t }); } } };
  placeOn();
  // (c) 平行で長さのちがう線（台形、角錐台、ななめに切った柱）
  const par = (e, g, weak) => { const [a, b] = e, [c, d] = g, u = vec(a, b), v = vec(c, d), s = Math.sign(u[0] * v[0] + u[1] * v[1]) || 1, x = written(a, b), y = written(c, d); let k = len(u) / len(v); if (x > 0 && y > 0) k = x / y; else if (Math.abs(k - 1) < .03) k = 1; else k = k < 1 ? nice(k) : 1 / nice(1 / k); return relate([[b, 1], [a, -1], [d, -k * s], [c, k * s]], weak); };
  const marks = labs('para'); marks.forEach((q, i) => marks.slice(i + 1).forEach(r => { if ((q.l.n || 1) === (r.l.n || 1)) par([q.a, q.b], [r.a, r.b], false); }));
  if (n - rel.rows.length > 4 && body) {
    const C = [], ends = i => !hang.has(i) && !lines[i].length; edges.forEach((e, i) => edges.slice(i + 1).forEach(g => { if (new Set([...e, ...g]).size < 4 || ![...e, ...g].every(ends)) return; const u = vec(...e), v = vec(...g), s = Math.abs(u[0] * v[1] - u[1] * v[0]) / len(u) / len(v); if (s < .02 && Math.min(len(u), len(v)) > .06 * size) C.push({ e, g, s }); }));
    C.sort((x, y) => x.s - y.s).forEach(({ e, g }) => { if ([...e, ...g].some(i => !body?.has(i))) par(e, g, true); }); placeOn();
  }

  // 線の上にあるのに、位置の関係と合わない点の数（平面の図を立体と読みまちがえたときに多くなる）
  const odd = [...P.keys()].filter(p => P[p].name && !hang.has(p) && lines[p].some(([a, b]) => { const t = Fig.onLine(P[p], P[a], P[b]).t; return rel.max(rel.reduce(comb([[p, 1], [a, t - 1], [b, -t]]))) > .05; })).length;

  /* ----- 座標（4点を基準にした係数。長さはまだ持たない） ----- */
  const at = new Map(); let O = null;
  const setCoords = () => {
    at.clear(); if (!body) return; const B = [...body]; let best = null;
    for (const v of B) { const N = B.filter(j => joined[v][j]).sort((x, y) => cnt(v, y) - cnt(v, x)), pick = [v]; for (const j of [...N, ...B]) { if (pick.length === 4) break; if (!pick.includes(j) && rankOf([...pick, j].map(i => rows[i])) === pick.length + 1) pick.push(j); } if (pick.length === 4) { const w = pick.slice(1).reduce((s, j) => s + cnt(v, j), 0); if (!best || w > best.w) best = { pick, w }; } }
    if (!best) { body = null; return; } O = best.pick; const M = O.map(i => rows[i]);
    for (const p of B) { const L = Lin(4); for (let j = 0; j < n; j++) L.add([M[0][j], M[1][j], M[2][j], M[3][j], rows[p][j]]); const q = [1, 2, 3].map(i => { const e = [0, 0, 0, 0, 0]; e[i] = 1; const x = -L.reduce(e)[4]; return Math.abs(x - Math.round(x * 5040) / 5040) < 1e-9 ? Math.round(x * 5040) / 5040 : x; }); at.set(p, q); }
  };
  const cnt = (a, b) => (joined[a][b] ? edges.filter(g => sameVec(a, b, ...g)).length : 0);
  setCoords();

  /* ----- 2. 長さと角の条件（内積6つの1次式） ----- */
  const V = (a, b) => { const p = at.get(a), q = at.get(b); return [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; };
  const dotRow = (x, y, rhs = 0) => [x[0] * y[0], x[1] * y[1], x[2] * y[2], x[0] * y[1] + x[1] * y[0], x[0] * y[2] + x[2] * y[0], x[1] * y[2] + x[2] * y[1], rhs];
  const sq = (a, b, rhs) => dotRow(V(a, b), V(a, b), rhs), minus = (r, s, k = 1) => r.map((v, i) => v - k * s[i]);
  const has = (...I) => I.every(i => at.has(i));
  let sys = Lin(6), form = Lin(6); const conflicts = []; // form：長さの値を使わない条件だけ（直角・等しい長さ）
  const put = (row, isForm) => { const w = sys.reduce(row); if (sys.add(row)) { if (isForm) form.add(row); return 'new'; } if (isForm) form.add(row); const big = Math.max(1e-9, Math.abs(row[6]), ...sys.rows.map(r => Math.abs(r[6]))); return Math.abs(w[6]) < 1e-3 * big ? 'same' : 'no'; };
  const val = (row, L = sys) => { const w = L.reduce(row); return L.max(w) < 1e-7 * Math.max(...row.slice(0, 6).map(Math.abs), 1e-9) ? -w[6] : null; };
  const zero = row => { const v = val(row, form); return v !== null && Math.abs(v) < 1e-9; };
  const tris = []; for (const [a, b] of edges) for (let c = b + 1; c < n; c++) if (joined[a][c] && joined[b][c] && has(a, b, c) && rankOf([V(a, b), V(a, c)]) === 2) tris.push([a, b, c]);
  angs.forEach(q => { if (has(q.v, q.a, q.b) && rankOf([V(q.v, q.a), V(q.v, q.b)]) === 2 && !tris.some(t => [q.v, q.a, q.b].every(i => t.includes(i)))) tris.push([q.v, q.a, q.b]); }); // 角だけ書かれ、向かいの辺がない所も
  const sameRay = (v, a, b) => { const x = V(v, a), y = V(v, b); return rankOf([x, y]) === 1 && x[0] * y[0] + x[1] * y[1] + x[2] * y[2] > 0; };
  const angleOf = (v, a, b) => { if (zero(dotRow(V(v, a), V(v, b)))) return 90; const q = angs.find(q => q.v === v && has(q.a, q.b) && ((sameRay(v, a, q.a) && sameRay(v, b, q.b)) || (sameRay(v, a, q.b) && sameRay(v, b, q.a)))); return q ? q.deg : NaN; };
  /** 角の値を使う条件。必要な長さが分かってから1次式になるので、くり返す */
  const useAngles = () => { for (let go = true, k = 0; go && k < 8; k++) { go = false; const add = (r, fm) => { if (put(r, fm) === 'new') go = true; };
    for (const T of tris) { const A = T.map((v, i) => angleOf(v, T[(i + 1) % 3], T[(i + 2) % 3])), side = T.map((_, i) => sq(T[(i + 1) % 3], T[(i + 2) % 3])), kn = A.filter(Number.isFinite).length;
      if (kn >= 2) { if (kn === 2) { const i = A.findIndex(v => !Number.isFinite(v)); A[i] = 180 - A.filter(Number.isFinite).reduce((x, y) => x + y, 0); } const s2 = A.map(a => Math.sin(a / DEG) ** 2); if (A.every(a => a > 0)) [[0, 1], [1, 2]].forEach(([i, j]) => add(minus(side[i], side[j], s2[i] / s2[j]), true)); continue; }
      const i = A.findIndex(a => Number.isFinite(a) && a !== 90); if (i >= 0) { const c = Math.cos(A[i] / DEG), j = (i + 1) % 3, l = (i + 2) % 3, x2 = val(side[j]), y2 = val(side[l]), o2 = val(side[i]), dot = dotRow(V(T[i], T[j]), V(T[i], T[l]));
        if (x2 > 0 && y2 > 0) add([...dot.slice(0, 6), c * Math.sqrt(x2 * y2)]);
        else { const rx = form.reduce(side[j]), ry = form.reduce(side[l]), m = form.max(rx), p = [...rx].findIndex(v => Math.abs(v) === m), q = m > 1e-7 ? ry[p] / rx[p] : 0; if (q > 0 && [...ry].every((v, e) => Math.abs(v - q * rx[e]) < 1e-7)) add(minus(dot, side[j], c * Math.sqrt(1 / q) * q), true);
          else for (const [u, w] of [[j, l], [l, j]]) { const s2 = val(side[u]); if (s2 > 0 && o2 >= s2) add([...side[w].slice(0, 6), (Math.sqrt(s2) * c + Math.sqrt(Math.max(0, o2 - s2 * (1 - c * c)))) ** 2]); } } }
      T.forEach((v, i) => { const u = T[(i + 1) % 3], w = T[(i + 2) % 3], e = eqs.filter(q => q.v === v && has(q.a, q.b)), g = eqs.filter(q => q.v === u && has(q.a, q.b)); const on = (q, v, a, b) => (sameRay(v, a, q.a) && sameRay(v, b, q.b)) || (sameRay(v, a, q.b) && sameRay(v, b, q.a)); if (e.some(q => on(q, v, u, w) && g.some(r => r.l.n === q.l.n && on(r, u, v, w)))) add(minus(sq(v, w), sq(u, w)), true); }); } } };
  const nm = i => NAME(P[i]), note = (r, w) => { if (r === 'no') conflicts.push(w); };
  const base = () => {
    lens.forEach((q, i) => { if (q.v > 0 && has(q.a, q.b)) { note(put(sq(q.a, q.b, q.v ** 2)), `${nm(q.a)}${nm(q.b)}＝${q.l.text}`); const s = lens.slice(0, i).find(r => r.v === q.v && has(r.a, r.b)); if (s) form.add(minus(sq(q.a, q.b), sq(s.a, s.b))); } });
    rights.forEach(q => has(q.a, q.b, q.v) && note(put(dotRow(V(q.v, q.a), V(q.v, q.b)), true), `∠${nm(q.a)}${nm(q.v)}${nm(q.b)}の直角の印`));
    ticks.forEach((q, i) => { const r = ticks.slice(0, i).find(r => (r.l.n || 1) === (q.l.n || 1) && has(r.a, r.b)); if (r && has(q.a, q.b)) note(put(minus(sq(q.a, q.b), sq(r.a, r.b)), true), `${nm(q.a)}${nm(q.b)}の等しい長さの印`); });
    useAngles(); };

  /* ----- みなし（直方体など）。使うかどうかは f.solid.on / off に残す ----- */
  const opt = f.solid || {}, on = new Set(opt.on || []), off = new Set(opt.off || []), ways = [];
  const inner = i => lines[i].some(e => has(i, ...e) && rankOf([V(e[0], i), V(...e)]) === 1); // 辺の途中の点
  const findWays = () => {
    const E = edges.filter(e => has(...e)), groups = []; for (const e of E) { const g = groups.find(g => sameVec(...g[0], ...e)); if (g) g.push(e); else groups.push([e]); }
    const orient = g => { const v = V(...g[0]); return g.map(([a, b]) => { const w = V(a, b); return v[0] * w[0] + v[1] * w[1] + v[2] * w[2] > 0 ? [a, b] : [b, a]; }); };
    const flat = I => I.length >= 3 && rankOf(I.slice(1).map(i => V(I[0], i)).concat([[0, 0, 0]])) === 2;
    let cols = groups.filter(g => g.length >= 3).map(orient).filter(g => flat(g.map(e => e[0])));
    if (!cols.length) { // 長さのちがう平行な側面の辺（ななめに切った柱）：平行四辺形か直角の印のある側を底面とみる
      const pg = []; for (const e of E) { if (e.some(inner)) continue; const g = pg.find(g => rankOf([V(...g[0]), V(...e)]) === 1); if (g) g.push(e); else pg.push([e]); }
      cols = pg.filter(g => g.length >= 3).map(orient).map(g => [g, g.map(([a, b]) => [b, a])].filter(h => { const B = h.map(e => e[0]); return new Set(B).size === B.length && flat(B) && (faces.some(q => q.every(i => B.includes(i))) || rights.some(r => B.includes(r.v) && B.includes(r.a) !== B.includes(r.b))); })[0]).filter(Boolean);
    }
    const box = cols.length === 3 && rankOf(cols.map(g => V(...g[0]))) === 3, slant = (x, y) => angs.some(q => q.deg !== 90 && has(q.a, q.b, q.v) && ((rankOf([V(q.v, q.a), x]) === 1 && rankOf([V(q.v, q.b), y]) === 1) || (rankOf([V(q.v, q.a), y]) === 1 && rankOf([V(q.v, q.b), x]) === 1)));
    if (cols.length) { const R = []; for (const g of cols) { const w = V(...g[0]), B = g.map(e => e[0]); for (const j of B.slice(1)) { const x = V(B[0], j); if ((box ? cols.some(h => h !== g && rankOf([V(...h[0]), x]) === 1) : true) && !slant(w, x)) R.push(dotRow(w, x)); } }
      const q = !box && faces.find(q => q.every(i => cols[0].some(e => e[0] === i))), x = q && V(q[0], q[1]), y = q && V(q[0], q[3]); if (q && !slant(x, y)) R.push(dotRow(x, y)); // ななめに切った四角柱の底面
      const dirs = cols.map(g => V(...g[0])); if (!box) for (const e of cols[0]) for (const g of cols[0]) if (e[0] < g[0] && joined[e[0]][g[0]] && (cols[0].length === 3 || joined[e[1]][g[1]])) dirs.push(V(e[0], g[0])); // 立体の辺の向き
      ways.push({ id: 'box', auto: true, dirs, name: box ? '直方体' : 'まっすぐな柱', text: box ? '直方体とみなしています（印のない角も直角）' : q ? '底面は長方形、側面は底面に垂直とみなしています' : '側面は底面に垂直とみなしています', rows: R });
      if (box) ways.push({ id: 'cube', name: '立方体', text: '立方体とみなしています', rows: [...R, minus(sq(...cols[0][0]), sq(...cols[1][0])), minus(sq(...cols[1][0]), sq(...cols[2][0]))] });
      else if (cols.length === 1 && cols[0].length === 3) { const [a, b, c] = cols[0].map(e => e[0]); ways.push({ id: 'prism3', name: '正三角柱', text: '正三角柱とみなしています', rows: [...R, minus(sq(a, b), sq(b, c)), minus(sq(b, c), sq(c, a))] }); } return; }
    const corner = [...at.keys()].filter(i => !inner(i) && !feet.has(i));
    for (const q of faces) { if (!q.every(i => corner.includes(i))) continue; const top = corner.find(i => !q.includes(i) && q.every(j => joined[i][j]) && rankOf([V(q[0], q[1]), V(q[0], q[3]), V(q[0], i)]) === 3); if (top === undefined) continue;
      ways.push({ id: 'pyr4', name: '正四角錐', text: '正四角錐とみなしています', apex: top, base: q, rows: [minus(sq(q[0], q[1]), sq(q[0], q[3])), dotRow(V(q[0], q[1]), V(q[0], q[3])), ...[1, 2, 3].map(i => minus(sq(top, q[0]), sq(top, q[i])))] }); return; }
    const four = corner.filter(i => corner.filter(j => joined[i][j]).length >= 3); if (corner.length === 4 && four.length === 4) { const top = [...four].sort((x, y) => P[y].y - P[x].y)[0], b = four.filter(i => i !== top), eq = [minus(sq(b[0], b[1]), sq(b[1], b[2])), minus(sq(b[1], b[2]), sq(b[2], b[0])), minus(sq(top, b[0]), sq(top, b[1])), minus(sq(top, b[1]), sq(top, b[2]))];
      ways.push({ id: 'tet', name: '正四面体', text: '正四面体とみなしています', apex: top, base: b, rows: [...eq, minus(sq(top, b[0]), sq(b[0], b[1]))] }, { id: 'pyr3', name: '正三角錐', text: '正三角錐とみなしています', apex: top, base: b, rows: eq }); }
  };
  const takeWay = w => { const s = sys.copy(), g = form.copy(); const R = w.rows.map(r => put(r, true)); if (R.includes('no') && !w.auto) { sys = s; form = g; w.state = 'no'; return; } w.state = R.includes('new') ? 'used' : R.includes('no') ? 'no' : 'same'; };
  const metric = () => { sys = Lin(6); form = Lin(6); conflicts.length = 0; ways.length = 0; if (!at.size) return; base(); findWays(); ways.filter(w => !w.auto && on.has(w.id)).forEach(takeWay); useAngles(); ways.filter(w => w.auto && !off.has(w.id)).forEach(takeWay); useAngles();
    for (const w of ways) if (!w.state && !w.auto) { const s = sys, g = form; sys = s.copy(); form = g.copy(); const R = w.rows.map(r => put(r, true)); w.offer = R.includes('new') && !R.includes('no'); sys = s; form = g; } };
  metric();

  // (d) 面の中の垂線の足（直角の印つき）。立体の形が決まっていれば計算で、そうでなければ重心・中心など図で明らかな所
  for (let p = 0; p < n; p++) { if (at.has(p) || !body || hang.has(p)) continue; const R = rights.filter(q => q.v === p), tops = [...new Set(R.flatMap(q => [q.a, q.b]))].filter(i => at.has(i) && joined[p][i]); if (!R.length) continue; let done = false;
    for (const top of tops) { if (done) break; const T = tris.filter(t => !t.includes(top) && rankOf([V(t[0], t[1]), V(t[0], t[2]), V(t[0], top)]) === 3 && R.some(q => t.includes(q.a) || t.includes(q.b))).map(t => { const [a, b, c] = t.map(i => P[i]), D = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), v = ((P[p].x - a.x) * (c.y - a.y) - (P[p].y - a.y) * (c.x - a.x)) / D, w = ((b.x - a.x) * (P[p].y - a.y) - (b.y - a.y) * (P[p].x - a.x)) / D; return { t, w: [1 - v - w, v, w] }; }).filter(q => q.w.every(v => v > -.02));
      for (const { t: [a, b, c], w } of T) { const x = V(a, b), y = V(a, c), z = V(a, top), g = (u, v) => val(dotRow(u, v)), G5 = [g(x, x), g(y, y), g(x, y), g(z, x), g(z, y)]; let W = null, seen = false;
        if (G5.every(v => v !== null)) { const D = G5[0] * G5[1] - G5[2] ** 2, u = (G5[3] * G5[1] - G5[4] * G5[2]) / D, v = (G5[4] * G5[0] - G5[3] * G5[2]) / D; if (Math.abs(u - w[1]) < .15 && Math.abs(v - w[2]) < .15) W = [1 - u - v, u, v]; }
        else { const N = w.map(v => Math.round(v * 6) / 6); if (N.every((v, i) => Math.abs(v - w[i]) < .03) && Math.abs(N[0] + N[1] + N[2] - 1) < 1e-9) { W = N; seen = true; } }
        if (W) { const A = at.get(a); at.set(p, A.map((v, i) => v + W[1] * x[i] + W[2] * y[i])); feet.add(p); if (seen) guess.set(p, { face: [a, b, c] }); done = true; break; } } }
    if (done) metric(); }

  /* ----- 位置の関係が決まらない点の長さ：三角形を1つずつ解く ----- */
  const extra = new Map(), loose = [...P.keys()].filter(i => !at.has(i)), deg = (v, a, b) => (rights.some(q => q.v === v && ((q.a === a && q.b === b) || (q.a === b && q.b === a))) ? 90 : angs.find(q => q.v === v && ((q.a === a && q.b === b) || (q.a === b && q.b === a)))?.deg ?? NaN);
  const D2 = (a, b) => { if (a === b) return 0; if (has(a, b)) return val(sq(a, b)); return extra.get(pairKey(a, b)) ?? null; };
  if (loose.length) { lens.forEach(q => { if (q.v > 0 && !has(q.a, q.b)) extra.set(pairKey(q.a, q.b), q.v ** 2); }); ticks.forEach(q => ticks.forEach(r => { if (q !== r && (q.l.n || 1) === (r.l.n || 1) && !has(q.a, q.b) && D2(q.a, q.b) === null && D2(r.a, r.b) > 0) extra.set(pairKey(q.a, q.b), D2(r.a, r.b)); }));
    const pair = (a, b) => joined[a][b] || !!lab(lens, a, b);
    for (let go = true; go;) { go = false; for (const p of loose) for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) { if (a === p || b === p || !pair(p, a) || !pair(p, b) || !pair(a, b)) continue; if (hang.has(p) && hang.get(p).includes(a) && hang.get(p).includes(b)) continue; const T = [p, a, b], s = T.map((_, i) => Math.sqrt(D2(T[(i + 1) % 3], T[(i + 2) % 3]) ?? NaN)), r = solveTri(s, T.map((v, i) => deg(v, T[(i + 1) % 3], T[(i + 2) % 3]))); T.forEach((_, i) => { const x = T[(i + 1) % 3], y = T[(i + 2) % 3]; if (!(s[i] > 0) && r[i] > 0 && !has(x, y)) { extra.set(pairKey(x, y), r[i] ** 2); go = true; } }); } } }

  /* ----- 線のつながり（立体の中で。図の上でたまたま重なった点は、つながりとみない） ----- */
  const col3 = (a, p, b) => (has(a, p, b) ? rankOf([V(a, p), V(a, b), [0, 0, 0]]) === 1 : hang.get(p)?.includes(a) && hang.get(p).includes(b));
  const runs = f.segs.map(s => (G.members.get(s.id) || []).map(i => ix.get(i))).filter(m => m.length > 1).map(m => m.filter((p, i) => i === 0 || i === m.length - 1 || col3(m[0], p, m[m.length - 1]))), onRun = (a, b) => runs.some(m => m.includes(a) && m.includes(b));
  const between = (a, p, b) => { if (!has(a, p, b) || !col3(a, p, b)) return false; const u = V(a, b), v = V(a, p), t = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (u[0] ** 2 + u[1] ** 2 + u[2] ** 2); return t > 1e-6 && t < 1 - 1e-6; };
  const link = (a, b, k = 0) => a !== b && (onRun(a, b) || (k < 5 && [...P.keys()].some(p => p !== a && p !== b && onRun(a, p) && between(a, p, b) && link(p, b, k + 1))));

  const I = i => ix.get(i), space = !!body && at.size >= 4;
  const sol = { f, G, P, n, ix, id, at, V, has, sys: () => sys, form: () => form, val, zero, sq, dotRow, D2, minus, lens, ticks, angs, rights, edges, joined, faces, guess, hang, unit, conflicts, ways, lines, space, nm, rankOf, link, between, col3, cols: ways.find(w => w.id === 'box'),
    /** 実際の長さの2乗。決まらなければ null */
    d2: (a, b) => { const v = D2(I(a), I(b)); return v !== null && v > 1e-12 ? v : null; },
    /** 角 a-v-b が、印やみなしから直角といえるか（長さの値は使わない） */
    square: (v, a, b) => (has(I(v), I(a), I(b)) ? zero(dotRow(V(I(v), I(a)), V(I(v), I(b)))) : deg(I(v), I(a), I(b)) === 90),
    odd, noLen: !lens.some(q => q.v > 0) };
  return sol;
};

/* ================= 立体かどうか ================= */
/** 自動の判断。{solid, why}。f.solid.as が 'flat' / 'solid' なら先生の選択が優先 */
S.judge = f => { const as = f.solid?.as; if (as === 'flat' || as === 'solid') return { solid: as === 'solid', why: '', set: true }; return { ...auto(f), set: false }; };
const auto = f => {
  const no = { solid: false, why: '' }; if (f.points.length < 4 || f.segs.length < 5) return no;
  const s = S.read({ ...f, solid: undefined }); if (!s.space) return no;
  f = s.f; const M = i => s.P[i], skew = s.rights.find(q => Math.abs(Fig.ang(M(q.v), M(q.a), M(q.b)) - 90) > 7);
  if (skew && s.has(skew.a, skew.b, skew.v)) return { solid: true, why: `直角の印のある∠${s.nm(skew.a)}${s.nm(skew.v)}${s.nm(skew.b)}が、図では90°でない` };
  const dash = f.segs.filter(q => q.style === 'dash').map(q => [s.ix.get(q.a), s.ix.get(q.b)]).filter(e => e.every(i => i !== undefined)), hidden = [...s.at.keys()].some(i => new Set(dash.filter(e => e.includes(i)).flat()).size >= 4); // かくれた頂点（破線が3本集まる）
  if (s.odd > 1 && !hidden) return no;
  const col = s.ways.find(w => w.id === 'box'); if (col) return { solid: true, why: '平行で同じ長さの辺が、3方向にある' };
  if (f.circles.length) return no;
  if (!dash.length) return no;
  const w = s.ways.find(w => w.base); if (!w) return s.at.size >= 6 && hidden ? { solid: true, why: 'かくれた線が3本集まる頂点がある' } : no; const V4 = [w.apex, ...w.base];
  if (w.id === 'pyr4') return dash.some(e => e.every(i => w.base.includes(i))) ? { solid: true, why: '角錐の形で、かくれた線がある' } : no;
  // 4点がたがいに結ばれた形：破線が、ほかの辺と交わる対角線なら四面体
  const cross = (a, b, c, d) => { const t = (p, q, r) => Math.sign((M(q).x - M(p).x) * (M(r).y - M(p).y) - (M(q).y - M(p).y) * (M(r).x - M(p).x)); return t(a, b, c) * t(a, b, d) < 0 && t(c, d, a) * t(c, d, b) < 0; };
  return dash.some(([a, b]) => V4.includes(a) && V4.includes(b) && cross(a, b, ...V4.filter(i => i !== a && i !== b))) ? { solid: true, why: '四面体の形で、かくれた線がある' } : no;
};

/* ================= 交点 ================= */
/** 立体の中で本当に交わる所だけを、名前なしの点として加えた写し */
S.withCross = f => {
  const s = S.read(f), g = Fig.clone(s.f); if (!s.space) return g;
  for (const c of Fig.crossings(s.f)) { const Q = c.of.map(i => s.ix.get(i)); if (c.type === 'inter' && s.has(...Q) && s.rankOf([s.V(Q[0], Q[1]), s.V(Q[0], Q[2]), s.V(Q[0], Q[3])]) === 2) Fig.addPoint(g, c.type, c.of, { id: c.id, name: '' }); }
  return g;
};

/* ================= 足りない長さ ================= */
/** T（点の組の列）の長さを決めるのに足りないものを、もとの図の辺から選ぶ。only：もとの図にある点 */
const lacking = (s, T, only) => {
  const open = T.filter(([a, b]) => !(s.D2(a, b) > 0)), out = [], ok = i => !only || only.has(s.id(i));
  for (const e of open) for (const p of e) if (s.hang.has(p) && ok(p)) { const [a, b] = s.hang.get(p); if (!s.has(p) && !out.some(q => q.b === p)) out.push({ a, b: p, ab: b }); }
  if (out.length) return out; if (!T.every(e => s.has(...e))) return open.map(([a, b]) => ({ a, b }));
  const L = s.sys().copy(), done = () => T.every(e => s.val(s.sq(...e), L) !== null), E = s.edges.filter(e => s.has(...e) && e.every(ok) && !(s.D2(...e) > 0)), par = e => s.edges.filter(g => s.has(...g) && s.rankOf([s.V(...e), s.V(...g)]) === 1).length, ask = e => s.lens.some(q => !(q.v > 0) && ((q.a === e[0] && q.b === e[1]) || (q.a === e[1] && q.b === e[0]))), inner = e => e.filter(i => s.lines[i].length).length;
  const byPar = E.map(e => ({ e, w: par(e) * 10 - (ask(e) ? 100 : 0) - inner(e) * 15 + (e.includes(0) ? 1 : 0) })).sort((x, y) => y.w - x.w).map(q => q.e), used = [];
  for (const e of [...byPar, ...open]) { if (done()) break; if (L.add(s.sq(...e, 1))) used.push(e); }
  const need = used.filter((e, i) => { const M = s.sys().copy(); used.forEach((g, j) => { if (j !== i && !used.dropped?.has(j)) M.add(s.sq(...g, 1)); }); const free = T.every(g => s.val(s.sq(...g), M) !== null); if (free) (used.dropped ||= new Set()).add(i); return !free; });
  return (need.length ? need : open).map(([a, b]) => ({ a, b }));
};

/* ================= 取り出し ================= */
/** 頂点の列を立体から取り出す。長さが決まれば、実際の形に置き直した図。
    o.asis：見取り図の向きのまま、o.calc：求めた長さも書く、o.inner：中の点と線も、o.only：もとの図にある点（足りない長さを選ぶ範囲）
    返り値：{ fig, notes, real, missing:[{a,b,ang?}], offers:[{id,name}], sides, kinds } または { reason } */
S.extract = (f, verts, o = {}) => {
  const s = S.read(f), n = verts.length; f = s.f; const Q = verts.map(v => s.ix.get(v)), nm = s.nm; if (n < 3 || Q.some(i => i === undefined) || new Set(verts).size < n) return { reason: '頂点を3つ以上選んでください' };
  const all = s.has(...Q), sideOf = i => [Q[i], Q[(i + 1) % n]];
  if (all) { const r = s.rankOf([...Q.slice(1).map(i => s.V(Q[0], i)), [0, 0, 0]]); if (r === 1) return { reason: '3つの点が一直線に並んでいます' }; if (r === 3) return { reason: `${Q.map(nm).join('・')} は同じ平面にありません` }; }
  else if (n > 3) return { reason: `点${nm(Q.find(i => !s.has(i)))}の位置が決まらないので、同じ平面にあるか分かりません` };
  // 基準の3点と、同じ平面にある点
  const k = all ? [2, 3, 4, 5, 6, 7, 8].find(j => j < n && s.rankOf([s.V(Q[0], Q[1]), s.V(Q[0], Q[j])]) === 2) : 2, T = [Q[0], Q[1], Q[k]], TE = [[T[0], T[1]], [T[0], T[2]], [T[1], T[2]]];
  const bary = i => { if (!all) return Q.includes(i) ? T.map(t => +(t === i)) : null; if (!s.has(i)) return null; const x = s.V(T[0], T[1]), y = s.V(T[0], T[2]), z = s.V(T[0], i); if (s.rankOf([x, y, z, [0, 0, 0]]) > 2) return null; const L = Lin2(x, y, z); return [1 - L[0] - L[1], ...L]; };
  let d = TE.map(e => s.D2(...e)), free = false; // free：長さが1つも書かれていないが、形（比）は決まる
  if (d.some(v => !(v > 0)) && all && s.noLen) { const L = s.sys().copy(); if (L.add(s.sq(...TE[0], 1))) { const v = TE.map(e => s.val(s.sq(...e), L)); if (v.every(x => x > 0)) { d = v; free = true; } } }
  let real = d.every(v => v > 0), bad = ''; if (real) { const [a, b, c] = d.map(Math.sqrt), m = Math.max(a, b, c); if (2 * m >= a + b + c - 1e-9 * m) { real = false; bad = '書かれた長さでは三角形になりません'; } }
  const drawn = i => ({ x: s.P[i].x, y: s.P[i].y }), pos = new Map();
  const inPlane = [...s.P.keys()].map(i => ({ i, w: bary(i) })).filter(q => q.w), show = real && !o.asis;
  const xy = new Map(); if (real) { const [a2, b2, c2] = d, a = Math.sqrt(a2), x = (a2 + b2 - c2) / (2 * a), y = Math.sqrt(Math.max(0, b2 - x * x)), K = [[0, 0], [a, 0], [x, y]]; for (const { i, w } of inPlane) xy.set(i, { x: w[0] * K[0][0] + w[1] * K[1][0] + w[2] * K[2][0], y: w[0] * K[0][1] + w[1] * K[1][1] + w[2] * K[2][1] }); }
  const vv = (i, j) => { const p = xy.get(i), q = xy.get(j); return Math.hypot(p.x - q.x, p.y - q.y); };
  const angle = i => { const p = xy.get(Q[i]), a = xy.get(Q[(i + 1) % n]), b = xy.get(Q[(i + n - 1) % n]); return Fig.ang(p, a, b); };
  const sq = Q.map((v, i) => s.square(verts[i], verts[(i + 1) % n], verts[(i + n - 1) % n]));
  if (show) place(s, Q, xy, sq, vv, angle, free).forEach((p, i) => pos.set(i, p)); else inPlane.forEach(({ i }) => pos.set(i, drawn(i)));
  // 同じ平面の点・線・書き込みだけの図を作り、平面の図と同じ取り出し方をする
  const g = Fig.empty(), ids = new Set(inPlane.map(q => s.id(q.i))); for (const { i } of inPlane) g.points.push({ id: s.id(i), name: s.P[i].name, ...pos.get(i) });
  for (const q of f.segs) { const M = s.G.members.get(q.id) || [], on = M.filter((i, j) => ids.has(i) && (j === 0 || j === M.length - 1 || s.col3(s.ix.get(M[0]), s.ix.get(i), s.ix.get(M[M.length - 1])))); if (on.length > 1) g.segs.push({ id: q.id, a: on[0], b: on[on.length - 1], style: show && q.style === 'dash' ? 'solid' : q.style, ...(q.color ? { color: q.color } : {}) }); }
  g.labels = f.labels.filter(l => l.kind !== 'text' && !l.meas && [l.v, l.a, l.b].every(i => !i || ids.has(i))).map(({ ox, oy, ...l }) => ({ ...l }));
  const e = Fig.extract(g, verts, { circles: false, inner: o.inner }); if (e.reason) return e;
  e.fig.title = Fig.nameOf(s.G, verts); e.moreCircles = e.hasCircles = false; const F = e.fig, find = (kind, a, b) => F.labels.find(l => l.kind === kind && !l.v && ((l.a === a && l.b === b) || (l.a === b && l.b === a)));
  // 直角：印やみなしから分かるものは初めから。長さを計算して分かるものは「求めた長さ」と一緒に
  verts.forEach((v, i) => { const a = verts[(i + n - 1) % n], b = verts[(i + 1) % n]; if (F.labels.some(l => l.v === v && (l.kind === 'right' || (l.kind === 'angle' && Fig.pt(F, l.a) && [a, b].includes(l.a) && [a, b].includes(l.b))))) return; const calc = !sq[i] && real && o.calc && Math.abs(angle(i) - 90) < 1e-5; if (sq[i] || calc) Fig.addLabel(F, { kind: 'right', v, a, b, ...(calc ? { calc: true } : {}) }); });
  // 長さ：平行移動で移る辺の長さは初めから。求めた長さは o.calc のときだけ
  const sides = verts.map((v, i) => { const w = verts[(i + 1) % n], [a, b] = sideOf(i), have = find('len', v, w)?.text; let text = have, given = !!have, exact = true;
    if (!have && all) { const t = s.lens.find(q => s.has(q.a, q.b) && same(s.V(a, b), s.V(q.a, q.b))); if (t) { text = t.l.text; given = true; Fig.addLabel(F, { kind: 'len', a: v, b: w, text }); } }
    const l2 = real && !free ? vv(a, b) ** 2 : null, v2 = l2 && (s.D2(a, b) ?? l2); if (!text && v2) { text = S.surd(v2, s.unit); if (!text) { exact = false; text = String(Math.round(Math.sqrt(v2) * 100) / 100) + s.unit; } if (o.calc) Fig.addLabel(F, { kind: 'len', a: v, b: w, text: (exact ? '' : '≈') + text, calc: true }); }
    return { a: v, b: w, len: v2 ? Math.sqrt(v2) : null, text: text || null, given, exact }; });
  const gap = /^(.+)は、もとの図に線がありません/, none = e.notes.map(t => t.match(gap)?.[1]).filter(Boolean), notes = e.notes.filter(t => !gap.test(t)); if (none.length) notes.push(`破線の${none.join('・')}は、もとの図にない線です`); if (bad) notes.push(bad); for (const i of Q) { const q = s.guess.get(i); if (q?.face) notes.push(`${nm(i)}は面${q.face.map(nm).join('')}の重心などとみています`); else if (q) notes.push(q.t === .5 ? `${nm(i)}は${nm(q.a)}${nm(q.b)}の中点とみています` : `${nm(i)}の位置は、図の比 ${nm(q.a)}${nm(i)}：${nm(i)}${nm(q.b)}＝${share(q.t)} で読みました`); }
  const missing = real || bad ? [] : lacking(s, TE, o.only).map(m => { const q = { a: s.id(m.a), b: s.id(m.b) }; const v = [...s.P.keys()].find(v => v !== m.a && v !== m.b && s.joined[v][m.a] && s.joined[v][m.b] && s.D2(v, m.a) > 0 && s.D2(v, m.b) > 0 && (!o.only || o.only.has(s.id(v))) && !s.col3(m.a, v, m.b)); return v === undefined ? q : { ...q, v: s.id(v) }; });
  const offers = real ? [] : s.ways.filter(w => w.offer || (w.auto && !w.state)).map(w => ({ id: w.id, name: w.name, auto: !!w.auto }));
  return { ...e, notes, real, show, free, missing, offers, sides, right: sq, angles: real ? Q.map((_, i) => angle(i)) : null, kinds: kinds(s, Q, sq, real && o.calc ? { vv, angle } : null) };
};
const Lin2 = (x, y, z) => { let b = null; for (const [i, j] of [[0, 1], [0, 2], [1, 2]]) { const D = x[i] * y[j] - x[j] * y[i]; if (!b || Math.abs(D) > Math.abs(b.D)) b = { D, u: (z[i] * y[j] - z[j] * y[i]) / D, v: (x[i] * z[j] - x[j] * z[i]) / D }; } return [b.u, b.v]; };
const same = (x, y) => [1, -1].some(s => x.every((v, i) => Math.abs(v - s * y[i]) < 1e-7));
const share = t => { for (let q = 2; q <= 8; q++) { const p = Math.round(t * q); if (Math.abs(t - p / q) < 1e-6) return `${p}：${q - p}`; } return `${t.toFixed(2)}：${(1 - t).toFixed(2)}`; };

/** 底辺を下で水平に、ほかの頂点を上に置く。底辺の左右の端は、見取り図と同じ側にする */
const place = (s, Q, xy, sq, vv, angle, free) => {
  const n = Q.length, P = Q.map(i => xy.get(i)), D = Q.map(i => s.P[i]), side = i => vv(Q[i], Q[(i + 1) % n]), eq = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(a, b), low = i => (D[i].y + D[(i + 1) % n].y) / 2 + .05 * Math.abs(D[i].y - D[(i + 1) % n].y), idx = [...Q.keys()], lowest = L => L.reduce((a, b) => (low(b) < low(a) - 1e-9 ? b : a));
  let b; const L = idx.map(side), r = idx.findIndex(i => Math.abs(angle(i) - 90) < 1e-5);
  if (n === 3) { const iso = idx.filter(i => eq(L[(i + 1) % 3], L[(i + 2) % 3])); b = r >= 0 ? lowest([r, (r + 2) % 3]) : iso.length === 3 ? lowest(idx) : iso.length ? iso[0] : L.indexOf(Math.max(...L)); }
  else { const dir = i => ({ x: P[(i + 1) % n].x - P[i].x, y: P[(i + 1) % n].y - P[i].y }), par = (i, j) => { const u = dir(i), v = dir(j); return Math.abs(u.x * v.y - u.y * v.x) < 1e-6 * L[i] * L[j]; }, two = n === 4 ? [[0, 2], [1, 3]].filter(e => par(...e)) : []; b = two.length === 1 ? two[0].reduce((x, y) => (L[y] > L[x] * (1 + 1e-9) ? y : x)) : lowest(idx); }
  const A = P[b], B = P[(b + 1) % n], up = Fig.area(P) > 0 ? 1 : -1, dx = D[(b + 1) % n].x - D[b].x, right = Math.abs(dx) > .03 * Fig.size(s.f) ? Math.sign(dx) : Math.sign(Fig.area(D)) || 1, l = side(b), c = { x: (B.x - A.x) / l, y: (B.y - A.y) / l };
  // 図全体で同じ縮尺にする（「大きさの比を保つ」で実際の比になる）
  let big = 0; if (!free) for (const e of s.edges) big = Math.max(big, s.D2(...e) || 0); const k = Fig.size(s.f) / (Math.sqrt(big) || Math.max(...L)), out = new Map();
  for (const [i, p] of xy) { const x = (p.x - A.x) * c.x + (p.y - A.y) * c.y, y = ((p.y - A.y) * c.x - (p.x - A.x) * c.y) * up; out.set(i, { x: k * x * right, y: k * y }); } return out;
};

/** 形の名前。T がなければ、印やみなしから分かるものだけ */
const kinds = (s, Q, sq, T) => {
  const n = Q.length, all = s.has(...Q), eqF = (i, j) => { const a = [Q[i], Q[(i + 1) % n]], b = [Q[j], Q[(j + 1) % n]]; return T ? Math.abs(T.vv(...a) - T.vv(...b)) < 1e-6 * T.vv(...a) : all && s.zero(s.minus(s.sq(...a), s.sq(...b))); }, rt = i => sq[i] || (T && Math.abs(T.angle(i) - 90) < 1e-5), out = [];
  if (n === 3) { const E = [[0, 1], [1, 2], [2, 0]].filter(e => eqF(...e)).length, r = [0, 1, 2].some(rt); if (E >= 2) out.push('正三角形'); else if (r && E) out.push('直角二等辺三角形'); else if (r) out.push('直角三角形'); else if (E) out.push('二等辺三角形'); }
  if (n === 4 && all) { const par = (i, j) => s.rankOf([s.V(Q[i], Q[(i + 1) % n]), s.V(Q[j], Q[(j + 1) % n])]) === 1, a = par(0, 2), b = par(1, 3); if (a && b) out.push(rt(0) && eqF(0, 1) ? '正方形' : rt(0) ? '長方形' : eqF(0, 1) ? 'ひし形' : '平行四辺形'); else if (a || b) out.push(eqF(...(a ? [1, 3] : [0, 2])) ? '等脚台形' : '台形'); }
  return out;
};

/* ================= 候補 ================= */
/** 立体の中の三角形・四角形。形の判断は、印・みなしと計算した長さだけで行う（見かけの形は使わない） */
S.candidates = f => {
  const s = S.read(f); f = s.f; const I = [...s.P.keys()], nm = s.nm, link = I.map(a => I.map(b => a < b && s.link(a, b))), J = (a, b) => (a < b ? link[a][b] : link[b][a]), tri = [], quads = [], named = V => V.every(i => s.P[i].name), order = V => { const k = V.reduce((m, v, i) => (nm(v) < nm(V[m]) ? i : m), 0), r = V.map((_, i) => V[(k + i) % V.length]), q = [r[0], ...r.slice(1).reverse()]; return nm(q[1]) < nm(r[1]) ? q : r; };
  const axis = s.cols ? s.cols.dirs : [], onAxis = (a, b) => axis.some(v => s.rankOf([v, s.V(a, b)]) === 1);
  const faceOf = V => s.faces.find(q => q.every(i => s.has(i)) && s.has(...V) && q.every((v, i) => onAxis(v, q[(i + 1) % 4]) || !axis.length) && V.every(i => s.rankOf([s.V(q[0], q[1]), s.V(q[0], q[3]), s.V(q[0], i)]) === 2));
  const mk = V => { V = V.length === 3 ? [...V].sort((a, b) => (nm(a) < nm(b) ? -1 : 1)) : order(V); const verts = V.map(s.id), P = V.map(i => s.P[i]), n = V.length, sq = V.map((_, i) => s.square(verts[i], verts[(i + 1) % n], verts[(i + n - 1) % n])), E = V.map((v, i) => [v, V[(i + 1) % n]]), t = { Q: V, verts, P, name: Fig.nameOf(s.G, verts), area: Math.abs(Fig.area(P)), d2: E.map(e => s.D2(...e)), kinds: kinds(s, V, sq), why: [], score: named(V) ? 20 : -40 }; const r = sq.findIndex(Boolean), fc = faceOf(V), cutF = s.cols && !fc && s.has(...V) && E.every(e => !onAxis(...e)), wr = E.filter(e => s.lens.some(q => s.has(q.a, q.b, ...e) && same(s.V(...e), s.V(q.a, q.b)))).length; if (n === 3 && r >= 0) t.why.push(`∠${nm(V[r])}が直角`); if (fc && n === 3) t.why.push(`面${order(fc).map(nm).join('')}の上`); if (n === 4 && fc && fc.every(i => V.includes(i))) t.why.push('面'); if (cutF) { t.why.push('切り口'); t.score += 30; } else if (!fc) t.score += 14; if (wr) t.score += 2 * wr; if (r >= 0) t.score += 6; if (n === 3 && t.kinds.some(k => /二等辺|正三角/.test(k))) t.score += 4; t.score += 3 * Math.min(1, t.area / Fig.size(f) ** 2 * 4); return t; };
  const bent = (a, b, c) => !s.has(a, b, c) || s.rankOf([s.V(a, b), s.V(a, c)]) === 2;
  for (const a of I) for (const b of I) if (b > a && J(a, b)) for (const c of I) if (c > b && J(a, c) && J(b, c) && bent(a, b, c)) tri.push(mk([a, b, c]));
  const conv = q => q.every(i => s.has(i)) && (() => { const x = s.V(q[0], q[1]), y = s.V(q[0], q[3]), z = s.V(q[0], q[2]); if (s.rankOf([x, y]) < 2 || s.rankOf([x, y, z]) !== 2) return false; const [u, v] = Lin2(x, y, z); return u > 1e-6 && v > 1e-6 && u + v > 1 + 1e-6; })();
  if (I.length <= 24) for (const a of I) for (const b of I) if (b > a && J(a, b)) for (const c of I) if (c > a && c !== b && J(b, c)) for (const d of I) if (d > b && d !== c && J(c, d) && J(d, a) && conv([a, b, c, d])) quads.push(mk([a, b, c, d]));
  const by = (a, b) => b.score - a.score || (a.name < b.name ? -1 : 1); tri.sort(by); quads.sort(by);
  // 相似・合同：実際の長さが決まった三角形どうしだけ
  const pairs = [], T = tri.filter(t => t.d2.every(v => v > 0) && named(t.Q)).slice(0, 40); T.forEach((a, i) => T.slice(i + 1).forEach(b => { let m = null; for (const p of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) { const w = p.map(j => b.Q[j]), e = w.map((v, j) => s.D2(v, w[(j + 1) % 3]) / a.d2[j]); if (Math.max(...e) / Math.min(...e) > 1 + 1e-6) continue; const same = w.filter((v, j) => v === a.Q[j]).length; if (!m || same > m.same) m = { w, r: e[0], same }; } if (!m) return; const con = Math.abs(m.r - 1) < 1e-6; pairs.push({ a: a.verts, b: m.w.map(s.id), sure: true, congruent: con, ratio: Math.sqrt(m.r), why: [con ? '3辺の長さがそれぞれ等しい' : '3辺の長さの比が等しい'], name: `${a.name}と${b.name}`, score: a.score + b.score + (con ? 0 : 25) }); })); pairs.sort((a, b) => b.score - a.score);
  return { G: s.G, tris: tri, quads, pairs: pairs.slice(0, 60), solid: true };
};

/* ================= 画面から使う小さな道具 ================= */
/** 長さの計算結果 {v, text}。決まらなければ null */
S.length = (f, a, b) => { const v = S.read(f).d2(a, b); if (!v) return null; const u = S.read(f).unit, t = S.surd(v, u); return { v: Math.sqrt(v), text: t || String(Math.round(Math.sqrt(v) * 100) / 100) + u, exact: !!t }; };
/** 角 a-v-b の計算結果（度）。決まらなければ null */
S.angle = (f, v, a, b) => { const s = S.read(f), x = s.d2(v, a), y = s.d2(v, b), z = s.d2(a, b); return x && y && z ? Math.acos(Math.max(-1, Math.min(1, (x + y - z) / (2 * Math.sqrt(x * y))))) * DEG : null; };
/** 点pから直線abへの垂線の足、角pの二等分線の足が、a→b のどこに来るか（0〜1）。決まらなければ null */
S.footAt = (f, p, a, b) => { const s = S.read(f), x = s.d2(p, a), y = s.d2(p, b), z = s.d2(a, b); return x && y && z ? (x + z - y) / (2 * z) : null; };
S.bisectAt = (f, p, a, b) => { const s = S.read(f), x = s.d2(p, a), y = s.d2(p, b); return x && y ? Math.sqrt(x) / (Math.sqrt(x) + Math.sqrt(y)) : null; };
/** いま使っている「みなし」と、書かれた値の食いちがい */
S.status = f => { const s = S.read(f), off = f.solid?.off || []; return { space: s.space, used: s.ways.filter(w => w.state === 'used').map(w => ({ id: w.id, text: w.text, auto: !!w.auto })), offers: s.ways.filter(w => w.offer).map(w => ({ id: w.id, name: w.name })), dropped: s.ways.filter(w => w.auto && off.includes(w.id)).map(w => ({ id: w.id, name: w.name })), conflicts: s.conflicts }; };
/** みなしを使う・やめる（f.solid を新しくする） */
S.assume = (f, id, yes) => { const o = f.solid || {}, w = S.read(f).ways.find(w => w.id === id), set = (L, add) => [...new Set([...(L || []).filter(x => x !== id), ...(add ? [id] : [])])]; f.solid = { as: 'auto', ...o, on: set(o.on, yes && !w?.auto), off: set(o.off, !yes && !!w?.auto) }; return null; };
})(globalThis);
