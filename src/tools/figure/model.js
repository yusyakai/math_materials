/* 図形ツールの中身：図の形式、作図の計算、線のつながり、注目図形の候補、取り出し。DOMは使わない。
   約束は docs/FIGURE_TOOL.md。座標は y が上向き。 */
(function (root) {
'use strict';
const Fig = root.Fig = {};
const DEG = 180 / Math.PI;
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y }), dot = (a, b) => a.x * b.x + a.y * b.y, cross = (a, b) => a.x * b.y - a.y * b.x;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
/** 直線abへの符号つき距離と、a→b を 0→1 とした位置 */
const onLine = (p, a, b) => { const d = sub(b, a), L = Math.hypot(d.x, d.y) || 1e-12, q = sub(p, a); return { d: cross(d, q) / L, t: dot(q, d) / (L * L) }; };
/** 角 a-v-b（0〜180度） */
const ang = (v, a, b) => { const p = sub(a, v), q = sub(b, v); return Math.abs(Math.atan2(cross(p, q), dot(p, q))) * DEG; };
Object.assign(Fig, { dist, onLine, ang });

/* ---------- 文字の式：√3 や 3√2/2 を、図中表記と数値へ ---------- */
/** 打ちやすい形（√3、1/2、(a+1)/2、x²）→ 図中表記（\sqrt{3}、\frac{1}{2}） */
Fig.tex = s => {
  s = String(s ?? ''); if (/\\(frac|sqrt|vec|bar)/.test(s)) return s;
  s = s.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/²/g, '^2').replace(/³/g, '^3').replace(/＋/g, '+').replace(/[−－]/g, '-').replace(/／/g, '/').replace(/（/g, '(').replace(/）/g, ')');
  let i = 0; const cj = c => /[\u3040-\u30FF\u3400-\u9FFF]/.test(c);
  const strip = t => (t[0] === '(' && t.endsWith(')') && !/[()]/.test(t.slice(1, -1)) ? t.slice(1, -1) : t);
  const group = () => { let d = 1, j = i + 1; while (j < s.length && d) { if (s[j] === '(') d++; if (s[j] === ')') d--; j++; } if (d) return null; const inner = s.slice(i + 1, j - 1); i = j; const keep = i; const r = conv(inner); i = keep; return r; };
  const atom = () => { const c = s[i]; if (c === '√') { i++; if (s[i] === '(') { const g = group(); if (g !== null) return `\\sqrt{${g}}`; } const m = s.slice(i).match(/^(\d+(\.\d+)?|[a-zA-Zα-ω])/); if (m) { i += m[0].length; return `\\sqrt{${m[0]}}`; } return '√'; }
    if (c === '(') { const g = group(); if (g !== null) return `(${g})`; }
    if (c === '^') { i++; const m = s.slice(i).match(/^(\{[^}]*\}|\d+|.)/); if (m) { i += m[0].length; return '^' + (m[0][0] === '{' ? m[0] : `{${m[0]}}`); } return '^'; }
    if (c === '_') { i++; const m = s.slice(i).match(/^(\{[^}]*\}|.)/); if (m) { i += m[0].length; return '_' + (m[0][0] === '{' ? m[0] : `{${m[0]}}`); } return '_'; }
    const m = s.slice(i).match(/^\d+(\.\d+)?/); if (m) { i += m[0].length; return m[0]; } i++; return c; };
  const stop = c => c === undefined || /[+\-=,:：、。\s/)<>≦≧°]/.test(c) || cj(c);
  const term = () => { let r = ''; while (!stop(s[i])) r += atom(); return r; };
  function conv(str) { const S = s, I = i; s = str; i = 0; let out = ''; while (i < s.length) { let t = term(); while (t && s[i] === '/') { const at = i; i++; const u = term(); if (!u) { i = at; break; } t = `\\frac{${strip(t)}}{${strip(u)}}`; } out += t; if (i < s.length) out += s[i++]; } s = S; i = I; return out; }
  return conv(s);
};
/** 数として読めるものだけ数値に（3+5、√3/2、60°、10cm）。文字を含めば NaN */
Fig.value = s => { let t = Fig.tex(s).replace(/\s|°|cm|mm|km|m$/g, ''), i = 0; if (!t) return NaN;
  const grp = () => { if (t[i] !== '{') throw NaN; i++; const v = sum(); if (t[i] !== '}') throw NaN; i++; return v; };
  const atom = () => { let v, m = t.slice(i).match(/^\d+(\.\d+)?/); if (m) { i += m[0].length; v = +m[0]; } else if (t.startsWith('\\sqrt', i)) { i += 5; v = Math.sqrt(grp()); } else if (t.startsWith('\\frac', i)) { i += 5; const a = grp(); v = a / grp(); } else if (t[i] === 'π') { i++; v = Math.PI; } else if (t[i] === '(') { i++; v = sum(); if (t[i] !== ')') throw NaN; i++; } else throw NaN; if (t[i] === '^') { i++; v = v ** grp(); } return v; };
  const prod = () => { let v = atom(); while (i < t.length && !/[+\-})]/.test(t[i])) v *= atom(); return v; };
  const sum = () => { let g = 1; if (t[i] === '-') { g = -1; i++; } let v = g * prod(); while (t[i] === '+' || t[i] === '-') { const q = t[i++] === '+' ? 1 : -1; v += q * prod(); } return v; };
  let n = 0; const v = (() => { try { return sum(); } catch (e) { return NaN; } })(); n = i; return n === t.length ? v : NaN; };

