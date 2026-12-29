/* 共通部品：計算・表示の道具、作図（SVG文字列）、画面の組み立て。
   DOMに触れるのは mount 以降だけなので、作図と表示文は Node でも検査できる。 */
(function (root) {
'use strict';
const MA = root.MA = { themes: {}, math: {} };
MA.define = t => { MA.themes[t.id] = t; return t; };

/* ---------- 色（意味で使い分ける） ---------- */
const C = MA.C = {
  main: '#1d4ed8', max: '#d9480f', min: '#0b7a75', sub: '#7c3aed', accent: '#be185d',
  gold: '#a16207', gray: '#64748b', light: '#cbd5e1', ink: '#0f172a', band: '#fde68a', paper: '#ffffff'
};

/* ---------- 数の表示 ---------- */
MA.round = (v, d = 10) => { const k = 10 ** d; const r = Math.round((v + Number.EPSILON * Math.sign(v)) * k) / k; return r === 0 ? 0 : r; };
/** 小数表示（末尾の0なし、-0なし） */
MA.num = (v, d = 2) => String(MA.round(v, d));
/** 有理数なら分数のTeX、だめなら小数。maxDen以下の分母を探す */
MA.frac = (v, maxDen = 60, d = 2) => {
  const s = v < 0 ? '-' : '', x = Math.abs(v);
  for (let q = 1; q <= maxDen; q++) { const p = Math.round(x * q); if (Math.abs(x * q - p) < 1e-9 * Math.max(1, x * q)) return p === 0 ? '0' : q === 1 ? s + p : `${s}\\frac{${p}}{${q}}`; }
  return MA.num(v, d);
};
/** k√n の形のTeX。v^2 が有理数のとき */
MA.sqrtTex = (sq, sign = 1) => { // sq: 正の整数の平方根を簡単にする
  if (sq === 0) return '0'; let k = 1, n = Math.round(sq);
  for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { k = i; n /= i * i; break; }
  return (sign < 0 ? '-' : '') + (n === 1 ? String(k) : (k === 1 ? '' : k) + `\\sqrt{${n}}`);
};
/** 係数の列（高次から）→ 多項式のTeX。fmt で係数の表示を変える */
MA.poly = (cs, v = 'x', fmt = MA.num) => {
  const n = cs.length - 1; let out = '';
  cs.forEach((c, i) => {
    const e = n - i, z = MA.round(c, 9); if (z === 0) return;
    const m = Math.abs(z), t = fmt(m), body = (e > 0 && t === '1') ? '' : t;
    out += (z < 0 ? '-' : out ? '+' : '') + body + (e === 0 ? '' : e === 1 ? v : `${v}^{${e}}`);
  });
  return out || '0';
};
/** +3 / -3 のような符号つき表示 */
MA.signed = (v, d = 2) => { const z = MA.round(v, d); return z < 0 ? `-${MA.num(-z, d)}` : `+${MA.num(z, d)}`; };
/** (x - p) の形 */
MA.shift = (v, p, d = 2) => { const z = MA.round(p, d); return z === 0 ? v : z > 0 ? `${v}-${MA.num(z, d)}` : `${v}+${MA.num(-z, d)}`; };
MA.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
MA.range = (a, b, s = 1) => { const r = []; const n = Math.round((b - a) / s); for (let i = 0; i <= n; i++) r.push(MA.round(a + i * s, 9)); return r; };

/* ---------- 文中の数式 $...$ → KaTeX ---------- */
const cache = new Map();
MA.tex = (t, display = false) => {
  const k = (display ? 'D' : 'I') + t; if (cache.has(k)) return cache.get(k);
  const h = root.katex.renderToString(t, { displayMode: display, throwOnError: true, strict: false });
  if (cache.size > 3000) cache.clear(); cache.set(k, h); return h;
};
MA.html = s => String(s).replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => MA.tex(t, true)).replace(/\$([^$]+?)\$/g, (_, t) => MA.tex(t));

/* ---------- 3次元の見取り図（平行投影） ---------- */
/** cam(横回転, 縦回転)([x,y,z]) → [u, v, 奥行き]。z軸が上。角はラジアン */
MA.cam = (az, el) => { const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
  return ([x, y, z]) => { const u = -sa * x + ca * y, w = ca * x + sa * y; return [u, z * ce - w * se, w * ce + z * se]; }; };

/* ---------- 図中の文字：_{} ^{} \frac{}{} \sqrt{} \vec{} が使える ---------- */
const FN = /^(sin|cos|tan|log|lim|max|min|exp|arg|cm|km|mm|rad|or|and)/;
function parse(s) {
  const out = []; let i = 0;
  const group = () => { if (s[i] === '{') { let d = 1, j = i + 1; while (j < s.length && d) { if (s[j] === '{') d++; if (s[j] === '}') d--; j++; } const r = s.slice(i + 1, j - 1); i = j; return parse(r); } return parse(s[i++] ?? ''); };
  const push = (k, t) => { const l = out[out.length - 1]; if (l && l.k === k) l.t += t; else out.push({ k, t }); };
  while (i < s.length) {
    const r = s.slice(i); let m;
    if ((m = r.match(/^\\(frac|sqrt|vec|bar)/))) { i += m[0].length; const a = group(); out.push(m[1] === 'frac' ? { k: 'frac', a, b: group() } : { k: m[1], a }); }
    else if (s[i] === '_' || s[i] === '^') { const k = s[i] === '_' ? 'sub' : 'sup'; i++; out.push({ k, a: group() }); }
    else if ((m = r.match(FN))) { push('up', m[0]); i += m[0].length; }
    else if (/[a-zαβγθφωπ]/.test(s[i])) push('it', s[i++]);
    else if (s[i] === '-') { push('up', '−'); i++; }
    else if (/[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF、。「」・]/.test(s[i])) push('jp', s[i++]);
    else push('up', s[i++]);
  }
  return out;
}
const cw = (k, ch) => k === 'jp' ? 1 : /[0-9a-z]/.test(ch) ? (/[iljtf]/.test(ch) ? .32 : /[mw]/.test(ch) ? .76 : .52) : /[A-Z]/.test(ch) ? .72 : /[ .,:;'()|\[\]]/.test(ch) ? .34 : .62;
function measure(ns, f) {
  let w = 0, up = .78 * f, dn = .24 * f;
  for (const n of ns) {
    if (n.t !== undefined) { n.w = [...n.t].reduce((a, c) => a + cw(n.k, c) * f, 0); }
    else if (n.k === 'sub' || n.k === 'sup') { const m = measure(n.a, f * .68); n.w = m.w; if (n.k === 'sub') dn = Math.max(dn, .25 * f + m.dn); else up = Math.max(up, .38 * f + m.up); }
    else if (n.k === 'frac') { const g = f * .86, a = measure(n.a, g), b = measure(n.b, g); n.wa = a.w; n.wb = b.w; n.w = Math.max(a.w, b.w) + .3 * f; n.ya = a.dn + .4 * f; n.yb = b.up - .2 * f; up = Math.max(up, n.ya + a.up); dn = Math.max(dn, n.yb + b.dn); }
    else if (n.k === 'sqrt') { const a = measure(n.a, f); n.w = a.w + .62 * f; n.h = a.up; up = Math.max(up, a.up + .14 * f); }
    else { const a = measure(n.a, f); n.w = a.w + (n.k === 'vec' ? .06 * f : 0); n.h = a.up; up = Math.max(up, a.up + .3 * f); }
    w += n.w;
  }
  return { w, up, dn };
}
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r1 = v => { if (!Number.isFinite(v)) throw new Error('作図の座標が数値でない: ' + v); return Math.round(v * 10) / 10; };
const plain = ns => ns.every(n => n.t !== undefined || ((n.k === 'sub' || n.k === 'sup') && plain(n.a)));
function inline(ns, f, dy = 0) { // tspan列。ブラウザの字送りに任せる
  let o = '', cur = 0;
  const walk = (ns, f, off) => ns.forEach(n => { if (n.t !== undefined) { const d = off - cur; cur = off; o += `<tspan class="${n.k}"${d ? ` dy="${r1(d)}"` : ''} font-size="${r1(f)}">${esc(n.t)}</tspan>`; } else walk(n.a, f * .68, off + (n.k === 'sub' ? .22 : -.38) * f); });
  walk(ns, f, dy); return o;
}
function placed(ns, x, y, f) { // 分数・根号・矢印を含むときは自前で配置
  let o = '';
  for (const n of ns) {
    const T = (t, k, w) => `<text x="${r1(x)}" y="${r1(y)}" font-size="${r1(f)}" textLength="${r1(Math.max(w, 1))}" lengthAdjust="spacingAndGlyphs" class="${k}" xml:space="preserve">${esc(t)}</text>`;
    if (n.t !== undefined) o += T(n.t, n.k, n.w);
    else if (n.k === 'sub') o += placed(n.a, x, y + .22 * f, f * .68);
    else if (n.k === 'sup') o += placed(n.a, x, y - .38 * f, f * .68);
    else if (n.k === 'frac') { const g = f * .86, yb = y - .3 * f; o += placed(n.a, x + (n.w - n.wa) / 2, y - n.ya, g) + placed(n.b, x + (n.w - n.wb) / 2, y + n.yb, g) + `<path class="rule" d="M${r1(x + .06 * f)} ${r1(yb)}h${r1(n.w - .12 * f)}" stroke-width="${r1(f * .07)}"/>`; }
    else if (n.k === 'sqrt') { const t = y - n.h - .06 * f; o += `<path class="rule" fill="none" d="M${r1(x + .04 * f)} ${r1(y - .3 * f)}l${r1(.12 * f)} ${r1(-.08 * f)}L${r1(x + .32 * f)} ${r1(y + .12 * f)}L${r1(x + .54 * f)} ${r1(t)}H${r1(x + n.w)}" stroke-width="${r1(f * .07)}"/>` + placed(n.a, x + .56 * f, y, f); }
    else { const t = y - n.h - .1 * f; o += placed(n.a, x, y, f) + (n.k === 'vec' ? `<path class="rule" fill="none" d="M${r1(x)} ${r1(t)}H${r1(x + n.w)}m${r1(-.2 * f)} ${r1(-.13 * f)}l${r1(.2 * f)} ${r1(.13 * f)}l${r1(-.2 * f)} ${r1(.13 * f)}" stroke-width="${r1(f * .06)}"/>` : `<path class="rule" d="M${r1(x)} ${r1(t)}h${r1(n.w)}" stroke-width="${r1(f * .06)}"/>`); }
    x += n.w;
  }
  return o;
}

/* ---------- 作図 ---------- */
let uid = 0;
class Plot {
  /** o: {x:[最小,最大], y:[最小,最大], equal:縦横同じ目盛, pad:[上,右,下,左]px, fs:文字px, mute:文字なし} */
  constructor(w, h, o) {
    this.w = w; this.h = h; this.fs = o.fs || 16; this.mute = !!o.mute; this.u = Math.max(.75, this.fs / 18);
    const pad = o.pad || [12, 14, 12, 14]; this.pad = pad;
    const pw = w - pad[1] - pad[3], ph = h - pad[0] - pad[2];
    let [x0, x1] = o.x, [y0, y1] = o.y;
    if (o.equal) { const sx = pw / (x1 - x0), sy = ph / (y1 - y0); if (sx > sy) { const c = (x0 + x1) / 2, l = pw / sy / 2; x0 = c - l; x1 = c + l; } else { const c = (y0 + y1) / 2, l = ph / sx / 2; y0 = c - l; y1 = c + l; } }
    Object.assign(this, { x0, x1, y0, y1, kx: pw / (x1 - x0), ky: ph / (y1 - y0) });
    this.id = 'c' + (++uid); this.b = []; this.top = []; this.labels = []; this.obst = []; this.boxes = []; this.labs = [];
  }
  X(x) { return this.pad[3] + (x - this.x0) * this.kx; }
  Y(y) { return this.h - this.pad[2] - (y - this.y0) * this.ky; }
  ux(px) { return this.x0 + (px - this.pad[3]) / this.kx; }
  uy(py) { return this.y0 + (this.h - this.pad[2] - py) / this.ky; }
  _st(o, d = {}) { const s = { color: C.main, w: 3, ...d, ...o }; return `stroke="${s.color}" stroke-width="${r1(s.w * this.u)}"${s.dash ? ` stroke-dasharray="${s.dash === true ? `${r1(7 * this.u)} ${r1(6 * this.u)}` : s.dash}"` : ''}${s.op !== undefined ? ` opacity="${s.op}"` : ''} stroke-linecap="round" stroke-linejoin="round"`; }
  _lim(v) { return MA.clamp(v, -1e5, 1e5); }
  _obs(px, py) { if (px >= 0 && px <= this.w && py >= 0 && py <= this.h) this.obst.push([px, py]); }
  _path(pts, attr, close, thick = true) {
    if (!pts.length) return this; let d = '', p0 = null;
    pts.forEach((p, i) => { const px = this._lim(this.X(p[0])), py = this._lim(this.Y(p[1])); d += (i ? 'L' : 'M') + r1(px) + ' ' + r1(py); if (thick) { if (p0) { const n = Math.min(60, Math.ceil(Math.hypot(px - p0[0], py - p0[1]) / 9)); for (let k = 1; k <= n; k++) this._obs(p0[0] + (px - p0[0]) * k / n, p0[1] + (py - p0[1]) * k / n); } else this._obs(px, py); p0 = [px, py]; } });
    this.b.push(`<path d="${d}${close ? 'Z' : ''}" ${attr}/>`); return this;
  }
  /** 目盛の間隔。最低 px 以上あける */
  _step(k, px) { const raw = px / k, e = 10 ** Math.floor(Math.log10(raw)); return [1, 2, 5, 10].map(m => m * e).find(v => v >= raw - 1e-12); }
  /** 方眼。step:数 または [横,縦] */
  grid(o = {}) {
    const s = Array.isArray(o.step) ? o.step : [o.step, o.step], sx = s[0] || this._step(this.kx, 36), sy = s[1] || this._step(this.ky, 36); let d = '';
    for (let i = Math.ceil(this.x0 / sx - 1e-9); i * sx <= this.x1 + 1e-9; i++) d += `M${r1(this.X(i * sx))} ${r1(this.pad[0])}V${r1(this.h - this.pad[2])}`;
    for (let i = Math.ceil(this.y0 / sy - 1e-9); i * sy <= this.y1 + 1e-9; i++) d += `M${r1(this.pad[3])} ${r1(this.Y(i * sy))}H${r1(this.w - this.pad[1])}`;
    this.b.push(`<path d="${d}" stroke="#e2e8f0" stroke-width="1" fill="none"/>`); return this;
  }
  /** 座標軸。x,y:軸名 xticks/yticks: true|false|[[値,'文字'],...]  origin:'O'を出すか */
  axes(o = {}) {
    const c = { x: 'x', y: 'y', xticks: true, yticks: true, origin: true, ...o }, f = this.fs, a = `stroke="${C.ink}" stroke-width="${r1(1.6 * this.u)}"`, ay = MA.clamp(this.Y(0), this.pad[0], this.h - this.pad[2]), ax = MA.clamp(this.X(0), this.pad[3], this.w - this.pad[1]);
    const L = this.pad[3], R = this.w - this.pad[1], T = this.pad[0], B = this.h - this.pad[2], q = 7 * this.u;
    this.b.push(`<path d="M${r1(L)} ${r1(ay)}H${r1(R)}M${r1(ax)} ${r1(B)}V${r1(T)}" ${a} fill="none"/><path d="M${r1(R + 4)} ${r1(ay)}l${r1(-q * 1.5)} ${r1(-q * .6)}v${r1(q * 1.2)}zM${r1(ax)} ${r1(T - 4)}l${r1(-q * .6)} ${r1(q * 1.5)}h${r1(q * 1.2)}z" fill="${C.ink}"/>`);
    for (let px = L; px < R; px += 9) this._obs(px, ay); for (let py = T; py < B; py += 9) this._obs(ax, py);
    const below = ay + f * 1.35 < this.h, left = ax > f * 1.6;
    const tf = f * .82, mk = (v, t, hor) => {
      const px = hor ? this.X(v) : ax, py = hor ? ay : this.Y(v); if (hor ? (px < L + 2 || px > R - f * 1.4) : (py < T + f * 1.3 || py > B - tf * .45)) return;
      this.b.push(`<path d="${hor ? `M${r1(px)} ${r1(py - 4 * this.u)}v${r1(8 * this.u)}` : `M${r1(px - 4 * this.u)} ${r1(py)}h${r1(8 * this.u)}`}" ${a}/>`);
      const ns = parse(String(t)), m = measure(ns, tf);
      this._emit(ns, tf, hor ? px - m.w / 2 : left ? px - m.w - 7 * this.u : px + 7 * this.u, hor ? (below ? py + 4 * this.u + m.up + 1 : py - 7 * this.u - m.dn) : py + .33 * tf, m, { color: '#334155' });
    };
    const auto = (k, a0, a1) => { const s = this._step(k, Math.max(44, f * 2.6)), r = []; for (let i = Math.ceil(a0 / s - 1e-9); i * s <= a1 + 1e-9; i++) if (i) r.push([i * s, MA.num(i * s, 6)]); return r; };
    const xt = c.xticks === true ? auto(this.kx, this.x0, this.x1) : c.xticks || [], yt = c.yticks === true ? auto(this.ky, this.y0, this.y1) : c.yticks || [];
    xt.forEach(([v, t]) => mk(v, t, true)); yt.forEach(([v, t]) => mk(v, t, false));
    const put = (t, x, y) => { const ns = parse(t), m = measure(ns, f); this._emit(ns, f, MA.clamp(x, 2, this.w - m.w - 2), MA.clamp(y, m.up, this.h - m.dn), m, {}); };
    if (c.x) put(c.x, R - f * .5, below ? ay + f * 1.15 : ay - f * .6);
    if (c.y) put(c.y, ax + f * .6, T + f * .7);
    if (c.origin && this.x0 < 0 && this.x1 > 0 && this.y0 < 0 && this.y1 > 0 && ax > L + f && ay < B - f * .6) put('O', ax - f * .95, ay + f * 1.05);
    return this;
  }
  /** y=f(x)。from,to で範囲。値が有限でない所・枠の外へ大きく飛ぶ所で切る */
  fn(f, o = {}) {
    const a = Math.max(this.x0, o.from ?? this.x0), b = Math.min(this.x1, o.to ?? this.x1); if (!(b > a)) return this;
    const n = o.n || Math.max(60, Math.ceil((b - a) * this.kx / 2.5)), H = this.y1 - this.y0; let run = [], prev;
    const flush = () => { if (run.length > 1) this._path(run, `fill="none" ${this._st(o)}`); run = []; };
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, y = f(x), far = !Number.isFinite(y) || y > this.y1 + 3 * H || y < this.y0 - 3 * H;
      if (far) { if (Number.isFinite(y) && run.length && !o.noext) run.push([x, y]); flush(); } else { if (run.length && Math.abs(y - prev) > 2.2 * H) flush(); run.push([x, y]); } prev = y; }
    flush(); return this;
  }
  /** 媒介変数表示 t→[x,y] */
  param(f, o = {}) { const n = o.n || 200, p = []; for (let i = 0; i <= n; i++) p.push(f(o.from + (o.to - o.from) * i / n)); return this._path(p, `fill="${o.fill || 'none'}"${o.fill ? ` fill-opacity="${o.fop ?? .16}"` : ''} ${this._st(o)}`); }
  seg(p, q, o = {}) { return this._path([p, q], `fill="none" ${this._st(o)}`); }
  /** 折れ線・多角形 fill, fop:塗りの濃さ, close, color:'none' で線なし */
  poly(ps, o = {}) { return this._path(ps, `fill="${o.fill || 'none'}"${o.fill ? ` fill-opacity="${o.fop ?? .16}"` : ''} ${o.color === 'none' ? 'stroke="none"' : this._st(o)}`, o.close !== false, o.color !== 'none'); }
  /** 2点を通る直線（枠いっぱい） */
  line(p, q, o = {}) { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx * this.kx, dy * this.ky) || 1, k = 2 * (this.w + this.h) / L; return this.seg([p[0] - dx * k, p[1] - dy * k], [q[0] + dx * k, q[1] + dy * k], o); }
  vline(x, o = {}) { return this.seg([x, this.y0], [x, this.y1], { w: 2, color: C.gray, ...o }); }
  hline(y, o = {}) { return this.seg([this.x0, y], [this.x1, y], { w: 2, color: C.gray, ...o }); }
  /** 矢印 p→q */
  arrow(p, q, o = {}) {
    const s = { color: C.main, w: 3.5, ...o }, ax = this.X(p[0]), ay = this.Y(p[1]), bx = this.X(q[0]), by = this.Y(q[1]), L = Math.hypot(bx - ax, by - ay); if (L < 1) return this;
    const k = Math.min(L * .6, (s.head || 5) * s.w * this.u * .8), ux = (bx - ax) / L, uy = (by - ay) / L, mx = bx - ux * k, my = by - uy * k;
    this._path([p, [this.ux(bx - ux * k * .7), this.uy(by - uy * k * .7)]], `fill="none" ${this._st({ ...s })}`);
    this.b.push(`<path d="M${r1(bx)} ${r1(by)}L${r1(mx - uy * k * .45)} ${r1(my + ux * k * .45)}L${r1(mx + uy * k * .45)} ${r1(my - ux * k * .45)}Z" fill="${s.color}"${s.op !== undefined ? ` opacity="${s.op}"` : ''}/>`); return this;
  }
  /** 円（縦横の目盛が違えば楕円に見える） */
  circle(c, r, o = {}) { return this.param(t => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], { from: 0, to: 2 * Math.PI, n: 120, ...o }); }
  arc(c, r, t0, t1, o = {}) { return this.param(t => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], { from: t0, to: t1, n: 80, ...o }); }
  /** 頂点vの角 p-v-q に印。r はpx。right:true で直角の印 */
  angle(v, p, q, o = {}) {
    const vx = this.X(v[0]), vy = this.Y(v[1]), a = Math.atan2(-(this.Y(p[1]) - vy), this.X(p[0]) - vx); let d = Math.atan2(-(this.Y(q[1]) - vy), this.X(q[0]) - vx) - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const r = (o.r || 26) * this.u, P = (t, k = r) => [vx + k * Math.cos(t), vy - k * Math.sin(t)]; let D;
    if (o.right) { const s = r * .6, A = P(a, s), B = P(a + d, s); D = `M${A.map(r1).join(' ')}L${r1(A[0] + B[0] - vx)} ${r1(A[1] + B[1] - vy)}L${B.map(r1).join(' ')}`; }
    else { D = ''; for (let i = 0; i <= 24; i++) D += (i ? 'L' : 'M') + P(a + d * i / 24).map(r1).join(' '); }
    this.b.push(`<path d="${D}" fill="none" ${this._st(o, { w: 2, color: C.accent })}/>`);
    if (o.label) { const lw = measure(parse(o.label), this.fs * (o.size || 1)).w, m = P(a + d / 2, Math.max(r + this.fs * .85, Math.min(this.fs * 4.5, (lw * .5 + this.fs * .3) / Math.max(.05, Math.sin(Math.min(Math.abs(d), Math.PI) / 2))))); this.text(this.ux(m[0]), this.uy(m[1]), o.label, { fixed: true, anchor: 'm', color: o.color || C.accent, size: o.size }); } return this;
  }
  /** a≦x≦b で f と g(省略時0) にはさまれた部分を塗る */
  area(f, g, a, b, o = {}) { if (!(b > a)) return this; const n = 160, p = []; g = g || (() => 0); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; p.push([x, f(x)]); } for (let i = n; i >= 0; i--) { const x = a + (b - a) * i / n; p.push([x, g(x)]); } return this._path(p, `fill="${o.fill || C.main}" fill-opacity="${o.fop ?? .2}" stroke="none"`, true, false); }
  /** 縦の帯（定義域など） */
  vband(a, b, o = {}) { const l = MA.clamp(this.X(a), 0, this.w), r = MA.clamp(this.X(b), 0, this.w); if (r > l) this.b.push(`<rect x="${r1(l)}" y="${r1(this.pad[0])}" width="${r1(r - l)}" height="${r1(this.h - this.pad[0] - this.pad[2])}" fill="${o.fill || C.band}" fill-opacity="${o.fop ?? .35}"/>`); return this; }
  rect(x, y, w, h, o = {}) { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o); }
  /** 点から両軸へ破線 */
  drop(x, y, o = {}) { if (o.x !== false) this.seg([x, y], [x, 0], { w: 1.8, dash: true, color: C.gray, ...o }); if (o.y !== false) this.seg([x, y], [0, y], { w: 1.8, dash: true, color: C.gray, ...o }); return this; }
  /** 点。open:白丸 label:文字（重なりを避けて自動で置く） dir:希望の向き 'ne','n',... */
  pt(x, y, o = {}) {
    const px = this.X(x), py = this.Y(y), r = (o.r || 6) * this.u, col = o.color || C.ink; r1(px); r1(py);
    if (px < -20 || px > this.w + 20 || py < -20 || py > this.h + 20) return this;
    this.top.push(`<circle cx="${r1(px)}" cy="${r1(py)}" r="${r1(r)}" fill="${o.open ? '#fff' : col}" stroke="${o.open ? col : '#fff'}" stroke-width="${r1((o.open ? 2.6 : 1.6) * this.u)}"/>`);
    this.boxes.push([px - r, py - r, px + r, py + r, .6]);
    if (o.label) this.labels.push({ px, py, gap: o.gap ?? r + 3, t: o.label, o: { color: col, ...o } }); return this;
  }
  /** 文字。既定は位置のまわりで重なりを避けて置く。fixed:true でその場に固定 anchor:'l','m','r' dx,dy:px */
  text(x, y, t, o = {}) { const px = this.X(x) + (o.dx || 0), py = this.Y(y) + (o.dy || 0); r1(px); r1(py); if (o.fixed) this.fixedLab = [...(this.fixedLab || []), { px, py, t, o }]; else this.labels.push({ px, py, gap: o.gap ?? 4, t, o }); return this; }
  /** 線分 pq の文字。いつも点 from と反対の側（図形の外側）に、線から同じ間をあけて置く。動かしても反対側へ飛ばない。at:線分上の位置(0〜1) gap:px */
  side(p, q, t, o = {}) {
    const k = o.at ?? .5, P = [this.X(p[0]), this.Y(p[1])], Q = [this.X(q[0]), this.Y(q[1])], F = o.from || [0, 0], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]) || 1, m = [P[0] + (Q[0] - P[0]) * k, P[1] + (Q[1] - P[1]) * k];
    let n = [(Q[1] - P[1]) / L, -(Q[0] - P[0]) / L]; if (n[0] * (this.X(F[0]) - m[0]) + n[1] * (this.Y(F[1]) - m[1]) > 0) n = [-n[0], -n[1]];
    const f = (o.size || 1) * this.fs, z = measure(parse(t), f), d = (o.gap ?? 5 * this.u) + Math.abs(n[0]) * z.w / 2 + Math.abs(n[1]) * f * .42;
    return this.text(this.ux(m[0] + n[0] * d), this.uy(m[1] + n[1] * d), t, { ...o, fixed: true, anchor: 'm' });
  }
  _emit(ns, f, x, base, m, o, l) {
    if (l) this.labs.push({ t: l.t, px: l.px, py: l.py, x, y: base - m.up, w: m.w, h: m.up + m.dn, fixed: !!o.fixed }); // 位置の検査用
    this.boxes.push([x, base - m.up, x + m.w, base + m.dn, 1]); if (this.mute) return;
    const g = `class="lab" fill="${o.color || C.ink}" stroke="${o.color || C.ink}"${o.bold ? ' font-weight="700"' : ''}`;
    const body = plain(ns) ? `<text x="${r1(x + m.w / 2)}" y="${r1(base)}" text-anchor="middle" font-size="${r1(f)}" xml:space="preserve">${inline(ns, f)}</text>` : placed(ns, x, base, f);
    this.top.push(`<g ${g}>${body}</g>`);
  }
  svg() {
    for (const l of this.fixedLab || []) { const f = (l.o.size || 1) * this.fs, ns = parse(l.t), m = measure(ns, f), an = l.o.anchor || 'm'; const x = MA.clamp(an === 'l' ? l.px : an === 'r' ? l.px - m.w : l.px - m.w / 2, 2, Math.max(2, this.w - m.w - 2)); this._emit(ns, f, x, MA.clamp(l.py + (m.up - m.dn) / 2, m.up + 1, this.h - m.dn - 1), m, l.o, l); }
    const D = { ne: [1, -1], n: [0, -1], nw: [-1, -1], e: [1, 0], w: [-1, 0], se: [1, 1], s: [0, 1], sw: [-1, 1] };
    for (const l of this.labels) {
      if (l.px < -8 || l.px > this.w + 8 || l.py < -8 || l.py > this.h + 8) continue;
      const f = (l.o.size || 1) * this.fs, ns = parse(l.t), m = measure(ns, f), H = m.up + m.dn; let best;
      const R = m.w + H + l.gap + f * 2.2, near = this.obst.filter(q => Math.abs(q[0] - l.px) < R && Math.abs(q[1] - l.py) < R);
      const want = [].concat(l.o.dir || []), pref = l.o.keep && want.length ? want : [...want, ...Object.keys(D).filter(k => !want.includes(k))];
      for (const far of [0, 1, 2.2]) if (!best || best.c > 12 + far * 10) pref.forEach((k, i) => { const [dx, dy] = D[k], g = l.gap * (dx && dy ? .72 : 1) + far * f * .8, x = l.px + dx * g + (dx > 0 ? 0 : dx < 0 ? -m.w : -m.w / 2), y = l.py + dy * g + (dy > 0 ? 0 : dy < 0 ? -H : -H / 2);
        const q = [MA.clamp(x, 2, Math.max(2, this.w - m.w - 2)), MA.clamp(y, 2, Math.max(2, this.h - H - 2))]; let c = i * 1.2 + (i ? 3 : 0) + far * 14 + 1.5 * Math.hypot(q[0] - x, q[1] - y);
        for (const b of this.boxes) { const ox = Math.min(q[0] + m.w, b[2]) - Math.max(q[0], b[0]), oy = Math.min(q[1] + H, b[3]) - Math.max(q[1], b[1]); if (ox > 0 && oy > 0) c += b[4] * (40 + ox * oy * .6); }
        if (best && c >= best.c) return;
        for (const [ox, oy] of near) if (ox > q[0] - 1 && ox < q[0] + m.w + 1 && oy > q[1] && oy < q[1] + H) c += 2.6;
        if (!best || c < best.c) best = { c, x: q[0], y: q[1] }; });
      this._emit(ns, f, best.x, best.y + m.up, m, l.o, l);
    }
    const p = this.pad;
    return `<svg viewBox="0 0 ${this.w} ${this.h}" width="${this.w}" height="${this.h}" role="img"><defs><clipPath id="${this.id}"><rect x="${p[3] - 6}" y="${p[0] - 6}" width="${this.w - p[1] - p[3] + 12}" height="${this.h - p[0] - p[2] + 12}"/></clipPath></defs><g clip-path="url(#${this.id})">${this.b.join('')}</g>${this.top.join('')}</svg>`;
  }
}
MA.Plot = Plot;

