(() => {
const { C, num } = MA, M = MA.math['mC-cycloid'], PI = Math.PI, LG = '#e3b341';
const T = s => s.n * M.UNIT, B = s => s.kind === 'on' ? 1 : s.b;
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const ang = n => { if (!n) return '0'; const g = gcd(n, 12), p = n / g, q = 12 / g, t = `${p === 1 ? '' : p}\\pi`; return q === 1 ? t : `\\frac{${t}}{${q}}`; };
const co = (v, u = 'a') => { const t = num(v, 3); return t === '0' ? '0' : t === '1' ? u : t === '-1' ? '-' + u : t + u; };
const plus = v => { const t = co(v); return t === '0' ? '' : t[0] === '-' ? t : '+' + t; };
const eq = v => Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-7 ? '=' : '\\fallingdotseq ';
const cx = s => T(s);
/** 太線：接地点までの距離と、円周上の同じ長さの弧（済んだ1回転ぶんは淡い色） */
const ground = (g, s, w) => { const th = T(s), { full, rest } = M.turns(th); if (full) g.seg([0, 0], [2 * PI, 0], { color: LG, w }); if (rest) g.seg([th - rest, 0], [th, 0], { color: C.gold, w }); };
const wheel = (g, s, w) => { const th = T(s), c = [th, 1], b = B(s), { full, rest } = M.turns(th);
  if (b > 1) g.circle(c, b, { color: C.light, w: 2, dash: true });
  g.circle(c, 1, { color: full ? LG : C.gray, w: full ? w * .7 : 2.5, fill: '#93a4c3', fop: .12 });
  if (rest) g.arc(c, 1, -PI / 2 - rest, -PI / 2, { color: C.gold, w }); };
const trace = (g, s, w) => { const b = B(s), f = t => M.pos(1, b, t); if (s.all) g.param(f, { from: T(s), to: 4 * PI, color: '#93a4c3', w: 2, dash: true, n: 500 }); if (s.n) g.param(f, { from: 0, to: T(s), color: C.main, w, n: 500 }); };
MA.define({
  id: 'mC-cycloid', subject: 'C', unit: '式と曲線',
  title: 'サイクロイド（媒介変数表示）',
  lead: '円を $x$ 軸の上で<b>すべらずに</b>転がす。円についた点 $\\mathrm{P}$ は、このあとどんな跡を残すだろう。',
  params: [
    { key: 'n', label: '回転角 $\\theta$', name: 'θ', min: 0, max: 48, step: 1, init: 8, marks: [[0, '0'], [12, 'π'], [24, '2π'], [36, '3π'], [48, '4π']], show: v => ang(v) },
    { key: 'kind', type: 'choice', label: '点 $\\mathrm{P}$ の位置', init: 'on', options: [['on', '円周上'], ['b', '中心からの距離 $b$ を変える']] },
    { key: 'b', label: '$b$', name: 'b', min: 0, max: 2, step: 0.1, init: 0.5, marks: [[0, '0'], [1, 'a'], [2, '2a']], show: v => co(v), when: s => s.kind === 'b' },
    { key: 'v', type: 'toggle', label: '速度の矢印', init: false },
    { key: 'all', type: 'toggle', label: 'この先の跡も見せる', init: false }
  ],
  layout: 'col',
  plots: [
    { ratio: .46, title: '点 $\\mathrm{P}$ の通った跡：<b style="color:#a16207">地面の太線 $\\mathrm{OA}$ ＝ 円周の太線の長さ</b>',
      view: s => ({ x: [-1.1, Math.max(s.all ? 4 * PI : 2 * PI, T(s)) + 1.15], y: s.kind === 'on' ? [-.62, 2.4] : [-1.15, 3.15], equal: true }),
      handles: s => [{ x: cx(s), y: 1, name: '円の中心を横に動かす', move: x => ({ n: MA.clamp(Math.round(x / M.UNIT), 0, 48) }) }],
      draw(g, s) {
        const th = T(s), b = B(s), P = M.pos(1, b, th);
        g.axes({ xticks: [[PI, 'πa'], [2 * PI, '2πa'], [3 * PI, '3πa'], [4 * PI, '4πa']], yticks: [[1, 'a'], [2, '2a']] });
        ground(g, s, 7); wheel(g, s, 6); trace(g, s, 4);
        g.seg([th, 1], P, { color: C.accent, w: 2.5 }).pt(th, 1, { color: C.accent, r: 5 }).text(th, 1, 'C', { color: C.accent, dir: 'e', gap: 25 });
        if (s.n) g.pt(th, 0, { color: C.gold, r: 6, label: 'A', dir: 'se' });
        g.pt(...P, { color: C.main, r: 8, label: 'P', bold: true, dir: P[0] < th ? 'nw' : 'ne' });
        if (s.n >= 5) g.text(th > PI + 1 ? PI + (th - PI) / 2 : th * .55, 0, 'aθ', { color: C.gold, bold: true, dir: 'n', gap: 8 });
      } },
    { ratio: .6, title: '円の近くを拡大：$\\mathrm{P}$ は中心 $\\mathrm{C}$ から左右・上下にどれだけずれているか',
      view: s => { const b = B(s), th = T(s), r = Math.max(1, b); return { x: [th - r - .75, th + r + .75], y: [Math.min(-.42, .72 - b), Math.max(2.32, 1.3 + b)], equal: true }; },
      draw(g, s) {
        const th = T(s), b = B(s), P = M.pos(1, b, th), [dx, dy] = M.off(b, th), H = [th, P[1]], c = [th, 1], nm = s.kind === 'on' ? 'a' : 'b';
        g.hline(0, { color: C.ink, w: 2 }); if (g.x0 < 0) g.vline(0, { color: C.ink, w: 2 }).text(0, 0, 'O', { fixed: true, dx: -.9 * g.fs, dy: g.fs });
        ground(g, s, 8); wheel(g, s, 7); trace(g, s, 3.5);
        g.seg(c, [th, 0], { color: C.gray, w: 2, dash: true });
        const big = Math.abs(dx) > .02 && Math.abs(dy) > .02, on = v => Math.abs(v) * g.ky > g.fs * 1.7, k = 6 * g.u, up = dy > .02 || (dx > .02 && dy > -.02);
        if (big) { g.poly([c, H, P], { color: 'none', fill: C.accent, fop: .13 }); if (Math.min(Math.abs(dx), Math.abs(dy)) * g.ky > 18 * g.u) g.angle(H, c, P, { right: true, r: 20, color: C.gray }); }
        if (Math.abs(dx) > .02) g.seg(H, P, { color: C.max, w: 5 }); if (Math.abs(dy) > .02) g.seg(c, H, { color: C.min, w: 5 });
        if (b) g.seg(c, P, { color: C.accent, w: 3 });
        const { full, rest } = M.turns(th), R = t => (.2 + .012 * t);
        if (s.n) g.param(t => [th + R(t) * Math.cos(-PI / 2 - t), 1 + R(t) * Math.sin(-PI / 2 - t)], { from: 0, to: th, color: C.accent, w: 2.2, n: 240 });
        if (on(dx) && !(dy < 0 && P[1] < .3 && Math.abs(dx) * g.kx < 2.9 * g.fs)) g.text(th + dx / 2, P[1], `${dx < 0 ? '' : '-'}${nm} sinθ`, { color: C.max, fixed: true, ...(s.v && dx < 0 && dy > 0 ? { anchor: 'l', dx: Math.abs(dx) * g.kx / 2 - .4 * g.fs } : s.v && dx > 0 && dy < 0 ? { anchor: 'r', dx: .4 * g.fs - dx * g.kx / 2 } : {}), dy: (up ? -1 : 1) * g.fs * .85, bold: true });
        if (on(dy)) g.text(th, 1 + dy / 2, `${dy < 0 ? '' : '-'}${nm} cosθ`, { color: C.min, fixed: true, anchor: dx > .02 ? 'r' : 'l', dx: (dx > .02 ? -1 : 1) * 1.6 * k, bold: true });
        if (s.v) { const v = M.vel(1, b, th), q = [P[0] + v[0] * .5, P[1] + v[1] * .5]; if (s.n || b !== 1) g.seg([th, 0], P, { color: C.sub, w: 2, dash: true }); if (M.speed(1, b, th) > .01) g.arrow(P, q, { color: C.sub, w: 5 }).text(...q, '速度', { color: C.sub, bold: true, dir: dx < 0 && dy < 0 ? 'nw' : 'ne', gap: P[1] < .2 ? 10 : 4 }); else g.text(...P, '速さ 0', { color: C.sub, bold: true, dir: 'n', gap: 14 * g.u }); }
        const lab = (p, l, color, x, y) => g.text(...p, l, { color, bold: l === 'P', fixed: true, dx: x * g.fs, dy: y * g.fs }), low = Math.abs(dx) < .35;
        const cl = full ? [1.35, up ? .95 : -1.1] : rest > 1.5 * PI ? [1.7, -1.5] : dy > 0 || rest > PI ? [1.05, .75] : [1.05, -.75];
        g.pt(...c, { color: C.accent, r: 6 }).pt(th, 0, { color: C.gold, r: 7 }); lab(c, 'C', C.accent, ...cl); lab([th, 0], 'A', C.gold, .8, 1);
        if (s.kind === 'b' && b !== 1) { const q = -PI / 2 - th, Q = [th + Math.cos(q), 1 + Math.sin(q)]; g.pt(...Q, { color: C.gold, r: 6, open: true }); if (Math.hypot(Q[0] - th, Q[1]) > .3) { const f = b > 1 && up && dx < 0 ? -1 : 1, e = f < 0 ? .6 : .35; lab(Q, 'Q', C.gold, f * Math.sin(q) + e * Math.cos(q), f * Math.cos(q) - e * Math.sin(q)); } }
        g.pt(...P, { color: C.main, r: 9 }); if (dx < 0 && dy < 0 && P[1] < .2) lab(P, 'P', C.main, -1.25, -.35); else if (low) lab(P, 'P', C.main, -1.2, -.85); else if (s.v && dx > 0 && dy < 0) lab(P, 'P', C.main, 1.25, -.55); else lab(P, 'P', C.main, dx / b * 1.35, -dy / b * 1.35);
        if (s.n >= 2) { const a = -PI / 2 - (full ? Math.max(rest, PI) : rest) / 2; g.text(th + (R(th) + .02) * Math.cos(a), 1 + (R(th) + .02) * Math.sin(a), 'θ', { color: C.accent, bold: true, dir: Math.cos(a) < -.4 ? 'w' : 'sw', size: .95 }); }
      } }
  ],
  formula: s => s.kind === 'on' ? '$x=a(\\theta-\\sin\\theta),\\quad y=a(1-\\cos\\theta)$' : '$x=a\\theta-b\\sin\\theta,\\quad y=a-b\\cos\\theta$',
  readout: s => { const th = T(s), b = B(s), P = M.pos(1, b, th), [dx, dy] = M.off(b, th), v = M.vel(1, b, th), r = [
    [`$\\mathrm{OA}$ ＝ 弧 $\\mathrm{A${s.kind === 'on' ? 'P' : 'Q'}}$`, `$a\\theta=${s.n ? ang(s.n) + '\\,a' : '0'}${s.n ? `\\fallingdotseq ${co(th)}` : ''}$`, C.gold],
    ['中心 $\\mathrm{C}$', `$(${co(th)},\\ a)$`, C.accent],
    ['$\\mathrm{P}$ の $x$ 座標', `$${s.n ? co(th) : '0'}${plus(dx)}${plus(dx) ? `${eq(P[0])}${co(P[0])}` : ''}$`, C.max],
    ['$\\mathrm{P}$ の $y$ 座標', `$a${plus(dy)}${plus(dy) ? `${eq(P[1])}${co(P[1])}` : ''}$`, C.min]];
    if (s.v) r.push(['速度', `$(${co(v[0])},\\ ${co(v[1])})$、速さ $${co(M.speed(1, b, th))}$`, C.sub]); return r; },
  questions: [
    { q: '$\\theta=0$ のとき $\\mathrm{P}$ は原点にある。円がちょうど1回転するまでの $\\mathrm{P}$ の跡を、動かす前にノートにかいてみよう。いちばん高い所の高さと、次に地面につく所までの距離も予想しよう。', set: { n: 0, kind: 'on', v: false, all: false },
      a: 'アーチの形になる。高さは円の直径 $2a$、幅は円周の長さ $2\\pi a$（約 $6.28a$）。半円なら幅は高さの2倍だが、これは約3.14倍あるので半円ではない。地面からはほぼ<b>真上</b>に立ち上がり、頂上付近では横へ大きく進む。', show: { n: 24, kind: 'on' } },
    { q: '地面の太線と、円周の太線の長さはいつも等しい。なぜそう言えるのだろう。もし円が<b>すべりながら</b>転がったら、どうなるだろう。', set: { n: 8, kind: 'on' },
      a: 'すべらないとき、円周の各点は地面の1点とだけ順に触れていく。円周にぬったペンキが地面に写ると考えればよい。触れ終わった弧の長さが、そのまま進んだ距離になる。空回りすれば進む距離は弧より短く、ブレーキで引きずれば長くなり、$\\mathrm{OA}=a\\theta$ が使えない。', show: { n: 18, kind: 'on' } },
    { q: '$\\mathrm{P}$ が2回目に地面につく前後を、1目盛りずつ動かそう。跡はどんな形になるか。その瞬間の $\\mathrm{P}$ の動きを、速度の矢印で説明しよう。', set: { n: 21, kind: 'on', v: true },
      a: '跡は<b>とがる</b>。矢印は接地に近づくと下向きのまま短くなり、$\\theta=2\\pi$ で長さが $0$、そのあと上向きにのびる。$\\mathrm{P}$ は一瞬止まり、下向きから上向きに向きを変えている。すべっていないので、地面に触れている点は地面と同じく動いていない。', show: { n: 24, kind: 'on', v: true } },
    { q: '右へ走っている列車の車輪で、<b>左へ</b>動いている部分はあるだろうか。$\\mathrm{P}$ を円の内側や外側に移して調べよう。跡の形は何を境に変わるだろう。', set: { n: 30, kind: 'b', b: .5 },
      a: '円の<b>外側</b>（$b>a$）の点は、地面より下を通るときに左へ動き、跡に輪ができる。列車の車輪には、レールより下へはみ出した「つば」があり、そこが後戻りする。境目は $b=a$ で、内側（$b<a$）なら後戻りも停止もせず、なめらかな波になる。', show: { n: 30, kind: 'b', b: 1.6 } }
  ],
  explain: `<h3>円の動きを「中心の移動」と「回転」に分ける</h3><p>すべらないので $\\mathrm{OA}=\\overset{\\frown}{\\mathrm{AP}}=a\\theta$。中心は $\\mathrm{C}(a\\theta,\\ a)$ と分かる。次に、$\\mathrm{C}$ から $\\mathrm{P}$ までのずれを直角三角形で読む。斜辺は半径 $a$、$\\mathrm{C}$ での角は真下から測って $\\theta$ だから、$\\mathrm{P}$ は $\\mathrm{C}$ の左へ $a\\sin\\theta$、下へ $a\\cos\\theta$ の所にある。</p>
<p>$$\\begin{aligned}x&=a\\theta-a\\sin\\theta=a(\\theta-\\sin\\theta)\\\\ y&=a-a\\cos\\theta=a(1-\\cos\\theta)\\end{aligned}$$</p>
<p>図では $0<\\theta<\\dfrac{\\pi}{2}$ のときに式が読めるが、$\\cos\\theta<0$ なら「下へ負の長さ」、つまり上へずれるので、同じ式がすべての $\\theta$ で使える。</p>
<h3>$\\mathrm{P}$ が円周上にないとき（トロコイド）</h3><p>中心の動きは同じで、斜辺だけが $b=\\mathrm{CP}$ に変わる。$x=a\\theta-b\\sin\\theta,\\ y=a-b\\cos\\theta$。</p>
<table><tr><th>$b$</th><th>跡の形</th><th>いちばん低い所での動き</th></tr><tr><td>$0<b<a$</td><td>なめらかな波</td><td>ゆっくり右へ</td></tr><tr><td>$b=a$</td><td>とがる（サイクロイド）</td><td>一瞬止まる</td></tr><tr><td>$b>a$</td><td>輪ができる</td><td>左へ後戻り</td></tr></table>
<h3>数学Ⅲへのつながり：速度</h3><p>$\\theta$ が一定の速さ（$\\dfrac{d\\theta}{dt}=1$）で増えるとき、速度は $\\left(\\dfrac{dx}{dt},\\ \\dfrac{dy}{dt}\\right)=\\bigl(a(1-\\cos\\theta),\\ a\\sin\\theta\\bigr)$。$\\theta=2\\pi$ で $(0,\\ 0)$ になる。図の矢印（長さは速さに比例）はいつも $\\mathrm{AP}$ に垂直で、速さは $\\mathrm{AP}$ の長さに比例する。その瞬間だけを見れば、円全体は<b>接地点 $\\mathrm{A}$ を中心に</b>回っている。</p>
<h3>つまずきやすい所</h3><ul><li>$\\theta$ は「$x$ 軸の正の向きから測った角」ではない。<b>真下 $\\mathrm{CA}$ から時計回り</b>に測った回転角なので、$\\sin$ と $\\cos$ の役割がいつもの円の式と入れかわって見える。</li><li>アーチは半円や放物線ではない。高さ $2a$ に対して幅は $2\\pi a$ ある。</li><li>$\\theta$ を消去して $y$ を $x$ の簡単な式で表すことはできない。媒介変数のまま扱うほうが見通しがよい。</li></ul>`,
  exercises: [
    { level: '基本', q: '半径 $2$ の円が $x$ 軸上をすべらずに転がる。はじめ原点にあった円周上の点を $\\mathrm{P}$ とする。円が $\\dfrac{\\pi}{3}$ だけ回転したとき、中心 $\\mathrm{C}$ と点 $\\mathrm{P}$ の座標を求めよ。', hint: '先に $\\mathrm{C}$ を求め、そこから左と下へのずれを引く。',
      a: '進んだ距離は $2\\cdot\\dfrac{\\pi}{3}$ だから $\\mathrm{C}\\left(\\dfrac{2\\pi}{3},\\ 2\\right)$。<br>ずれは左へ $2\\sin\\dfrac{\\pi}{3}=\\sqrt3$、下へ $2\\cos\\dfrac{\\pi}{3}=1$。<br>よって $\\mathrm{P}\\left(\\dfrac{2\\pi}{3}-\\sqrt3,\\ 1\\right)$。', show: { n: 4, kind: 'on' } },
    { level: '基本', q: 'サイクロイド $x=\\theta-\\sin\\theta,\\ y=1-\\cos\\theta\\ (0\\leqq\\theta\\leqq 2\\pi)$ 上で、$y$ 座標が $\\dfrac32$ である点の座標をすべて求めよ。', hint: 'まず $y$ の式から $\\theta$ を決める。',
      a: '$1-\\cos\\theta=\\dfrac32$ より $\\cos\\theta=-\\dfrac12$、$\\theta=\\dfrac{2\\pi}{3},\\ \\dfrac{4\\pi}{3}$。<br>よって $\\left(\\dfrac{2\\pi}{3}-\\dfrac{\\sqrt3}{2},\\ \\dfrac32\\right),\\ \\left(\\dfrac{4\\pi}{3}+\\dfrac{\\sqrt3}{2},\\ \\dfrac32\\right)$。<br>2点は、アーチの対称軸 $x=\\pi$ について対称である。', show: { n: 16, kind: 'on' } },
    { level: '標準', q: '半径 $30\\,\\mathrm{cm}$ の自転車の車輪に、中心から $20\\,\\mathrm{cm}$ の所に反射板がついている。はじめ反射板は中心の真下にあった。車輪が $\\theta$ だけ回転したときの反射板の位置 $(x,\\ y)$ を $\\theta$ で表せ。また、1回転で進む距離と、反射板の高さの範囲を求めよ。', hint: '進む距離を決めるのは車輪の半径、ずれを決めるのは反射板までの距離。',
      a: '中心は $(30\\theta,\\ 30)$、ずれは左へ $20\\sin\\theta$、下へ $20\\cos\\theta$ だから<br>$x=30\\theta-20\\sin\\theta,\\ y=30-20\\cos\\theta$（単位は cm）。<br>1回転で進む距離は $30\\cdot2\\pi=60\\pi$（cm）。<br>$-1\\leqq\\cos\\theta\\leqq1$ より、高さは $10\\,\\mathrm{cm}$ 以上 $50\\,\\mathrm{cm}$ 以下。' },
    { level: '標準', q: '半径 $a$ の円が原点で $x$ 軸に接している。はじめ円の<b>最高点</b> $(0,\\ 2a)$ にあった点 $\\mathrm{P}$ について、円が $x$ 軸の正の向きにすべらずに $\\theta$ だけ転がったときの座標を求めよ。また、$\\mathrm{P}$ がはじめて $x$ 軸に触れる点の座標を求めよ。', hint: '時計回りに回るので、$\\mathrm{P}$ は真上から右へ動き始める。',
      a: '中心は $(a\\theta,\\ a)$。$\\mathrm{P}$ は中心の右へ $a\\sin\\theta$、上へ $a\\cos\\theta$ だけずれるから<br>$x=a(\\theta+\\sin\\theta),\\ y=a(1+\\cos\\theta)$。<br>$y=0$ となる最初の $\\theta$ は $\\cos\\theta=-1$ より $\\theta=\\pi$。このとき $(\\pi a,\\ 0)$。' },
    { level: '発展', q: '（数学Ⅲ）サイクロイド $x=\\theta-\\sin\\theta,\\ y=1-\\cos\\theta$ の、$\\theta=\\dfrac{\\pi}{3}$ に対応する点における接線の方程式を求めよ。また、この接線は、そのときの円の最高点を通ることを示せ。', hint: '$\\dfrac{dy}{dx}=\\dfrac{dy}{d\\theta}\\div\\dfrac{dx}{d\\theta}$。円の最高点は中心の真上。',
      a: '$\\dfrac{dy}{dx}=\\dfrac{\\sin\\theta}{1-\\cos\\theta}$ に $\\theta=\\dfrac{\\pi}{3}$ を代入して、傾きは $\\dfrac{\\sqrt3}{2}\\div\\dfrac12=\\sqrt3$。<br>接点は $\\left(\\dfrac{\\pi}{3}-\\dfrac{\\sqrt3}{2},\\ \\dfrac12\\right)$ だから<br>$y=\\sqrt3\\left(x-\\dfrac{\\pi}{3}+\\dfrac{\\sqrt3}{2}\\right)+\\dfrac12=\\sqrt3\\left(x-\\dfrac{\\pi}{3}\\right)+2$。<br>円の最高点は $\\left(\\dfrac{\\pi}{3},\\ 2\\right)$ で、$x=\\dfrac{\\pi}{3}$ のとき $y=2$ となるから、接線はこの点を通る。', show: { n: 4, kind: 'on', v: true } }
  ],
  thumb: { n: 32, kind: 'on' }, thumbPlot: 0
});
})();