/* ---------- 図の読み書き ---------- */
const LK = { len: 'ab', angle: 'vab', right: 'vab', tick: 'ab', para: 'ab', eqang: 'vab', text: '' }, STY = ['solid', 'dash', 'aux'];
/** of の点の数（linecircle・oncirc は最後が円の id） */
const NEED = { mid: [2], foot: [3], inter: [4], onseg: [2], bisfoot: [3], incenter: [3], circum: [3], excenter: [3], centroid: [3], ortho: [3], linecircle: [3], touch: [3], para: [3], perp: [3], reflect: [2, 3], oncirc: [1] };
const CIRC = { linecircle: 2, oncirc: 0 };
Fig.empty = (title = '') => ({ v: 1, title, points: [], segs: [], circles: [], labels: [] });
Fig.clone = f => ({ ...f, points: f.points.map(p => ({ ...p, ...(p.def ? { def: { ...p.def, of: [...p.def.of] } } : {}) })), segs: f.segs.map(s => ({ ...s })), circles: f.circles.map(c => ({ ...c, ...(c.def ? { def: { ...c.def, of: [...c.def.of] } } : {}) })), labels: f.labels.map(l => ({ ...l })), ...(f.bg ? { bg: { ...f.bg } } : {}) });
/** 外から来た図を検査して正しい形にそろえる。直した所は warn に理由を入れる。図でなければ例外 */
Fig.normalize = (raw, warn = []) => {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.points)) throw new Error('図のデータではありません'); if (raw.v !== undefined && raw.v !== 1) throw new Error('この版では開けない図です');
  const f = Fig.empty(String(raw.title || '').slice(0, 80)), used = new Set(), map = new Map(), num = v => typeof v === 'number' && Number.isFinite(v), txt = t => String(t ?? '').slice(0, 60);
  const id = (o, pre) => { let i = typeof o.id === 'string' && /^[\w-]{1,40}$/.test(o.id) && !used.has(o.id) ? o.id : null; if (!i) { let n = 1; while (used.has(pre + n)) n++; i = pre + n; } used.add(i); return i; }, list = k => (Array.isArray(raw[k]) ? raw[k].filter(o => o && typeof o === 'object') : []), col = c => (typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c) ? { color: c } : {});
  for (const p of list('points')) { if (!num(p.x) || !num(p.y)) { warn.push(`点 ${p.name || p.id || ''} の座標が読めないので除きました`); continue; } const i = id(p, 'p'); if (p.id !== undefined && !map.has(p.id)) map.set(p.id, i); f.points.push({ id: i, name: txt(p.name).slice(0, 12), x: p.x, y: p.y, ...(p.def ? { def: p.def } : {}) }); }
  const has = i => map.has(i), g = i => map.get(i), cm = new Map();
  for (const s of list('segs')) { if (!has(s.a) || !has(s.b) || s.a === s.b) { warn.push('端の点がない線分を除きました'); continue; } f.segs.push({ id: id(s, 's'), a: g(s.a), b: g(s.b), style: STY.includes(s.style) ? s.style : 'solid', ...col(s.color), ...(s.ext ? { ext: true } : {}) }); }
  for (const c of list('circles')) { const d = c.def && ['incircle', 'circum'].includes(c.def.type) && Array.isArray(c.def.of) && c.def.of.length === 3 && c.def.of.every(has) ? { type: c.def.type, of: c.def.of.map(g) } : null; if (!has(c.o) || !(d || has(c.through) || (num(c.r) && c.r > 0))) { warn.push('中心や半径が読めない円を除きました'); continue; }
    const i = id(c, 'c'); if (c.id !== undefined) cm.set(c.id, i); f.circles.push({ id: i, o: g(c.o), ...(num(c.r) && c.r > 0 ? { r: c.r } : {}), ...(has(c.through) ? { through: g(c.through) } : {}), ...(Array.isArray(c.arc) && c.arc.length === 2 && c.arc.every(num) ? { arc: [...c.arc] } : {}), style: STY.includes(c.style) ? c.style : 'solid', ...col(c.color), ...(d ? { def: d } : {}) }); }
  for (const p of f.points) if (p.def) { const d = p.def, ci = CIRC[d.type]; const ok = NEED[d.type] && Array.isArray(d.of) && NEED[d.type].includes(d.of.length) && d.of.every((o, j) => (j === ci ? cm.has(o) : has(o))); if (ok) p.def = { type: d.type, of: d.of.map((o, j) => (j === ci ? cm.get(o) : g(o))), ...(num(d.k) ? { k: d.k } : {}) }; else { warn.push(`点 ${p.name} の作図の情報が読めないので、ふつうの点にしました`); delete p.def; } }
  for (const l of list('labels')) { const need = LK[l.kind]; if (need === undefined || [...need].some(k => !has(l[k])) || (l.kind === 'text' && !(num(l.x) && num(l.y)))) { warn.push('つけ先の点がない書き込みを除きました'); continue; } const o = { id: id(l, 'l'), kind: l.kind }; for (const k of need) o[k] = g(l[k]); if (new Set([...need].map(k => o[k])).size < need.length) { warn.push('点が重なった書き込みを除きました'); continue; }
    if (['len', 'angle', 'text'].includes(l.kind)) o.text = txt(l.text); else if (l.kind !== 'right') o.n = [1, 2, 3].includes(l.n) ? l.n : 1; if (l.kind === 'text') { o.x = l.x; o.y = l.y; } if (l.meas) o.meas = true; if (l.calc) o.calc = true; if (num(l.ox) && num(l.oy)) { o.ox = l.ox; o.oy = l.oy; } f.labels.push(o); }
  const so = raw.solid, ids = L => (Array.isArray(L) ? L.filter(x => typeof x === 'string' && /^[a-z0-9]{1,12}$/.test(x)).slice(0, 9) : []); if (so && typeof so === 'object') f.solid = { as: ['flat', 'solid'].includes(so.as) ? so.as : 'auto', on: ids(so.on), off: ids(so.off) }; // 平面／立体の選択と「直方体とみなす」など（solid.js）
  const b = raw.bg; if (b && typeof b.src === 'string' && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(b.src) && [b.x, b.y, b.w, b.h].every(num)) f.bg = { src: b.src, x: b.x, y: b.y, w: b.w, h: b.h, op: num(b.op) ? Math.min(1, Math.max(0, b.op)) : .4 }; else if (b) warn.push('下絵の画像を除きました');
  Fig.recompute(f); return f;
};
Fig.check = raw => { const w = []; try { Fig.normalize(raw, w); } catch (e) { w.push(e.message); } return w; };
Fig.toJSON = f => JSON.stringify({ ...f, points: f.points.map(({ bad, ...p }) => p) });
Fig.fromJSON = (s, warn) => { let o; try { o = JSON.parse(s); } catch (e) { throw new Error('図のファイルとして読めません'); } return Fig.normalize(o, warn); };
Fig.newId = (f, pre) => { const u = new Set([...f.points, ...f.segs, ...f.circles, ...f.labels].map(o => o.id)); let n = 1; while (u.has(pre + n)) n++; return pre + n; };
Fig.pt = (f, id) => f.points.find(p => p.id === id);
Fig.nextName = (f, pref = '') => { const u = new Set(f.points.map(p => p.name)); for (const c of pref + 'ABCDEFGHIJKLMNPQRSTUVWXYZ') if (!u.has(c)) return c; let n = 1; while (u.has('P_{' + n + '}')) n++; return 'P_{' + n + '}'; };
Fig.size = f => { const P = f.points; if (P.length < 2) return 100; let a = 1e18, b = -1e18, c = 1e18, d = -1e18; for (const p of P) { a = Math.min(a, p.x); b = Math.max(b, p.x); c = Math.min(c, p.y); d = Math.max(d, p.y); } return Math.max(b - a, d - c, 1e-6); };
const tolOf = f => Fig.size(f) * .006;

/* ---------- 作図の計算 ---------- */
const NG = { same: '2つの点が重なっています', col: '3つの点が一直線に並んでいます', par: '2本の線が平行で交わりません', miss: '直線と円が交わりません', loop: '作図のもとになる点がありません' };
const interLL = (a, b, c, d) => { const u = sub(b, a), v = sub(d, c), k = cross(u, v), L = Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y); if (L < 1e-18) return NG.same; if (Math.abs(k) < 1e-7 * L) return NG.par; return lerp(a, b, cross(sub(c, a), v) / k); };
const footOf = (p, a, b) => (dist(a, b) < 1e-9 ? NG.same : lerp(a, b, onLine(p, a, b).t));
const thin = (a, b, c) => { const L = Math.max(dist(a, b), dist(b, c), dist(c, a)); return L < 1e-9 || Math.abs(cross(sub(b, a), sub(c, a))) < 1e-5 * L * L; };
const weigh = (P, w) => { const s = w[0] + w[1] + w[2]; return { x: (P[0].x * w[0] + P[1].x * w[1] + P[2].x * w[2]) / s, y: (P[0].y * w[0] + P[1].y * w[1] + P[2].y * w[2]) / s }; };
/** 計算本体。P:点の配列、C:円（linecircle, oncirc）。点か、できない理由（文字列）を返す */
Fig.calc = (type, P, k, C) => {
  const [a, b, c, d] = P, tri = () => (thin(a, b, c) ? NG.col : null), side = () => [dist(b, c), dist(c, a), dist(a, b)];
  switch (type) {
    case 'mid': return dist(a, b) < 1e-9 ? NG.same : lerp(a, b, .5);
    case 'onseg': return dist(a, b) < 1e-9 ? NG.same : lerp(a, b, k ?? .5);
    case 'foot': return footOf(a, b, c);
    case 'inter': return interLL(a, b, c, d);
    case 'bisfoot': { if (tri()) return tri(); const p = dist(a, b), q = dist(a, c); return lerp(b, c, p / (p + q)); }
    case 'incenter': return tri() || weigh(P, side());
    case 'excenter': { const [x, y, z] = side(); if (tri()) return tri(); return weigh(P, [-x, y, z]); }
    case 'centroid': return tri() || weigh(P, [1, 1, 1]);
    case 'circum': { if (tri()) return tri(); const u = sub(b, a), v = sub(c, a), D = 2 * cross(u, v), p = dot(u, u), q = dot(v, v); return { x: a.x + (v.y * p - u.y * q) / D, y: a.y + (u.x * q - v.x * p) / D }; }
    case 'ortho': { if (tri()) return tri(); const o = Fig.calc('circum', P); return { x: a.x + b.x + c.x - 2 * o.x, y: a.y + b.y + c.y - 2 * o.y }; }
    case 'touch': { if (tri()) return tri(); const i = Fig.calc('incenter', P), e = [[b, c], [c, a], [a, b]][k || 0]; return footOf(i, e[0], e[1]); }
    case 'para': return dist(b, c) < 1e-9 ? NG.same : { x: a.x + (k ?? 1) * (c.x - b.x), y: a.y + (k ?? 1) * (c.y - b.y) };
    case 'perp': return dist(b, c) < 1e-9 ? NG.same : { x: a.x - (k ?? 1) * (c.y - b.y), y: a.y + (k ?? 1) * (c.x - b.x) };
    case 'reflect': { if (P.length === 2) return { x: 2 * b.x - a.x, y: 2 * b.y - a.y }; const h = footOf(a, b, c); return typeof h === 'string' ? h : { x: 2 * h.x - a.x, y: 2 * h.y - a.y }; }
    case 'oncirc': return { x: C.x + C.r * Math.cos(k || 0), y: C.y + C.r * Math.sin(k || 0) };
    case 'linecircle': { const h = footOf(C, a, b); if (typeof h === 'string') return h; const e = dist(h, C), s = C.r * C.r - e * e; if (s < -1e-9 * C.r * C.r) return NG.miss; const q = Math.sqrt(Math.max(0, s)) / dist(a, b) * (k ? 1 : -1); return { x: h.x + q * (b.x - a.x), y: h.y + q * (b.y - a.y) }; }
  } return '知らない作図です';
};
/** def のある点を計算し直す。できない点には bad（理由）をつけ、描かない。{id:理由} を返す */
Fig.recompute = f => {
  const M = new Map(f.points.map(p => [p.id, p])), CM = new Map(f.circles.map(c => [c.id, c])), st = new Map(), bad = {};
  const go = id => { const p = M.get(id); if (!p) return NG.loop; if (!p.def) { delete p.bad; return null; } if (st.has(id)) return st.get(id); st.set(id, NG.loop); const ci = CIRC[p.def.type], P = []; let C, why = null;
    p.def.of.forEach((o, j) => { if (j === ci) { const c = CM.get(o); const w = !c ? NG.loop : circ(c); if (typeof w === 'string') why = why || w; else C = w; } else { const w = go(o); if (w) why = why || w; P.push(M.get(o)); } });
    if (!why) { const r = Fig.calc(p.def.type, P, p.def.k, C); if (typeof r === 'string') why = r; else if (!Number.isFinite(r.x + r.y)) why = NG.par; else { p.x = r.x; p.y = r.y; } }
    if (why) { p.bad = why; bad[id] = why; } else delete p.bad; st.set(id, why); return why; };
  const circ = c => { for (const i of [c.o, ...(c.def ? c.def.of : c.through ? [c.through] : [])]) { const w = go(i); if (w) return w; } return geom(M, c); };
  for (const p of f.points) go(p.id); return bad;
};
const geom = (M, c) => { const o = M.get(c.o); let r = c.r; if (c.def) { const [a, b, d] = c.def.of.map(i => M.get(i)); if (thin(a, b, d)) return NG.col; r = c.def.type === 'incircle' ? Math.abs(onLine(o, a, b).d) : dist(o, a); } else if (c.through) r = dist(o, M.get(c.through)); return r > 1e-9 ? { x: o.x, y: o.y, r } : NG.same; };
/** 円の中心と半径。描けないときは null */
Fig.circle = (f, c) => { const M = new Map(f.points.map(p => [p.id, p])); if ([c.o, c.through, ...(c.def ? c.def.of : [])].some(i => i && (!M.get(i) || M.get(i).bad))) return null; const g = geom(M, c); return typeof g === 'string' ? null : g; };

