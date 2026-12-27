/* 複素数の積と回転：計算だけ。複素数は [実部, 虚部]、角は度。表示は view.js */
MA.math['mC-complex-rotate'] = (() => {
  const EPS = 1e-9, clean = v => MA.round(v, 12);
  const add = (a, b) => [clean(a[0] + b[0]), clean(a[1] + b[1])], sub = (a, b) => [clean(a[0] - b[0]), clean(a[1] - b[1])];
  const mul = (a, b) => [clean(a[0] * b[0] - a[1] * b[1]), clean(a[0] * b[1] + a[1] * b[0])];
  /** a÷b（分母の実数化）。b=0 のときは null */
  const div = (a, b) => { const n = b[0] ** 2 + b[1] ** 2; return n < EPS ? null : [clean((a[0] * b[0] + a[1] * b[1]) / n), clean((a[1] * b[0] - a[0] * b[1]) / n)]; };
  const abs = a => Math.hypot(a[0], a[1]), zero = a => abs(a) < EPS, same = (a, b) => abs(sub(a, b)) < 1e-6;
  /** 偏角（-180°より大きく180°以下）。0 の偏角は決まらないので null */
  const arg = a => zero(a) ? null : Math.atan2(a[1], a[0]) * 180 / Math.PI;
  const polar = (r, deg) => [clean(r * Math.cos(deg * Math.PI / 180)), clean(r * Math.sin(deg * Math.PI / 180))];
  /** -180°より大きく180°以下に直す */
  const norm = d => { let v = d % 360; if (v > 180 + EPS) v -= 360; if (v <= -180 + EPS) v += 360; return v; };
  /** 原点中心：z に w をかける（op='mul'）・でわる（'div'）。rot は大きさを変えず回転だけした点 */
  const act = (op, z, r, th) => {
    const w = polar(r, th), out = op === 'div' ? div(z, w) : mul(z, w), turn = op === 'div' ? -th : th, k = op === 'div' ? 1 / r : r;
    return { z, w, out, turn, k, rot: mul(z, polar(1, turn)), zero: zero(z) };
  };
  /** 点 a を中心に b を th 回転。steps：はじめ → 平行移動 → 回転 → もどす */
  const about = (a, b, th) => { const w = polar(1, th), d = sub(b, a), e = mul(d, w), out = add(e, a); return { a, b, w, d, e, out, steps: [b, d, e, out], fixed: same(a, b) }; };
  /** w のはたらきの種類 0:w=1 1:i 2:-1 3:-i 4:そのほか */
  const kind = w => { const i = [[1, 0], [0, 1], [-1, 0], [0, -1]].findIndex(q => same(q, w)); return i < 0 ? 4 : i; };
  return { add, sub, mul, div, abs, arg, zero, same, polar, norm, act, about, kind };
})();
