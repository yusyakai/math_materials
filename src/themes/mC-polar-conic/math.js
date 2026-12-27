/* 離心率と極方程式：計算だけ。極は焦点F(0,0)、準線は x=D（始線の向き）、r = eD/(1+e cosθ) */
MA.math['mC-polar-conic'] = (() => {
  const D = 3, EPS = 1e-9, RAD = Math.PI / 180;
  const den = (e, deg) => { const v = 1 + e * Math.cos(deg * RAD); return Math.abs(v) < EPS ? 0 : v; };
  /** 偏角 deg°の点。sg: 1 r>0 / 0 点がない / -1 r<0（反対側にとる） */
  const point = (e, deg, d = D) => {
    const q = den(e, deg); if (q === 0) return { sg: 0, den: 0 };
    const r = e * d / q, P = [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)], H = [d, P[1]];
    return { sg: Math.sign(r), den: q, r, P, H, PF: Math.hypot(P[0], P[1]), PH: Math.abs(d - P[0]) };
  };
  /** 分母が0になる偏角（度）。e<1 ではない */
  const gaps = e => { if (e < 1 - EPS) return []; const a = Math.acos(Math.max(-1, -1 / e)) / RAD; return a > 180 - 1e-6 ? [180] : [a, 360 - a]; };
  /** 0°〜to° のうち |r|≦R の部分を、枝の符号つきの区間で返す */
  const arcs = (e, to = 360, R = 40, d = D) => {
    const l = e * d, a = Math.acos(Math.max(-1, Math.min(1, (l / R - 1) / e))) / RAD, out = [];
    const add = (f, t, sg) => { t = Math.min(t, to); if (t - f > 1e-9) out.push({ from: f, to: t, sg }); };
    if (a > 180 - 1e-6) { add(0, 360, 1); return out; }
    add(0, a, 1);
    const c = (-l / R - 1) / e; if (c > -1) { const b = Math.acos(c) / RAD; add(b, 360 - b, -1); }
    add(360 - a, 360, 1); return out;
  };
  /** 直交座標での形。e≠1：中心 cx、半軸 a（x方向）、b。頂点 x=v1（と v2） */
  const shape = (e, d = D) => {
    const v1 = e * d / (1 + e); if (Math.abs(e - 1) < EPS) return { k: 'p', v1 };
    const v2 = e * d / (e - 1), a = Math.abs(v1 - v2) / 2, cx = (v1 + v2) / 2;
    return { k: e < 1 ? 'e' : 'h', v1, v2, a, cx, b: a * Math.sqrt(Math.abs(e * e - 1)) };
  };
  /** 図の点から偏角へ（準線の向こう側は r<0 の枝） */
  const angleOf = (e, x, y) => { let t = Math.atan2(y, x) / RAD; if (e > 1 + EPS && x > D) t += 180; return (t + 360) % 360; };
  return { D, den, point, gaps, arcs, shape, angleOf };
})();