/** 作図で決まる点を加える。できなければ {reason}。同じ場所に点があればそれを使う */
Fig.addPoint = (f, type, of, o = {}) => {
  const P = [], M = new Map(f.points.map(p => [p.id, p])); let C; for (const [j, i] of of.entries()) if (j === CIRC[type]) { const c = f.circles.find(c => c.id === i); C = c && Fig.circle(f, c); if (!C) return { reason: NG.loop }; } else { const p = M.get(i); if (!p || p.bad) return { reason: NG.loop }; P.push(p); }
  const r = Fig.calc(type, P, o.k, C); if (typeof r === 'string') return { reason: r }; if (!Number.isFinite(r.x + r.y)) return { reason: NG.par };
  const near = !o.fresh && f.points.find(p => !p.bad && dist(p, r) < Fig.size(f) * 1e-4); if (near) { if (!near.name && o.name) near.name = o.name; return { id: near.id, reused: true }; }
  const id = o.id && !f.points.some(p => p.id === o.id) ? o.id : Fig.newId(f, 'p'); f.points.push({ id, name: o.name ?? '', x: r.x, y: r.y, def: { type, of: [...of], ...(o.k !== undefined ? { k: o.k } : {}) } }); return { id };
};
Fig.addFree = (f, x, y, name) => { const id = Fig.newId(f, 'p'); f.points.push({ id, name: name ?? Fig.nextName(f), x, y }); return id; };
/** 線分を加える。同じ線分があれば形だけ変える */
Fig.addSeg = (f, a, b, style = 'solid', o = {}) => { if (a === b) return null; const e = f.segs.find(s => (s.a === a && s.b === b) || (s.a === b && s.b === a)); if (e) { if (!o.keep) { e.style = style; delete e.color; if (o.color) e.color = o.color; } return e.id; } const id = Fig.newId(f, 's'); f.segs.push({ id, a, b, style, ...(o.color ? { color: o.color } : {}), ...(o.ext ? { ext: true } : {}) }); return id; };
const sameLab = (l, m) => l.kind === m.kind && (LK[l.kind] === 'ab' ? (l.a === m.a && l.b === m.b) || (l.a === m.b && l.b === m.a) : LK[l.kind] === 'vab' && l.v === m.v && ((l.a === m.a && l.b === m.b) || (l.a === m.b && l.b === m.a)));
/** 書き込みを加える（同じ場所・同じ種類は置きかえ） */
Fig.addLabel = (f, l) => { const e = f.labels.findIndex(m => sameLab(l, m)), id = e >= 0 ? f.labels[e].id : Fig.newId(f, 'l'); const o = { id, ...l }; if (e >= 0) f.labels[e] = o; else f.labels.push(o); return id; };
Fig.findLabel = (f, l) => f.labels.find(m => sameLab(l, m));
/** 消す。点を消すと、それを使う線・円・書き込みも消え、作図でつながった点はその場に残る */
Fig.remove = (f, id) => { if (f.segs.some(s => s.id === id)) { const ends = l => (LK[l.kind] === 'ab' ? [[l.a, l.b]] : LK[l.kind] === 'vab' ? [[l.v, l.a], [l.v, l.b]] : []), G = Fig.graph(f), was = f.labels.filter(l => ends(l).every(e => G.conn(...e))); f.segs = f.segs.filter(s => s.id !== id); const H = Fig.graph(f), gone = was.filter(l => !ends(l).every(e => H.conn(...e))); f.labels = f.labels.filter(l => !gone.includes(l)); return f; } // 線を消すと、その線に書かれた長さ・印・角も消える
  const kill = new Set([id]); f.circles.forEach(c => { if ([c.o, c.through, ...(c.def ? c.def.of : [])].includes(id)) kill.add(c.id); });
  f.points = f.points.filter(p => p.id !== id); f.segs = f.segs.filter(s => s.id !== id && s.a !== id && s.b !== id); f.circles = f.circles.filter(c => !kill.has(c.id)); f.labels = f.labels.filter(l => l.id !== id && ![l.a, l.b, l.v].includes(id)); f.points.forEach(p => { if (p.def && p.def.of.some(o => kill.has(o))) { delete p.def; delete p.bad; } }); return f; };
/** 点を動かす。作図の点は、線や円の上で動ける種類だけ動く */
Fig.movePoint = (f, id, x, y) => { const p = Fig.pt(f, id), d = p && p.def; if (!p) return NG.loop; if (!d) { p.x = x; p.y = y; } else { const P = d.of.map(i => Fig.pt(f, i)), q = { x, y };
  if (d.type === 'onseg') d.k = Math.min(1, Math.max(0, onLine(q, P[0], P[1]).t)); else if (d.type === 'oncirc') { const c = Fig.circle(f, f.circles.find(c => c.id === d.of[0])); if (c) d.k = Math.atan2(y - c.y, x - c.x); } else if (d.type === 'para') d.k = onLine({ x: x - P[0].x + P[1].x, y: y - P[0].y + P[1].y }, P[1], P[2]).t; else if (d.type === 'perp') { const u = sub(P[2], P[1]); d.k = cross(u, sub(q, P[0])) / dot(u, u); } else return 'この点は作図で決まる点です。もとになる点を動かしてください'; } Fig.recompute(f); return null; };