/* ---------- テーマの状態 ---------- */
MA.initState = t => Object.fromEntries((t.params || []).map(p => [p.key, p.init]));
/** 段階の説明文の列（設定で変わるときは関数）と、段階 i の進み具合（0：まだ、1：済み。途中はなめらかに。from,to で段階の中の区間を指定） */
MA.stepsOf = (p, s) => typeof p.steps === 'function' ? p.steps(s) : p.steps;
/** 選択 p を v に変えるときの差分。問い（pick）が別のものに変わったら、段階を最初に戻し、計算結果を閉じる（close）。見くらべる問い（keep）は残す */
MA.pick = (t, s, p, v) => { const sp = t.params.find(q => q.type === 'step'), hold = !p.pick || s[p.key] === v || !!(typeof p.keep === 'function' ? p.keep(v, s) : p.keep); return { close: !hold, set: { ...(!hold && sp ? { [sp.key]: 0 } : {}), ...(p.onset ? p.onset(v, s) : {}), [p.key]: v } }; };
MA.prog = (v, i, from = 0, to = 1) => { const x = MA.clamp((v - i + 1 - from) / (to - from), 0, 1); return x * x * (3 - 2 * x); };
MA.fix = (t, s) => { for (const p of t.params) if (p.type === 'step') { const v = +s[p.key]; s[p.key] = MA.round(MA.clamp(Number.isFinite(v) ? v : p.init, 0, MA.stepsOf(p, s).length - 1), 3); } else if (p.type === 'range' || !p.type) { let v = +s[p.key]; if (!Number.isFinite(v)) v = p.init; const st = p.step || .1; s[p.key] = MA.round(MA.clamp(p.min + Math.round((v - p.min) / st) * st, p.min, p.max), 8); } else if (p.type === 'choice') { if (!p.options.some(o => o[0] === s[p.key])) { const h = p.options.find(o => String(o[0]) === String(s[p.key])); s[p.key] = h ? h[0] : p.init; } } else s[p.key] = s[p.key] === true || s[p.key] === 'true' || s[p.key] === '1'; if (t.normalize) Object.assign(s, t.normalize(s)); return s; };
/** 図1枚を文字列で作る */
MA.render = (t, i, s, w, h, fs, mute) => { const d = t.plots[i], v = typeof d.view === 'function' ? d.view(s, w, h) : d.view, g = new Plot(w, h, { ...v, fs, mute }); d.draw(g, s); return g; };
/** 値の表。セルは文字列か、計算ボタン { calc:名前, label:'$\\dfrac{a}{\\sin A}$', value:'$10$' }。open に名前があるボタンは結果に変わる */
MA.table = (d, open) => `<div class="vtab">${d.title ? `<h3>${MA.html(d.title)}</h3>` : ''}<table>${d.head ? `<thead><tr>${d.head.map(x => `<th>${MA.html(x)}</th>`).join('')}</tr></thead>` : ''}<tbody>${d.rows.map(r => `<tr>${r.map(c => { if (c === null || typeof c !== 'object') return `<td>${MA.html(String(c ?? ''))}</td>`; const on = open === true || open.has(c.calc); return `<td class="cc"><button type="button" class="calc${on ? ' on' : ''}" data-calc="${c.calc}" aria-pressed="${on}">${MA.html(c.label)}${on ? `<span class="eq">${MA.html('$=$')}</span><b>${MA.html(c.value)}</b>` : `<span class="go">${c.ask || 'を計算'}</span>`}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table>${d.note ? `<p class="vnote">${MA.html(d.note)}</p>` : ''}</div>`;
MA.panel = (t, s, open = new Set()) => { let h = ''; if (t.table) { const d = t.table(s, k => open === true || open.has(k)); if (d) h += MA.table(d, open); } if (t.formula) h += `<div class="formula">${MA.html(t.formula(s))}</div>`; if (t.readout) h += `<dl class="readout">${t.readout(s).map(([k, v, c]) => `<div${c ? ` style="--c:${c}"` : ''}><dt>${MA.html(k)}</dt><dd>${MA.html(v)}</dd></div>`).join('')}</dl>`; if (t.cases) { const c = t.cases(s); h += (Array.isArray(c) ? [{ title: '場合分けの現在地', items: c }] : c.groups).map(g => `<div class="cases"><h3>${MA.html(g.title)}</h3><ol>${g.items.map(x => `<li class="${x.on ? 'on' : ''}"${x.on ? ' aria-current="true"' : ''}><b>${MA.html(x.when)}</b><span>${MA.html(x.then || '')}</span></li>`).join('')}</ol></div>`).join(''); } return h; };

/** 画面のいちばん上に出す問題文と、動かす値の説明。選んだ設定で問題が変わるときは関数にする */
const of = (v, s) => typeof v === 'function' ? v(s) : v;
MA.problem = (t, s) => `<p class="pb"><b class="tag">問題</b>${MA.html(of(t.problem, s))}</p><p class="vary"><b class="tag">動かす値</b>${MA.html(of(t.vary, s))}</p>`;

/* ---------- 画面 ---------- */
const SUBJ = MA.SUBJ = [['1', '数学Ⅰ'], ['A', '数学Ａ'], ['2', '数学Ⅱ'], ['B', '数学Ｂ'], ['3', '数学Ⅲ'], ['C', '数学Ｃ']];
MA.subjName = k => SUBJ.find(s => s[0] === k)[1];
MA.body = t => { // 要点・練習。Nodeの検査でも使う
  const st = (s, l) => s ? `<button class="set" type="button" data-set='${JSON.stringify(s)}'>${l}</button>` : '';
  return `<section class="ex"><h2>要点</h2><details class="ans"><summary>要点を開く</summary><div class="explain"><ul>${t.points.map(x => `<li>${MA.html(x)}</li>`).join('')}</ul></div></details></section>
<section class="pr"><h2>練習問題</h2><ol>${t.exercises.map(q => `<li><div class="q"><span class="lv">${q.level || '基本'}</span>${MA.html(q.q)}</div><div class="ha">${q.hint ? '<button type="button" class="tg th" data-t="h" aria-expanded="false">ヒント</button>' : ''}<button type="button" class="tg" data-t="a" aria-expanded="false">解答</button>${q.hint ? `<div class="hb h" hidden>${MA.html(q.hint)}</div>` : ''}<div class="hb a" hidden>${MA.html(q.a)} ${st(q.show, '図で確かめる')}</div></div></li>`).join('')}</ol></section>`; };

MA.mount = (el, t, nav) => {
  const doc = root.document, s = MA.fix(t, { ...MA.initState(t), ...Object.fromEntries(new URLSearchParams(nav.query())) }); for (const p of t.params) if (p.type === 'step') s[p.key] = Math.ceil(s[p.key] - 1e-6); // 段階は途中の値で開かない
  const store = k => { try { return root.localStorage.getItem(k); } catch (e) { return null; } }, save = (k, v) => { try { root.localStorage.setItem(k, v); } catch (e) { } };
  doc.title = `${t.title}｜${MA.subjName(t.subject)}`;
  const sp = t.params.find(p => p.type === 'step');
  const ctl = l => l.filter(p => p !== sp).map(p => {
    const ty = p.type || 'range';
    if (ty === 'range') { const pos = v => `calc(var(--th)/2 + (100% - var(--th))*${(v - p.min) / (p.max - p.min)})`; return `<div class="ctl range" data-k="${p.key}"><div class="crow"><label for="p-${p.key}">${MA.html(p.label)}</label><output></output><button type="button" data-d="-1" aria-label="${p.name || p.key}を1目盛り減らす">−</button><button type="button" data-d="1" aria-label="${p.name || p.key}を1目盛り増やす">＋</button><button type="button" class="play" aria-label="${p.name || p.key}を自動で動かす">▶</button></div><div class="sl"><input id="p-${p.key}" type="range" min="${p.min}" max="${p.max}" step="${p.step || .1}">${(p.marks || []).map(m => `<i style="left:${pos(Array.isArray(m) ? m[0] : m)}"><b>${Array.isArray(m) ? m[1] : m}</b></i>`).join('')}</div></div>`; }
    if (ty === 'choice') return `<div class="ctl choice" data-k="${p.key}"><span class="cl">${MA.html(p.label)}</span><div class="seg" role="group">${p.options.map((o, i) => `<button type="button" data-i="${i}">${MA.html(o[1])}</button>`).join('')}</div></div>`;
    return `<div class="ctl toggle" data-k="${p.key}"><label><input type="checkbox"><span>${MA.html(p.label)}</span></label></div>`;
  }).join('');
  el.innerHTML = `<header class="top"><a class="home" href="${nav.home}">一覧</a><div class="ttl"><span class="sb s${t.subject}">${MA.subjName(t.subject)}</span><h1>${t.title}</h1></div></header>
<main><div class="screen"><div class="problem"><div class="ptext"></div>${ctl(t.params.filter(p => p.pick))}</div><div class="stage"><div class="left">${sp ? `<div class="steps" data-s="${sp.key}"><div class="sbtn"><button type="button" class="sp">前へ</button><button type="button" class="sn">次へ</button><button type="button" class="sr">もう一度</button><span class="sc"></span></div><div class="scap" aria-live="polite"></div></div>` : ''}<div class="figs n${t.plots.length} ${t.layout || 'row'}"${t.cols ? ` style="--cols:${t.cols}"` : ''}>${t.plots.map((d, i) => `<figure>${d.title ? `<figcaption>${MA.html(d.title)}</figcaption>` : ''}<div class="fig" data-i="${i}" style="--ratio:${d.ratio || (t.plots.length > 1 ? .62 : .82)}"></div></figure>`).join('')}</div></div><aside><div class="controls">${ctl(t.params.filter(p => !p.pick))}</div><div class="panel" aria-live="off"></div></aside></div></div>${MA.body(t)}</main>`;
  const $ = q => el.querySelector(q), $$ = q => [...el.querySelectorAll(q)], P = Object.fromEntries(t.params.map(p => [p.key, p])), figs = $$('.fig'); const open = new Set(); let raf = 0, timer = 0, drag = null, plots = [], ptext = '', scap = '', anim = 0;
  const link = () => { const i = MA.initState(t), q = new URLSearchParams(); for (const k in s) { const v = P[k] && P[k].type === 'step' ? Math.ceil(s[k] - 1e-6) : s[k]; if (P[k] && v !== i[k]) q.set(k, v); } nav.replace(q.toString()); };
  const fsOf = (w, h) => { return MA.clamp(Math.max(w / 34, w > 420 ? Math.sqrt(w * h) / 30 : 0), 15, 24); };
  const draw = () => { raf = 0;
    const pt = MA.problem(t, s); if (pt !== ptext) $('.ptext').innerHTML = ptext = pt;
    let vis = 0; figs.forEach((f, i) => { const on = !t.plots[i].when || t.plots[i].when(s); f.parentElement.hidden = !on; vis += on; }); if (sp) { const on = !sp.when || sp.when(s), L = MA.stepsOf(sp, s), v = s[sp.key], n = Math.ceil(v - 1e-6), b = $('.steps'); b.hidden = !on; $('.sp').disabled = $('.sr').disabled = v <= 0; $('.sn').disabled = v >= L.length - 1; $('.sc').textContent = `${n + 1} / ${L.length}`; const h = L.map(x => MA.html(x)).join('|'); if (scap !== h) { scap = h; $('.scap').innerHTML = L.map(x => `<div>${MA.html(x)}</div>`).join(''); } [...$('.scap').children].forEach((d, i) => d.classList.toggle('on', i === n)); } const fg = $('.figs'); fg.classList.remove('n1', 'n2', 'n3'); fg.classList.add('n' + vis);
    figs.forEach((f, i) => { const w = Math.floor(f.clientWidth), h = Math.floor(f.clientHeight); if (w < 40 || h < 40) return; const g = plots[i] = MA.render(t, i, s, w, h, fsOf(w, h)); const hs = t.plots[i].handles ? t.plots[i].handles(s, g) : [];
      const keep = drag && drag.i === i; const html = g.svg(); if (keep) { f.querySelector('svg').outerHTML = html; } else f.innerHTML = html + hs.map((q, j) => `<div class="hd" data-j="${j}" title="${q.name || 'ドラッグできます'}"></div>`).join('');
      f.querySelectorAll('.hd').forEach((d, j) => { if (hs[j]) { d.style.left = g.X(hs[j].x) + 'px'; d.style.top = g.Y(hs[j].y) + 'px'; } }); });
    const pn = $('.panel'), fk = pn.contains(root.document.activeElement) && root.document.activeElement.dataset.calc; pn.innerHTML = MA.panel(t, s, open); if (fk) pn.querySelector(`[data-calc="${fk}"]`)?.focus({ preventScroll: true }); // かき直しても、押した計算ボタンの選択を保つ
    let shown = !!$('.panel').firstChild; $$('.ctl').forEach(c => { const p = P[c.dataset.k], v = s[p.key]; c.hidden = p.when ? !p.when(s) : false; if (!c.hidden && !p.pick) shown = true; if (c.classList.contains('range')) { const r = c.querySelector('input'); if (+r.value !== v) r.value = v; r.style.setProperty('--f', (v - p.min) / (p.max - p.min)); c.querySelector('output').innerHTML = MA.html('$=' + (p.show ? p.show(v, s) : MA.num(v, 4)) + '$'); } else if (c.classList.contains('choice')) c.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', p.options[i][0] === v)); else c.querySelector('input').checked = v; }); el.querySelector('aside').classList.toggle('none', !shown);
  };
  const req = () => { if (!raf) raf = root.requestAnimationFrame(draw); }, set = o => { Object.assign(s, o); MA.fix(t, s); req(); link(); };
  const halt = () => { if (anim) { root.cancelAnimationFrame(anim); anim = 0; } };
  /** 段階を a から b へなめらかに進める */
  const go = (a, b) => { halt(); const k = sp.key, ms = (typeof sp.ms === 'function' ? sp.ms(b, s) : sp.ms || 1400) * Math.abs(b - a); if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return set({ [k]: b }); let t0 = 0; const f = now => { t0 = t0 || now; const x = Math.min(1, (now - t0) / ms); anim = x < 1 ? root.requestAnimationFrame(f) : 0; set({ [k]: a + (b - a) * x }); }; set({ [k]: a }); anim = root.requestAnimationFrame(f); };
  const stop = () => { if (anim) { halt(); set({ [sp.key]: Math.ceil(s[sp.key] - 1e-6) }); } if (timer) { root.clearInterval(timer); timer = 0; $$('.play').forEach(b => { b.textContent = '▶'; }); } };
  if (sp) { const last = () => MA.stepsOf(sp, s).length - 1, up = () => Math.ceil(s[sp.key] - 1e-6); $('.sn').addEventListener('click', () => { const n = up(), mid = s[sp.key] < n; stop(); if (!mid && n < last()) { if (sp.enter) set(sp.enter(n + 1, s) || {}); go(n, n + 1); } }); $('.sp').addEventListener('click', () => { stop(); set({ [sp.key]: up() - 1 }); }); $('.sr').addEventListener('click', () => { const n = up(); stop(); if (n > 0) go(n - 1, n); }); }
  $$('.ctl').forEach(c => { const p = P[c.dataset.k];
    if (c.classList.contains('range')) { const st = p.step || .1; c.querySelector('input').addEventListener('input', e => { stop(); set({ [p.key]: +e.target.value }); }); c.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { stop(); set({ [p.key]: s[p.key] + st * +b.dataset.d }); }));
      c.querySelector('.play').addEventListener('click', e => { const was = e.target.textContent === '■'; stop(); if (was) return; e.target.textContent = '■'; if (s[p.key] >= p.max) set({ [p.key]: p.min }); const n = Math.round((p.max - p.min) / st), dt = MA.clamp(7000 / n, 40, 900); timer = root.setInterval(() => { const v0 = s[p.key]; if (v0 >= p.max - 1e-9) return stop(); set({ [p.key]: v0 + st }); if (s[p.key] <= v0) stop(); }, dt); }); }
    else if (c.classList.contains('choice')) c.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => { stop(); const q = MA.pick(t, s, p, p.options[i][0]); if (q.close) open.clear(); set(q.set); }));
    else c.querySelector('input').addEventListener('change', e => set({ [p.key]: e.target.checked })); });
  figs.forEach((f, i) => { f.addEventListener('pointerdown', e => { const d = e.target.closest('.hd'); if (!d) return; e.preventDefault(); stop(); drag = { i, j: +d.dataset.j, id: e.pointerId, d }; d.setPointerCapture(e.pointerId); });
    f.addEventListener('pointermove', e => { if (!drag || drag.i !== i || e.pointerId !== drag.id) return; const r = f.getBoundingClientRect(), g = plots[i], h = t.plots[i].handles(s, g)[drag.j]; if (h) set(h.move(g.ux(e.clientX - r.left), g.uy(e.clientY - r.top), s)); });
    const end = () => { if (drag) { drag = null; req(); } }; f.addEventListener('pointerup', end); f.addEventListener('pointercancel', end); });
  const main = $('main'); // el は一覧と行き来しても使い回すので、毎回作り直す main に登録する（el に登録すると、開くたびに処理が増える）
  main.addEventListener('click', e => { const b = e.target.closest('[data-set]'); if (b) { stop(); set({ ...MA.initState(t), ...JSON.parse(b.dataset.set) }); $('.screen').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  main.addEventListener('click', e => { const b = e.target.closest('.tg'); if (!b) return; const w = b.parentElement, d = w.querySelector(b.dataset.t === 'h' ? '.h' : '.a'); d.hidden = !d.hidden; b.setAttribute('aria-expanded', !d.hidden); w.classList.toggle('two', [...w.querySelectorAll('.hb')].filter(x => !x.hidden).length === 2); });
  $('.panel').addEventListener('click', e => { const b = e.target.closest('[data-calc]'); if (b) { const k = b.dataset.calc; open.has(k) ? open.delete(k) : open.add(k); req(); } });
  const ro = root.ResizeObserver ? new ResizeObserver(req) : null; if (ro) figs.forEach(f => ro.observe(f)); draw(); MA.current = { t, s, set, draw, open };
  return () => { halt(); stop(); if (ro) ro.disconnect(); if (raf) { root.cancelAnimationFrame(raf); raf = 0; } }; // 予約ずみの描画も取り消す
};
MA.boot = o => { // o.id: 1テーマだけのページ / なし: 全部入り / o.plain: 全部入りで、アドレスの # のあとをテーマIDだけにする（値は書き込まない）
  const el = root.document.getElementById('app'), L = root.location, H = root.history, rep = h => { try { H.replaceState(null, '', h); } catch (e) { } };
  if (o.id) return MA.mount(el, MA.themes[o.id], { home: o.home, query: () => L.hash.slice(1), replace: q => rep(q ? '#' + q : L.pathname + L.search) });
  const list = root.document.getElementById('list'); let off = null;
  const idOf = () => (L.hash.match(/^#\/?([\w-]+)/) || [])[1]; // 一覧へ戻りかけたら（アドレスが先に変わる）、動きの途中の値でアドレスを書き戻さない
  const go = () => { if (/^#sub-/.test(L.hash) && !off) return; const m = L.hash.match(/^#\/?([\w-]+)\??(.*)/); if (off) { off(); off = null; } const t = m && MA.themes[m[1]]; list.hidden = !!t; el.hidden = !t; el.innerHTML = ''; root.scrollTo(0, 0); if (t) off = MA.mount(el, t, { home: o.plain ? '#list' : '#/', query: () => m[2], replace: q => o.plain || idOf() !== t.id || rep('#/' + t.id + (q ? '?' + q : '')) }); else root.document.title = '高校数学 動く図の教材'; };
  root.addEventListener('hashchange', go); go();
};
})(typeof globalThis !== 'undefined' ? globalThis : this);
