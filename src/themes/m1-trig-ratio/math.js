/* 三角比の拡張（0°から180°）：計算だけ。表示は view.js */
MA.math['m1-trig-ratio'] = (() => {
  const RAD = Math.PI / 180;
  /** 鋭角側の sin² を4倍した整数（30°,45°,60° など、√で書ける角だけ） */
  const Q4 = { 0: 0, 30: 1, 45: 2, 60: 3, 90: 4 }, T3 = { 0: 0, 30: 1, 45: 3, 60: 9 };
  const ref = d => d <= 90 ? d : 180 - d;                              // x軸とのなす鋭角
  const sgn = v => v > 1e-12 ? 1 : v < -1e-12 ? -1 : 0;
  /** d は度。各比は { v:値, sg:符号, sq:正確な値の番号（なければ undefined） }。tan90° は v=null */
  const ratio = d => {
    const a = ref(d), sg = d < 90 ? 1 : d > 90 ? -1 : 0, s = a === 90 ? 1 : a === 0 ? 0 : Math.sin(a * RAD), c = a === 90 ? 0 : a === 0 ? 1 : Math.cos(a * RAD);
    return { sin: { v: s, sg: sgn(s), sq: Q4[a] }, cos: { v: sg * c, sg, sq: Q4[90 - a] }, tan: d === 90 ? { v: null, sg: 0 } : { v: a === 0 ? 0 : sg * s / c, sg: a === 0 ? 0 : sg, sq: T3[a] } };
  };
  const point = (d, r) => { const t = ratio(d); return [r * t.cos.v, r * t.sin.v]; };
  /** 方程式の右辺：n は 4k² に符号をつけた整数（-4〜4）。k = ±√|n|/2 */
  const kOf = n => Math.sign(n) * Math.sqrt(Math.abs(n)) / 2;
  const ACUTE = [0, 30, 45, 60, 90];
  const solveSin = n => n < 0 ? [] : n === 4 ? [90] : [ACUTE[n], 180 - ACUTE[n]];
  const solveCos = n => [n >= 0 ? 90 - ACUTE[n] : 90 + ACUTE[-n]];
  /** 0:0° 1:鋭角 2:直角 3:鈍角 4:180° */
  const kind = d => d === 0 ? 0 : d < 90 ? 1 : d === 90 ? 2 : d < 180 ? 3 : 4;
  /** 方程式の段階：P の角。はじめ 70°、段階2で 0° へもどってから 180° まで動き、段階3で解 a へ行く */
  const FREE = 70, ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const walk = (st, a) => st <= 1 ? FREE : st <= 2 ? st < 1.25 ? FREE * (1 - ease((st - 1) / .25)) : 180 * Math.min(1, (st - 1.25) / .75) : 180 + (a - 180) * ease((st - 2) / .8);
  /** 段階2で、P が角 d をもう通ったか */
  const passed = (st, d) => st >= 1.25 && walk(Math.min(st, 2), d) >= d - 1e-9;
  return { walk, passed, ratio, point, kOf, solveSin, solveCos, kind, ref };
})();