/* ---------- 線のつながり ---------- */
const key = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
/** 線分の上に乗る点を調べ、「となりどうし」の区間に分ける */
Fig.graph = f => {
  const pts = f.points.filter(p => !p.bad), M = new Map(pts.map(p => [p.id, p])), tol = tolOf(f), edges = new Map(), members = new Map();
  for (const s of f.segs) { const a = M.get(s.a), b = M.get(s.b); if (!a || !b) continue; const e = tol / (dist(a, b) || 1e-9), on = pts.map(p => ({ p, ...onLine(p, a, b) })).filter(q => q.p === a || q.p === b || (Math.abs(q.d) < tol && (s.ext || (q.t > -e && q.t < 1 + e)))).sort((u, v) => u.t - v.t).map(q => q.p.id); members.set(s.id, on); for (let i = 1; i < on.length; i++) { const k = key(on[i - 1], on[i]); if (!edges.has(k)) edges.set(k, []); edges.get(k).push(s); } }
  const memo = new Map();
  /** a と b の間が線でつながっていれば、通る区間の列。なければ null */
  const path = (a, b) => { const k = key(a, b); if (memo.has(k)) return memo.get(k); const A = M.get(a), B = M.get(b); let r = null; if (A && B && a !== b) { const L = dist(A, B), e = tol / (L || 1e-9), on = pts.map(p => ({ p, ...onLine(p, A, B) })).filter(q => q.p === A || q.p === B || (Math.abs(q.d) < tol && q.t > e && q.t < 1 - e)).sort((u, v) => u.t - v.t).map(q => q.p.id); r = []; for (let i = 1; i < on.length; i++) { const g = edges.get(key(on[i - 1], on[i])); if (!g) { r = null; break; } r.push({ a: on[i - 1], b: on[i], segs: g }); } } memo.set(k, r); return r; };
  /** 点vから出る半直線ごとに、乗っている点を近い順に */
  const rays = v => { const V = M.get(v), out = []; for (const p of pts) if (p.id !== v && path(v, p.id)) { const th = Math.atan2(p.y - V.y, p.x - V.x), r = out.find(q => Math.abs(Math.atan2(Math.sin(q.th - th), Math.cos(q.th - th))) < .02); if (r) r.on.push(p.id); else out.push({ th, on: [p.id] }); } out.forEach(r => r.on.sort((x, y) => dist(V, M.get(x)) - dist(V, M.get(y)))); return out.sort((p, q) => p.th - q.th); };
  return { f, pts, M, tol, edges, members, path, rays, conn: (a, b) => !!path(a, b) };
};
/** まだ点になっていない交点（線と線、線と円）。{x,y,type,of,k,id} */
Fig.crossings = (f, circles = false) => { const G = Fig.graph(f), out = [], S = f.segs.filter(s => G.M.get(s.a) && G.M.get(s.b)), add = (q, o) => { if (!G.pts.some(p => dist(p, q) < G.tol * 1.5) && !out.some(p => dist(p, q) < G.tol)) out.push({ x: q.x, y: q.y, ...o }); }, inS = (q, s) => { if (s.ext) return true; const t = onLine(q, G.M.get(s.a), G.M.get(s.b)).t; return t > 0 && t < 1; };
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const s = S[i], t = S[j], q = interLL(G.M.get(s.a), G.M.get(s.b), G.M.get(t.a), G.M.get(t.b)); if (typeof q !== 'string' && inS(q, s) && inS(q, t) && Math.abs(q.x) + Math.abs(q.y) < 1e5) add(q, { type: 'inter', of: [s.a, s.b, t.a, t.b], id: `x-${s.id}-${t.id}` }); }
  if (circles) for (const c of f.circles) { const g = Fig.circle(f, c); if (g) for (const s of S) for (const k of [0, 1]) { const q = Fig.calc('linecircle', [G.M.get(s.a), G.M.get(s.b)], k, g); if (typeof q !== 'string' && inS(q, s)) add(q, { type: 'linecircle', of: [s.a, s.b, c.id], k, id: `x-${s.id}-${c.id}-${k}` }); } } return out; };
/** 交点を名前なしの点として加えた写し（取り出しの候補さがし用）。name:true なら名前もつける */
Fig.withCross = (f, name = false) => { const g = Fig.clone(f); for (const c of Fig.crossings(f)) Fig.addPoint(g, c.type, c.of, { id: c.id, name: name ? Fig.nextName(g) : '' }); return g; };

/* ---------- 書き込みを読む ---------- */
/** 区間の列で 0〜end をすき間なくうめる、いちばん少ない組 */
const tile = (items, end, tol) => { let q = [{ at: 0, use: [] }]; for (let n = 0; n < 7 && q.length; n++) { const nx = []; for (const s of q) for (const i of items) if (Math.abs(i.lo - s.at) <= tol && i.hi > s.at + tol) { const u = { at: i.hi, use: [...s.use, i] }; if (Math.abs(i.hi - end) <= tol) return u.use; nx.push(u); } q = nx; } return null; };
/** 辺 u-v に書かれた長さと印。分けて書かれていれば「3+5」とつなぐ。一部だけなら part に入れる */
Fig.sideInfo = (G, u, v) => { const U = G.M.get(u), V = G.M.get(v), L = dist(U, V), e = G.tol * 1.6 / L, r = { text: null, tick: null, para: [], part: [] }, items = []; for (const l of G.f.labels) { if (LK[l.kind] !== 'ab') continue; const A = G.M.get(l.a), B = G.M.get(l.b); if (!A || !B) continue; const p = onLine(A, U, V), q = onLine(B, U, V); if (Math.abs(p.d) > G.tol * 1.6 || Math.abs(q.d) > G.tol * 1.6) continue; const lo = Math.min(p.t, q.t), hi = Math.max(p.t, q.t); if (l.kind === 'para') { if (hi > e && lo < 1 - e) r.para.push(l.n || 1); continue; } if (lo < -e || hi > 1 + e) continue; const full = lo < e && hi > 1 - e; if (l.kind === 'tick') { if (full) r.tick = l.n || 1; continue; } if (l.text) items.push({ lo, hi, l }); }
  const t = tile(items, 1, e); if (t) { r.text = t.map(i => i.l.text).join('+').replace(/\+-/g, '-'); r.meas = t.some(i => i.l.meas); r.from = t.map(i => i.l); } else r.part = items.map(i => i.l); return r; };
/** 角 a-v-b に書かれた大きさと印。30°と20°に分かれていれば「30°+20°」 */
Fig.angleInfo = (G, v, a, b) => { const V = G.M.get(v), A = G.M.get(a), B = G.M.get(b), t0 = Math.atan2(A.y - V.y, A.x - V.x), wrap = t => { while (t > 180) t -= 360; while (t <= -180) t += 360; return t; }, tot0 = wrap((Math.atan2(B.y - V.y, B.x - V.x) - t0) * DEG), sg = Math.sign(tot0) || 1, tot = Math.abs(tot0), tol = 1.6, r = { deg: tot, text: null, right: false, eq: [], part: [] }, items = [];
  const at = i => { const p = G.M.get(i); return p && p !== V ? sg * wrap((Math.atan2(p.y - V.y, p.x - V.x) - t0) * DEG) : NaN; };
  for (const l of G.f.labels) { if (l.v !== v) continue; let p = at(l.a), q = at(l.b); if (!Number.isFinite(p + q)) continue; if (p < -180 + tol) p += 360; if (q < -180 + tol) q += 360; const lo = Math.min(p, q), hi = Math.max(p, q), near = (x, y) => Math.abs(wrap(x - y)) <= tol;
    if (l.kind === 'right') { // 直角の印は2直線の垂直を表すので、線の反対側の角にも通じる
      const on = (x, y) => near(x, y) || near(x, y + 180); if ((on(p, 0) && on(q, tot)) || (on(q, 0) && on(p, tot))) { r.right = true; continue; } if (Math.abs(hi - lo - 90) < 15 && lo > -tol && hi < tot + tol) items.push({ lo, hi, l, t: '90°' }); continue; } // 図で90°に見えない直角（見取り図など）は、ほかの角と足さない
    if (hi - lo > 180 + tol || lo < -tol || hi > tot + tol) continue; const full = near(lo, 0) && near(hi, tot); if (l.kind === 'eqang') { if (full) r.eq.push(l.n || 1); continue; } if (l.text) items.push({ lo, hi, l, t: l.text }); }
  if (!r.right || items.some(i => i.lo < tol && i.hi > tot - tol)) { const t = tile(items, tot, tol); if (t) { r.text = t.map(i => i.t).join('+').replace(/\+-/g, '-'); r.meas = t.some(i => i.l.meas); r.from = t.map(i => i.l); } } if (!r.text) r.part = items.map(i => i.l).filter(l => l.text); return r; };

/* ---------- 注目図形の候補 ---------- */
Fig.area = P => { let s = 0; P.forEach((p, i) => { s += cross(p, P[(i + 1) % P.length]); }); return s / 2; };
const flat = (G, a, b, c) => { const A = G.M.get(a), B = G.M.get(b), C = G.M.get(c), L = Math.max(dist(A, B), dist(B, C), dist(C, A)); return Math.abs(cross(sub(B, A), sub(C, A))) / L < G.tol * 1.5; };
const cutX = (a, b, c, d) => { const s = (p, q, r) => Math.sign(cross(sub(q, p), sub(r, p))); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
Fig.nameOf = (G, vs) => (vs.length === 3 ? '△' : vs.length === 4 ? '四角形' : '多角形') + vs.map(i => G.M.get(i)?.name || '○').join('');
Fig.triangles = G => { const I = G.pts.map(p => p.id), n = I.length, nb = I.map(a => I.map(b => a !== b && G.conn(a, b))), out = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (nb[i][j]) for (let k = j + 1; k < n; k++) if (nb[i][k] && nb[j][k] && !flat(G, I[i], I[j], I[k])) out.push([I[i], I[j], I[k]]); return out; };
Fig.quads = (G, max = 24) => { let I = G.pts; if (I.length > max) I = I.filter(p => p.name); if (I.length > max) return []; I = I.map(p => p.id); const n = I.length, nb = I.map(a => I.map(b => a !== b && G.conn(a, b))), P = I.map(i => G.M.get(i)), out = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (nb[a][b]) for (let c = a + 1; c < n; c++) if (c !== b && nb[b][c]) for (let d = b + 1; d < n; d++) if (d !== c && nb[c][d] && nb[d][a]) { const q = [a, b, c, d].map(i => I[i]); if ([0, 1, 2, 3].some(i => flat(G, q[i], q[(i + 1) % 4], q[(i + 2) % 4]))) continue; if (cutX(P[a], P[b], P[c], P[d]) || cutX(P[b], P[c], P[d], P[a])) continue; out.push(q); } return out; };
const byName = (G, vs) => { const nm = i => G.M.get(i).name || '\uffff'; if (vs.length === 3) return [...vs].sort((a, b) => (nm(a) < nm(b) ? -1 : nm(a) > nm(b) ? 1 : 0)); let k = 0; vs.forEach((v, i) => { if (nm(v) < nm(vs[k])) k = i; }); const r = vs.map((_, i) => vs[(k + i) % vs.length]), s = [r[0], ...r.slice(1).reverse()]; return nm(s[1]) < nm(r[1]) ? s : r; };
const info = (G, vs) => { const n = vs.length, P = vs.map(i => G.M.get(i)); return { vs, P, side: vs.map((v, i) => ({ len: dist(P[i], P[(i + 1) % n]), ...Fig.sideInfo(G, v, vs[(i + 1) % n]) })), an: vs.map((v, i) => Fig.angleInfo(G, v, vs[(i + n - 1) % n], vs[(i + 1) % n])), area: Math.abs(Fig.area(P)) }; };
const TOL = Fig.TOL = { deg: 1, len: .008 };
/** 2つの三角形の対応と、角が等しい根拠。相似でなければ null */
Fig.similar = (G, A, B, tol = TOL.deg) => { const a = A.an ? A : info(G, A), b = B.an ? B : info(G, B); let best = null; const nm = i => G.M.get(i).name || '○';
  const why = (i, j) => { const v = a.vs[i], w = b.vs[j], x = a.an[i], y = b.an[j]; if (v === w) { const dir = (r, k) => { const p = G.M.get(r[(k + 1) % 3]), q = G.M.get(r[(k + 2) % 3]), V = G.M.get(r[k]); return [p, q].map(z => Math.atan2(z.y - V.y, z.x - V.x)); }, d = dir(a.vs, i), e = dir(b.vs, j), nr = (s, t) => Math.abs(Math.atan2(Math.sin(s - t), Math.cos(s - t))) < .02, both = o => (nr(d[0], e[0] + o) && nr(d[1], e[1] + o)) || (nr(d[0], e[1] + o) && nr(d[1], e[0] + o)); if (both(0)) return `∠${nm(v)}が共通`; if (both(Math.PI)) return `∠${nm(v)}は対頂角`; } if (x.right && y.right) return '直角どうし'; if (x.eq.some(n => y.eq.includes(n))) return '等しい角の印'; if (x.text && x.text === y.text) return `${x.text}どうし`; return null; };
  for (const p of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) { const err = Math.max(...p.map((j, i) => Math.abs(a.an[i].deg - b.an[j].deg))); if (err > tol) continue; const w = p.map((j, i) => why(i, j)), n = w.filter(Boolean).length; if (!best || n > best.n || (n === best.n && err < best.err - .02)) best = { n, err, map: p.map(j => b.vs[j]), why: [...new Set(w.filter(Boolean))] }; }
  if (best) { best.ratio = Math.sqrt(b.area / a.area); best.verts = a.vs; } return best; };
/** 候補を、注目したい順に。{tris, quads, pairs} */
Fig.candidates = f => { const G = Fig.graph(f), S = Fig.size(f), mk = vs => { vs = byName(G, vs); const t = info(G, vs); t.verts = vs; t.kinds = []; t.why = []; t.score = 0; t.marks = t.side.filter(s => s.text || s.tick).length + t.an.filter(a => a.text || a.right || a.eq.length).length; t.score += t.marks * 6 + (vs.every(i => G.M.get(i).name) ? 10 : -45) + 5 * Math.min(1, t.area / (S * S / 4)); t.name = Fig.nameOf(G, vs); return t; };
  const nm = i => G.M.get(i).name || '○', eqL = (s, t) => (s.text && s.text === t.text) || (s.tick && s.tick === t.tick), nearL = (s, t) => Math.abs(s.len - t.len) < TOL.len * Math.max(s.len, t.len);
  const tris = Fig.triangles(G).map(mk); for (const t of tris) { const put = (k, w, s) => { t.kinds.push(k); t.why.push(w); t.score += s; }, r = t.an.findIndex(a => a.right), g = t.an.findIndex(a => Math.abs(a.deg - 90) < .6), tx = t.an.findIndex(a => Fig.value(a.text || '') === 90); if (r >= 0 || tx >= 0) put('直角三角形', `∠${nm(t.verts[r >= 0 ? r : tx])}に直角の印`, 50); else if (g >= 0) put('直角三角形', `図では∠${nm(t.verts[g])}が90°`, 28);
    const E = [[0, 1], [1, 2], [2, 0]], w = E.filter(([i, j]) => eqL(t.side[i], t.side[j])), sd = i => nm(t.verts[i]) + nm(t.verts[(i + 1) % 3]); const eqA = E.filter(([i, j]) => t.an[i].eq.some(n => t.an[j].eq.includes(n)) || (t.an[i].text && t.an[i].text === t.an[j].text)); // 角iとjが等しい
    const ge = E.filter(([i, j]) => nearL(t.side[i], t.side[j])); if (w.length >= 2 || eqA.length >= 2) put('正三角形', '等しい印', 45); else if (ge.length === 3) put('正三角形', '図では3辺が等しい', 32); else if (w.length) put('二等辺三角形', `${sd(w[0][0])}と${sd(w[0][1])}が同じ長さ`, 40); else if (eqA.length) put('二等辺三角形', `∠${nm(t.verts[eqA[0][0]])}と∠${nm(t.verts[eqA[0][1]])}が等しい`, 40); else if (ge.length) put('二等辺三角形', `図では${sd(ge[0][0])}と${sd(ge[0][1])}が等しい`, 20); if (t.marks >= 2) t.why.push(`書き込み${t.marks}か所`); }
  tris.sort((a, b) => b.score - a.score); const pairs = [], T = tris.slice(0, 90); for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const s = Fig.similar(G, T[i], T[j]); if (!s) continue; const eq = Math.abs(s.ratio - 1) < TOL.len, sure = s.n >= 2; pairs.push({ a: s.verts, b: s.map, sure, congruent: eq, why: sure ? s.why : [...s.why, '図では角が等しい'], name: `${Fig.nameOf(G, s.verts)}と${Fig.nameOf(G, s.map)}`, score: s.n * 20 + (T[i].score + T[j].score) / 4 }); }
  { const k = v => [...v].sort().join(), adj = new Map(), put = (a, b) => { if (!adj.has(a)) adj.set(a, new Map()); adj.get(a).set(b, 1); }; for (const p of pairs) if (p.sure) { put(k(p.a), k(p.b)); put(k(p.b), k(p.a)); } // 同じ三角形と相似な2つは、たがいに相似
    for (const p of pairs) if (!p.sure) { const x = adj.get(k(p.a)), y = adj.get(k(p.b)), m = x && y && [...x.keys()].find(z => y.has(z)); if (m) { p.sure = true; p.score += 15; p.why = [...p.why.filter(w => !/^図では/.test(w)), `どちらも${Fig.nameOf(G, byName(G, m.split(',')))}と相似`]; } } }
  pairs.sort((a, b) => b.score - a.score); const seen = new Map(); for (const p of pairs) for (const v of [p.a, p.b]) { const k = [...v].sort().join(); if (!seen.has(k)) seen.set(k, p.sure ? 26 : 12); } for (const t of tris) { const b = seen.get([...t.verts].sort().join()); if (b) { t.score += b; t.why.push(b > 20 ? '相似な相手あり' : '図では相似な相手あり'); } } tris.sort((a, b) => b.score - a.score);
  const quads = Fig.quads(G).map(mk); for (const q of quads) { const d = i => sub(q.P[(i + 1) % 4], q.P[i]), pl = (i, j) => Math.abs(Math.asin(Math.max(-1, Math.min(1, cross(d(i), d(j)) / q.side[i].len / q.side[j].len)))) * DEG < TOL.deg, p1 = pl(0, 2), p2 = pl(1, 3), rt = Math.abs(q.an[0].deg - 90) < .6, es = nearL(q.side[0], q.side[1]), c4 = f.circles.some(c => { const g = Fig.circle(f, c); return g && q.P.every(p => Math.abs(dist(p, g) - g.r) < G.tol * 1.5); }); const turn = q.P.map((_, i) => Math.sign(cross(d(i), d((i + 1) % 4)))); q.convex = turn.every(s => s === turn[0]); if (!q.convex) q.score -= 40;
    const k = p1 && p2 ? (rt && es ? '正方形' : rt ? '長方形' : es ? 'ひし形' : '平行四辺形') : p1 || p2 ? '台形' : null; if (k) { q.kinds.push(k); q.why.push('図の向きと長さから'); q.score += 25; } if (c4) { q.kinds.push('円に内接'); q.why.push('4つの頂点が円の上'); q.score += 30; } } quads.sort((a, b) => b.score - a.score);
  return { G, tris, quads, pairs }; };
const inside = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i].y > p.y) !== (P[j].y > p.y) && p.x < (P[j].x - P[i].x) * (p.y - P[i].y) / (P[j].y - P[i].y) + P[i].x) c = !c; return c; };
const onEdge = (p, P, tol) => P.some((a, i) => { const b = P[(i + 1) % P.length], q = onLine(p, a, b); return (Math.abs(q.d) < tol && q.t > 0 && q.t < 1) || dist(p, a) < tol; });
/** 点(x,y)を中に含む三角形（なければ四角形）を、小さい順に */
Fig.shapesAt = (c, x, y) => { const g = l => l.filter(t => inside({ x, y }, t.P)).sort((a, b) => a.area - b.area); const t = g(c.tris); return t.length ? t : g(c.quads); };

/* ---------- 取り出し ---------- */
/** 頂点の列（三角形・四角形・多角形）を、書かれた長さ・角・印ごと独立した図にする。
    o.circles: 'auto'（内接円、四角形以上なら3頂点以上を通る円）| true（2頂点以上も）| false、o.inner: 中の点と線も入れる */
Fig.extract = (f, verts, o = {}) => {
  const G = Fig.graph(f), n = verts.length, P = verts.map(i => G.M.get(i)); if (n < 3 || P.some(p => !p) || new Set(verts).size < n) return { reason: '頂点を3つ以上選んでください' }; if (n === 3 && flat(G, ...verts)) return { reason: NG.col }; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1) && cutX(P[i], P[i + 1], P[j], P[(j + 1) % n])) return { reason: '辺どうしが交わっています。まわりの順に選んでください' };
  const g = Fig.empty(Fig.nameOf(G, verts)), notes = [], keep = new Map(), nm = i => G.M.get(i).name || '○', add = p => { if (!keep.has(p.id)) { keep.set(p.id, 1); g.points.push({ id: p.id, name: p.name, x: p.x, y: p.y }); } }; P.forEach(add); const ori = Fig.area(P) > 0 ? 1 : -1;
  if (o.inner) for (const p of G.pts) if (inside(p, P) || onEdge(p, P, G.tol)) add(p);
  const styl = path => { const S = path.map(e => e.segs[0]), st = S.every(s => s.style === 'dash') ? 'dash' : S.every(s => s.style === 'aux') ? 'aux' : 'solid', c = S[0].color; return [st, c && S.every(s => s.color === c) ? { color: c } : {}]; };
  verts.forEach((v, i) => { const w = verts[(i + 1) % n], path = G.path(v, w), [st, c] = path ? styl(path) : ['dash', {}]; Fig.addSeg(g, v, w, st, c); if (!path) notes.push(`${nm(v)}${nm(w)}は、もとの図に線がありません（破線にしました）`); });
  if (o.inner) { for (const s of f.segs) { const on = (G.members.get(s.id) || []); let run = []; const flush = () => { if (run.length > 1) { const A = run[0], B = run[run.length - 1]; if (!verts.some((v, i) => { const a = G.M.get(v), b = G.M.get(verts[(i + 1) % n]); return [A, B].every(q => { const z = onLine(G.M.get(q), a, b); return Math.abs(z.d) < G.tol && z.t > -.01 && z.t < 1.01; }); })) Fig.addSeg(g, A, B, s.style, { color: s.color, keep: true }); } run = []; }; on.forEach((q, i) => { if (!keep.has(q)) return flush(); if (run.length) { const m = lerp(G.M.get(on[i - 1]), G.M.get(q), .5); if (!inside(m, P) && !onEdge(m, P, G.tol)) flush(); } run.push(q); }); flush(); }
    const inn = (a, b) => { const m = lerp(G.M.get(a), G.M.get(b), .5); return inside(m, P) || onEdge(m, P, G.tol * 1.5); }, arm = (v, a, flip) => { if (keep.has(a)) return a; const V = G.M.get(v), A = G.M.get(a); let hit = null; for (const p of g.points) { if (p.id === v) continue; const e = ang(V, A, p); if (e < 1.6) return p.id; if (flip && e > 178.4) hit = p.id; } return hit; };
    for (const l of f.labels) { const { id, ...m } = l; if (l.kind === 'text') { if (inside(l, P)) g.labels.push({ ...m, id: Fig.newId(g, 'l') }); } else if (LK[l.kind] === 'ab') { if (keep.has(l.a) && keep.has(l.b) && inn(l.a, l.b)) Fig.addLabel(g, m); } else if (keep.has(l.v) && G.M.get(l.a) && G.M.get(l.b)) { const a = arm(l.v, l.a, l.kind === 'right'), b = arm(l.v, l.b, l.kind === 'right'); if (!a || !b) continue; const V = G.M.get(l.v), e = lerp(G.M.get(a), G.M.get(b), .5), t = 1e-3 * Fig.size(f) / (dist(V, e) || 1), q = lerp(V, e, t); if (ang(V, G.M.get(a), G.M.get(b)) < 178 && (inside(q, P) || onEdge(q, P, 1e-6))) Fig.addLabel(g, { ...m, a, b }); } } }
  else verts.forEach((v, i) => { const w = verts[(i + 1) % n], u = verts[(i + n - 1) % n], s = nm(w) < nm(v) ? Fig.sideInfo(G, w, v) : Fig.sideInfo(G, v, w), a = nm(w) < nm(u) ? Fig.angleInfo(G, v, w, u) : Fig.angleInfo(G, v, u, w), convex = Math.sign(cross(sub(G.M.get(v), G.M.get(u)), sub(G.M.get(w), G.M.get(v)))) === ori;
    if (s.text) Fig.addLabel(g, { kind: 'len', a: v, b: w, text: s.text, ...(s.meas ? { meas: true } : {}) }); if (s.tick) Fig.addLabel(g, { kind: 'tick', a: v, b: w, n: s.tick }); if (s.para.length) Fig.addLabel(g, { kind: 'para', a: v, b: w, n: s.para[0] }); s.part.forEach(l => notes.push(`${nm(l.a)}${nm(l.b)}＝${l.text}は辺${nm(v)}${nm(w)}の一部`));
    if (!convex) return; if (a.right) Fig.addLabel(g, { kind: 'right', v, a: u, b: w }); if (a.text) Fig.addLabel(g, { kind: 'angle', v, a: u, b: w, text: a.text, ...(a.meas ? { meas: true } : {}) }); a.eq.forEach(k => Fig.addLabel(g, { kind: 'eqang', v, a: u, b: w, n: k })); a.part.forEach(l => notes.push(`∠${nm(l.a)}${nm(v)}${nm(l.b)}＝${l.text}は∠${nm(v)}の一部`)); });
  const cs = o.circles ?? 'auto', other = []; for (const c of f.circles) { const q = Fig.circle(f, c); if (!q) continue; const e = G.tol * 1.6, on = P.filter(p => Math.abs(dist(p, q) - q.r) < e).length, tan = P.filter((p, i) => { const b = P[(i + 1) % n], z = onLine(q, p, b); return Math.abs(Math.abs(z.d) - q.r) < e && z.t > 0 && z.t < 1; }).length, au = (n > 3 && on >= 3) || tan >= n, two = on >= 2; if (!au && two && n > 2) other.push(c.id); if (!(cs === 'auto' ? au : cs ? au || two : false)) continue; add(G.M.get(c.o)); const { def, through, r, ...m } = c; g.circles.push({ ...m, ...(def && def.of.every(i => keep.has(i)) ? { def: { type: def.type, of: [...def.of] } } : keep.has(through) ? { through } : { r: q.r }) }); }
  return { fig: g, notes, verts: [...verts], moreCircles: other.length > 0, hasCircles: f.circles.some(c => { const q = Fig.circle(f, c); return q && P.filter(p => Math.abs(dist(p, q) - q.r) < G.tol * 1.6).length >= 2; }) || g.circles.length > 0 };
};
/** 裏返し（左右）→ 回転（度、左回り） */
Fig.transform = (f, { rot = 0, flip = false } = {}) => { const g = Fig.clone(f), P = g.points.length ? g.points : [{ x: 0, y: 0 }], cx = P.reduce((s, p) => s + p.x, 0) / P.length, cy = P.reduce((s, p) => s + p.y, 0) / P.length, c = Math.cos(rot / DEG), s = Math.sin(rot / DEG), mv = p => { const x = (flip ? -1 : 1) * (p.x - cx), y = p.y - cy; p.x = cx + c * x - s * y; p.y = cy + s * x + c * y; }; g.points.forEach(mv); g.labels.forEach(l => { if (l.kind === 'text') mv(l); if (l.ox !== undefined) { delete l.ox; delete l.oy; } }); g.circles.forEach(q => { if (q.arc) { let [a, b] = q.arc; if (flip) [a, b] = [Math.PI - b, Math.PI - a]; q.arc = [a + rot / DEG, b + rot / DEG]; } }); delete g.bg; return g; };
/** 辺 a-b が下で水平になる回転角 */
Fig.baseRot = (f, a, b, verts, flip = false) => { const g = Fig.transform(f, { flip }), A = Fig.pt(g, a), B = Fig.pt(g, b), O = verts.map(i => Fig.pt(g, i)), m = { x: O.reduce((s, p) => s + p.x, 0) / O.length, y: O.reduce((s, p) => s + p.y, 0) / O.length }; let r = -Math.atan2(B.y - A.y, B.x - A.x); const y = p => Math.sin(r) * p.x + Math.cos(r) * p.y; if (y(m) < y(A)) r += Math.PI; return ((r * DEG % 360) + 360) % 360; };
/** 2つの図形（頂点の列）の対応。角と辺の比で調べる。相似なら map（B側の頂点を A の順に） */
Fig.match = (fa, va, fb, vb, prefer) => { const n = va.length; if (vb.length !== n) return null; const an = (f, v) => v.map((x, i) => ang(Fig.pt(f, x), Fig.pt(f, v[(i + 1) % n]), Fig.pt(f, v[(i + n - 1) % n]))), sd = (f, v) => v.map((x, i) => dist(Fig.pt(f, x), Fig.pt(f, v[(i + 1) % n]))), A = an(fa, va), S = sd(fa, va); let best = null; for (const r of [vb, [...vb].reverse()]) for (let k = 0; k < n; k++) { const m = r.map((_, i) => r[(i + k) % n]), B = an(fb, m), T = sd(fb, m), err = Math.max(...A.map((x, i) => Math.abs(x - B[i]))), q = T.map((t, i) => t / S[i]), rat = Math.max(...q) / Math.min(...q); if (err > 1.5 || rat > 1.05) continue; const same = m.filter((x, i) => x === va[i]).length + (prefer && m.every((x, i) => x === prefer[i]) ? 10 : 0); if (!best || same > best.same || (same === best.same && err < best.err - .02)) best = { map: m, err, same, ratio: q[0] }; } return best; };
/** fb を fa と同じ向きにする {rot, flip} */
Fig.align = (fa, va, fb, mb) => { const c = (f, v) => { const P = v.map(i => Fig.pt(f, i)), m = { x: P.reduce((s, p) => s + p.x, 0) / P.length, y: P.reduce((s, p) => s + p.y, 0) / P.length }; return P.map(p => sub(p, m)); }, A = c(fa, va); let B = c(fb, mb); const flip = Fig.area(A) * Fig.area(B) < 0; if (flip) B = B.map(p => ({ x: -p.x, y: p.y })); let s = 0, d = 0; A.forEach((p, i) => { s += cross(B[i], p); d += dot(B[i], p); }); return { flip, rot: ((Math.atan2(s, d) * DEG) % 360 + 360) % 360 }; };
/** 書かれた長さと角から三角形の本当の形を計算する（見取り図や、ゆがんだ図のため）。{fig} か {reason} */
Fig.trueShape = (f, vs) => { if (vs.length !== 3) return { reason: '三角形だけでできます' }; const G = Fig.graph(f), s = [0, 1, 2].map(i => Fig.value(Fig.sideInfo(G, vs[(i + 1) % 3], vs[(i + 2) % 3]).text || '')), a = [0, 1, 2].map(i => { const q = Fig.angleInfo(G, vs[i], vs[(i + 1) % 3], vs[(i + 2) % 3]); return q.right ? 90 : Fig.value(q.text || ''); }), S0 = [...s], A0 = [...a], ok = v => Number.isFinite(v) && v > 0, R = v => v / DEG;
  for (let k = 0; k < 6; k++) { if (a.filter(ok).length === 2) { const i = a.findIndex(v => !ok(v)); a[i] = 180 - a.filter(ok).reduce((x, y) => x + y, 0); } if (a.every(ok) && !s.some(ok)) s[0] = Math.sin(R(a[0]));
    for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, l = (i + 2) % 3; if (!ok(s[i]) && ok(s[j]) && ok(s[l]) && ok(a[i])) s[i] = Math.sqrt(s[j] ** 2 + s[l] ** 2 - 2 * s[j] * s[l] * Math.cos(R(a[i]))); for (const [x, y] of [[j, l], [l, j]]) { if (!ok(s[x]) && ok(s[i]) && ok(a[i]) && ok(a[x])) s[x] = s[i] * Math.sin(R(a[x])) / Math.sin(R(a[i])); if (!ok(s[x]) && a[i] === 90 && ok(s[i]) && ok(s[y]) && s[i] > s[y]) s[x] = Math.sqrt(s[i] ** 2 - s[y] ** 2); } } }
  if (!s.every(ok)) return { reason: '形を決めるのに、書かれた長さや角が足りません' }; if ([0, 1, 2].some(i => s[i] >= s[(i + 1) % 3] + s[(i + 2) % 3] - 1e-9)) return { reason: '書かれた長さでは三角形になりません' }; const an = [0, 1, 2].map(i => Math.acos((s[(i + 1) % 3] ** 2 + s[(i + 2) % 3] ** 2 - s[i] ** 2) / (2 * s[(i + 1) % 3] * s[(i + 2) % 3])) * DEG); if (A0.some((v, i) => ok(v) && Math.abs(v - an[i]) > 1)) return { reason: '書かれた長さと角が、たがいに合いません' };
  const P = vs.map(i => Fig.pt(f, i)), ch = Math.max(...vs.map((v, i) => Math.abs(an[i] - ang(P[i], P[(i + 1) % 3], P[(i + 2) % 3])))), g = Fig.clone(f), ori = Fig.area(P) > 0 ? 1 : -1, k = dist(P[1], P[2]) / s[0], u = { x: (P[2].x - P[1].x) / dist(P[1], P[2]), y: (P[2].y - P[1].y) / dist(P[1], P[2]) }, c = s[2] * k * Math.cos(R(an[1])), h = s[2] * k * Math.sin(R(an[1])) * ori, q = Fig.pt(g, vs[0]); q.x = P[1].x + u.x * c - u.y * h; q.y = P[1].y + u.y * c + u.x * h; g.points = g.points.filter(p => vs.includes(p.id) || g.circles.some(z => z.o === p.id)); g.circles = g.circles.filter(z => z.def); g.segs = g.segs.filter(z => vs.includes(z.a) && vs.includes(z.b)); g.labels = g.labels.filter(l => l.kind !== 'text' && [l.a, l.b, l.v].every(i => !i || vs.includes(i))); g.circles.forEach(z => { const r = Fig.calc(z.def.type === 'incircle' ? 'incenter' : 'circum', z.def.of.map(i => Fig.pt(g, i))), o = Fig.pt(g, z.o); if (typeof r !== 'string') { o.x = r.x; o.y = r.y; } }); if (ch > 1.5) g.segs.forEach(z => { if (z.style === 'dash') z.style = 'solid'; }); return { fig: g, change: ch }; }; // 見取り図のかくれ線は、正面から見た形では実線にする

/* ---------- まとめて書き込む作図（f を直接変える。できなければ理由の文字列、できれば null） ---------- */
const Op = Fig.op = {}, freeN = (f, k) => { const u = new Set(f.labels.filter(l => l.kind === k).map(l => l.n)); return [1, 2, 3].find(n => !u.has(n)) || 1; };
const try1 = (f, ...a) => { const r = Fig.addPoint(f, ...a); if (r.reason) throw r.reason; return r.id; };
const op = fn => (f, ...a) => { const s = Fig.clone(f); try { fn(f, ...a); Fig.recompute(f); return null; } catch (e) { if (typeof e !== 'string') throw e; Object.assign(f, s); return e; } };
const line = (f, a, b, o) => Fig.addSeg(f, a, b, o?.style || 'aux', { color: o?.color, keep: true });
Op.mid = op((f, a, b, o = {}) => { const m = try1(f, 'mid', [a, b], { name: Fig.nextName(f, 'M') }); if (o.ticks !== false) { const n = freeN(f, 'tick'); Fig.addLabel(f, { kind: 'tick', a, b: m, n }); Fig.addLabel(f, { kind: 'tick', a: m, b, n }); } });
/** 点pから直線abへ垂線。足が線分の外なら延長線も描く。pが直線上ならそこに立てる */
Op.foot = op((f, p, a, b, o) => { const A = Fig.pt(f, a), B = Fig.pt(f, b), P = Fig.pt(f, p), q = onLine(P, A, B); if (Math.abs(q.d) < Fig.size(f) * 1e-3) { const e = try1(f, 'perp', [p, a, b], { k: .5 }); line(f, p, e, o); Fig.addLabel(f, { kind: 'right', v: p, a: q.t < .5 ? b : a, b: e }); return; } const h = try1(f, 'foot', [p, a, b], { name: Fig.nextName(f, 'H') }); line(f, p, h, o); if (q.t < -1e-6 || q.t > 1 + 1e-6) Fig.addSeg(f, q.t < 0 ? a : b, h, 'dash', { keep: true }); const H = Fig.pt(f, h), far = dist(H, A) > dist(H, B) ? a : b; Fig.addLabel(f, { kind: 'right', v: h, a: p, b: far }); });
Op.perpbis = op((f, a, b, o) => { const m = try1(f, 'mid', [a, b], { name: Fig.nextName(f, 'M') }), u = try1(f, 'perp', [m, a, b], { k: .45, fresh: true }), v = try1(f, 'perp', [m, a, b], { k: -.45, fresh: true }), n = freeN(f, 'tick'); line(f, u, v, o); Fig.addLabel(f, { kind: 'tick', a, b: m, n }); Fig.addLabel(f, { kind: 'tick', a: m, b, n }); Fig.addLabel(f, { kind: 'right', v: m, a: b, b: u }); });
Op.bisector = op((f, v, a, b, o) => { const d = try1(f, 'bisfoot', [v, a, b], { name: Fig.nextName(f, 'D') }), n = freeN(f, 'eqang'); line(f, v, d, o); Fig.addLabel(f, { kind: 'eqang', v, a, b: d, n }); Fig.addLabel(f, { kind: 'eqang', v, a: d, b, n }); });
Op.parallel = op((f, p, a, b, o) => { if (Math.abs(onLine(Fig.pt(f, p), Fig.pt(f, a), Fig.pt(f, b)).d) < Fig.size(f) * 1e-3) throw 'その点は線の上にあります。線の外の点を選んでください'; const u = try1(f, 'para', [p, a, b], { k: .6, fresh: true }), v = try1(f, 'para', [p, a, b], { k: -.6, fresh: true }), n = freeN(f, 'para'); line(f, v, u, o); Fig.addLabel(f, { kind: 'para', a, b, n }); Fig.addLabel(f, { kind: 'para', a: p, b: u, n }); });
const touch = (f, t, more, o) => { [0, 1, 2].forEach(k => { const id = try1(f, 'touch', t, { k, name: Fig.nextName(f, 'PQR') }); if (more === 'r') { const i = f.points.find(p => p.def?.type === 'incenter' && [...p.def.of].sort().join() === [...t].sort().join()); if (i) { line(f, i.id, id, o); Fig.addLabel(f, { kind: 'right', v: id, a: i.id, b: t[(k + 1) % 3] }); } } }); };
Op.incircle = op((f, a, b, c, o = {}) => { const i = try1(f, 'incenter', [a, b, c], { name: Fig.nextName(f, 'I') }); if (!f.circles.some(z => z.def?.type === 'incircle' && z.o === i)) f.circles.push({ id: Fig.newId(f, 'c'), o: i, style: o.style || 'aux', ...(o.color ? { color: o.color } : {}), def: { type: 'incircle', of: [a, b, c] } }); if (o.more) touch(f, [a, b, c], 'r', { style: 'dash' }); });
Op.circum = op((f, a, b, c, o = {}) => { const i = try1(f, 'circum', [a, b, c], { name: Fig.nextName(f, 'O') }); if (!f.circles.some(z => z.def?.type === 'circum' && z.o === i)) f.circles.push({ id: Fig.newId(f, 'c'), o: i, style: o.style || 'aux', ...(o.color ? { color: o.color } : {}), def: { type: 'circum', of: [a, b, c] } }); if (o.more) for (const v of [a, b, c]) line(f, i, v, { style: 'dash' }); });
Op.medians = op((f, a, b, c, o = {}) => { [[a, b, c], [b, c, a], [c, a, b]].forEach(([v, p, q]) => { const m = try1(f, 'mid', [p, q], { name: Fig.nextName(f, 'LMN') }); line(f, v, m, o); if (o.more) { const n = v === a ? 1 : v === b ? 2 : 3; Fig.addLabel(f, { kind: 'tick', a: p, b: m, n }); Fig.addLabel(f, { kind: 'tick', a: m, b: q, n }); } }); try1(f, 'centroid', [a, b, c], { name: Fig.nextName(f, 'G') }); });
Op.circle = op((f, o, p, q = {}) => { if (o === p || dist(Fig.pt(f, o), Fig.pt(f, p)) < 1e-9) throw NG.same; f.circles.push({ id: Fig.newId(f, 'c'), o, through: p, style: q.style || 'aux', ...(q.color ? { color: q.color } : {}) }); });

/** 図から測った値。数で書かれた長さがあれば、それを基準に目盛りを合わせる */
Fig.measureLen = (f, a, b) => { const D = (x, y) => dist(Fig.pt(f, x), Fig.pt(f, y)), r = f.labels.filter(l => l.kind === 'len' && !l.meas && Fig.value(l.text) > 0 && !(l.a === a && l.b === b) && !(l.a === b && l.b === a)).map(l => ({ k: Fig.value(l.text) / D(l.a, l.b), l })); return r.length ? { v: D(a, b) * r[0].k, base: r[0].l } : { v: D(a, b), base: null }; };
Fig.measureAng = (f, v, a, b) => ang(Fig.pt(f, v), Fig.pt(f, a), Fig.pt(f, b));
})(globalThis);
