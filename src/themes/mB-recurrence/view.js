(() => {
const { C, num, frac } = MA, M = MA.math['mB-recurrence'];
const LO = -8, HI = 12, inside = v => v >= LO && v <= HI;
/** 色をつけて見せる1歩（a_{j}→a_{j+1}）。ふつうは最後の1歩、枠の外へ出たあとは枠に収まる最後の1歩 */
const step = a => { for (let j = a.length - 1; j > 0; j--) if (inside(a[j]) && inside(a[j - 1])) return j; return a.length - 1; };
const S = s => { const a = M.terms(s.p, s.q, s.a, s.n); return { a, al: M.alpha(s.p, s.q), k: M.kind(s.p), still: M.still(s.p, s.q, s.a), last: a[s.n - 1], j: step(a) }; };
/** 等号つきの値。表示の桁で書ききれないときは ≒ */
const dg = v => Math.abs(v) < 10 ? 3 : Math.abs(v) < 100 ? 2 : 1;
const eq = v => { const d = dg(v); return `${Math.abs(MA.round(v, d) - v) < 1e-9 ? '=' : '\\fallingdotseq '}${num(v, d)}`; };
const par = p => p < 0 || !Number.isInteger(MA.round(p, 9)) ? `\\left(${frac(p)}\\right)` : frac(p);
const co = (p, v) => p === 1 ? v : p === -1 ? `-${v}` : `${frac(p)}${v}`;
const plus = v => v === 0 ? '' : v > 0 ? `+${frac(v)}` : frac(v);
const linear = (p, q, v) => M.kind(p) === 3 ? frac(q) : co(MA.round(p, 9), v) + plus(MA.round(q, 9));
const general = s => {
  const r = S(s), d = r.al === null ? 0 : s.a - r.al;
  if (r.still) return `$a_n=${frac(s.a)}$（ずっと同じ）`;
  if (r.k === 1) return `$a_n=${s.a === 0 ? '' : frac(s.a) + (s.q < 0 ? '' : '+')}${s.q === 1 ? '(n-1)' : s.q === -1 ? '-(n-1)' : `${frac(s.q)}(n-1)`}$`;
  if (r.k === 3) return `$a_1=${frac(s.a)}$、$n\\geqq 2$ で $a_n=${frac(s.q)}$`;
  const pw = `${par(s.p)}^{n-1}`, A = M.R(r.al), D = M.R(d);
  return `$a_n=${A === 0 ? '' : frac(r.al) + (d > 0 ? '+' : '')}${D === 1 ? '' : D === -1 ? '-' : `${frac(d)}\\cdot `}${pw}$`;
};
MA.define({
  id: 'mB-recurrence', subject: 'B', unit: '数列',
  title: '漸化式と階段の図',
  lead: '$n$ を1つずつ増やして、$a_n$ が<b>どこを目ざして</b>動くかを見よう。次に $p$ を変えてみよう。',
  params: [
    { key: 'n', label: '表示する項の数 $n$', name: 'n', min: 1, max: 12, step: 1, init: 4, marks: [1, 4, 8, 12] },
    { key: 'sel', type: 'choice', label: '変える値', init: 'p', options: [['p', '係数 $p$'], ['q', '定数 $q$'], ['a', '初項 $a_1$']] },
    { key: 'p', label: '$p$', name: 'p', min: -1.5, max: 2, step: 0.1, init: 0.5, marks: [-1, 0, 1], when: s => s.sel === 'p' },
    { key: 'q', label: '$q$', name: 'q', min: -6, max: 6, step: 0.5, init: 2, marks: [-6, 0, 6], when: s => s.sel === 'q' },
    { key: 'a', label: '$a_1$', name: 'a₁', min: -6, max: 10, step: 0.5, init: -4, marks: [-6, 0, 10], when: s => s.sel === 'a' }
  ],
  layout: 'row',
  plots: [
    { ratio: .8, title: '直線 $y=px+q$ と $y=x$ の間を移る', view: { x: [LO, HI], y: [LO, HI] },
      handles: s => [{ x: s.a, y: 0, name: 'a₁', move: x => ({ a: x }) }],
      draw(g, s) {
        const { a, al, k, still, j } = S(s), n = s.n, prev = a[j - 1], last = a[j], L = x => s.p * x + s.q, same = k === 1 && s.q === 0;
        g.grid({ step: [2, 2] }).axes({ xticks: [[-4, '-4'], [4, '4'], [8, '8']].filter(t => Math.abs(t[0] - s.a) > 1), yticks: [[-4, '-4'], [4, '4'], [8, '8']] });
        g.fn(x => x, { color: C.gray, w: 3 }).fn(L, { color: C.main, w: 4, dash: same ? true : undefined });
        // 直線の名前：2直線が離れていて、枠に入る所に置く
        const cand = [-7, -6, -5, 6, 7, 8, 9, 10].filter(x => L(x) > LO + 1 && L(x) < HI - 1), away = x => Math.min(Math.abs(L(x) - x), 5) + Math.min(Math.abs(x - s.a), 3) * .6 + (x > 0 ? .4 : 0);
        const bx = cand.length ? cand.reduce((b, x) => away(x) > away(b) ? x : b) : 1;
        g.text(bx, L(bx), 'y=px+q', { color: C.main, bold: true, dir: 'n' });
        const up = L(10) < 10; g.text(up ? 9.6 : -5.6, up ? 9.6 : -5.6, 'y=x', { color: C.gray, bold: true, dir: up ? 'nw' : 'se' });
        // 色をつける1歩：交点からの横 a_{j}-α と縦 a_{j+1}-α（傾き p の直角三角形）
        if (n > 1 && !still) {
          if (al !== null) { if (inside(al) && inside(prev) && inside(last)) {
            const d = prev - al, e = last - al;
            g.poly([[al, al], [prev, al], [prev, last]], { color: 'none', fill: C.band, fop: .6 }).seg([al, al], [prev, al], { color: C.gold, w: 6 });
            g.seg([prev, al], [prev, last], { color: C.max, w: 6 });
            if (Math.abs(d) * g.kx > 36) g.text((al + prev) / 2, al, `a_{${j}}-α`, { color: C.gold, bold: true, dir: e > 0 ? 's' : 'n', size: .9 });
            if (Math.abs(e) * g.ky > 22) g.text(prev, (al + last) / 2, `a_{${j + 1}}-α`, { color: C.max, bold: true, dir: d > 0 ? 'e' : 'w', size: .9 });
          } } else { g.seg([prev, prev], [prev, last], { color: C.max, w: 6 }); if (inside(prev) && inside(last)) g.text(prev, (prev + last) / 2, 'q', { color: C.max, bold: true, dir: s.q > 0 ? 'w' : 'e' }); }
        }
        g.poly(M.web(s.p, s.q, s.a, n), { close: false, color: C.accent, w: 2.6 });
        const put = [[s.a, 0]];
        a.forEach((v, i) => { if (i === 0 || !inside(v)) return; const far = put.every(([x, y]) => Math.hypot((x - v) * g.kx, (y - v) * g.ky) > 34 * g.u);
          g.pt(v, v, { color: C.accent, r: i === n - 1 ? 7 : 4.5, ...(far ? { label: `a_{${i + 1}}`, bold: i === n - 1, dir: s.p < 1 ? 'nw' : 'se' } : {}) }); if (far) put.push([v, v]); });
        g.pt(s.a, 0, { color: C.accent, r: 8 }).text(s.a, 0, 'a_{1}', { color: C.accent, bold: true, dir: L(s.a) > 0 ? 's' : 'n', gap: 20 * g.u });
        if (al !== null && inside(al)) g.pt(al, al, { color: C.min, r: 8, label: '交点 α', bold: true, dir: 'se' });
        const note = same ? '2直線が重なる' : k === 1 ? '平行で交点がない' : !inside(al) ? '交点は枠の外' : ''; if (note) g.text(HI - .3, LO + .9, note, { fixed: true, anchor: 'r', color: C.min, bold: true, size: .95 });
      } },
    { ratio: .7, title: '項の番号と $a_n$ の値（高さは左の図と同じ）', view: { x: [-.9, 13.7], y: [LO, HI] },
      handles: s => [{ x: 1, y: s.a, name: 'a₁', move: (x, y) => ({ a: y }) }],
      draw(g, s) {
        const { a, al, still, j } = S(s), n = s.n, prev = a[n - 2], last = a[n - 1];
        g.grid({ step: [1, 2] }).axes({ x: 'n', y: '', origin: false, xticks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => [i, String(i)]), yticks: [[-4, '-4'], [4, '4'], [8, '8']] });
        if (al !== null && inside(al)) g.seg([0, al], [13.7, al], { color: C.min, w: 3, dash: true }).text(13.2, al, 'α', { color: C.min, bold: true, dir: al > 10 ? 's' : 'n', size: 1.15 });
        const base = i => al !== null ? al : a[i - 1];
        if (!still) a.forEach((v, i) => { if (base(i) === undefined) return; const hot = i === j, pre = i === j - 1 && al !== null, z = MA.clamp(base(i), LO - 1, HI + 1), t = MA.clamp(v, LO - 1, HI + 1); g.seg([i + 1, z], [i + 1, t], { color: hot ? C.max : pre ? C.gold : '#a8b3c7', w: hot || pre ? 6 : 4 }); });
        if (al === null && !still) a.forEach((v, i) => { if (i && inside(a[i - 1])) g.seg([i, a[i - 1]], [i + 1, a[i - 1]], { color: C.gray, w: 1.8, dash: true }); });
        let out = false; const low = a.length > 1 && inside(last) && inside(prev) ? (last >= (al ?? last) ? Math.max : Math.min)(last, prev, inside(a[n - 3]) ? a[n - 3] : last) : last, tagY = Math.abs(low - last) * g.ky < 2.4 * g.fs ? low : last; // 値の文字は、となりの縦線の先より外側に置く
        a.forEach((v, i) => { const x = i + 1, now = i === n - 1; if (inside(v)) { g.pt(x, v, { color: C.accent, r: now || !i ? 8 : 6 }); if (now || !i) g.text(x, now && i ? tagY : v, now ? `a_{${x}}${Math.abs(MA.round(v, 2) - v) < 1e-9 ? '=' : '≒'}${num(v)}` : 'a_{1}', { color: C.accent, bold: true, dir: v >= (al ?? v) ? 'n' : 's', gap: (i ? 11 : 20) * g.u, secret: now && !!i }); }
          else { out = true; const u = v > HI, y = u ? HI - .15 : LO + .15, h = u ? -.9 : .9; g.poly([[x, y], [x - .26, y + h], [x + .26, y + h]], { fill: C.accent, fop: 1, color: C.accent, w: 1 }); } });
        if (out) g.text(.35, LO + 1, '三角の印は枠の外の項', { fixed: true, anchor: 'l', color: C.accent, size: .9, bold: true });
      } }
  ],
  formula: s => `$a_1=${frac(s.a)},\\quad a_{n+1}=${linear(s.p, s.q, 'a_n')}$`,
  readout: s => { const { al, k, still, last } = S(s), n = s.n, same = k === 1 && s.q === 0; return [
    ['2直線の交点', k === 1 ? (same ? '2直線が重なる' : '交点がない（平行）') : k === 3 ? `$\\alpha=q=${frac(al)}$` : `$\\alpha=${linear(s.p, s.q, '\\alpha')}$ より $\\alpha=${frac(al)}$`, C.min],
    [`$a_{${n}}$`, `$${eq(last).replace(/^=/, '')}$${n === 1 ? '' : k === 1 ? `（1つ前との差 $${frac(s.q)}$）` : still ? '（$\\alpha$ との差 $0$）' : `（$\\alpha$ との差 $${num(last - al, dg(last))}$、前の $${frac(s.p)}$ 倍）`}`, C.max],
    ['一般項', general(s)]]; },
  cases: s => { const { k, still } = S(s), T = ['1つの向きに離れていく', '毎回 $q$ ずつ変わる（等差数列）', '1つの向きに $\\alpha$ へ近づく', '第2項からずっと $q$', '$\\alpha$ の両側を交互に、近づく', '2つの値を交互にくり返す', '$\\alpha$ の両側を交互に、離れる'];
    return ['p>1', 'p=1', '0<p<1', 'p=0', '-1<p<0', 'p=-1', 'p<-1'].map((w, i) => ({ when: `$${w}$`, then: k === i && still ? (k === 1 ? '$q=0$ なので動かない' : '$a_1=\\alpha$ なので動かない') : T[i], on: k === i })); },
  questions: [
    { q: '$p=\\dfrac12,\\ q=2$ のまま、$a_1$ だけを $-4$ から $10$ に変える。$n$ を増やしたとき $a_n$ が近づく値は変わるだろうか。動かす前に、左の図の折れ線の進み方を指でなぞって予想しよう。', set: { sel: 'a', p: .5, q: 2, a: -4, n: 6 },
      a: '変わらない。どちらも $4$ に近づく。$a_1$ を変えても2直線は動かず、交点 $\\alpha=4$ も同じだから。$a_1=-4$ のときは下から、$a_1=10$ のときは上から近づく。', show: { sel: 'a', p: .5, q: 2, a: 10, n: 6 } },
    { q: '左の図の黄色い直角三角形は、$n$ を増やすと大きさが変わる。それでも<b>変わらないもの</b>は何だろう（「結果をかくす」を押してから、図だけで考えよう）。それが $a_n-\\alpha$ について何を表すか、説明しよう。', set: { p: .8, q: 1, a: -6, n: 3 },
      a: '縦と横の長さの比が変わらない。斜めの辺がいつも直線 $y=px+q$ の上にあり、その傾きが $p$ だから。横は $a_{n-1}-\\alpha$、縦は $a_n-\\alpha$ なので、$\\alpha$ との差は毎回 $p$ 倍になる。つまり $\\{a_n-\\alpha\\}$ は等比数列。', show: { p: .8, q: 1, a: -6, n: 6 } },
    { q: '$p=1.5,\\ q=2$ では、ほとんどの $a_1$ で項が枠の外へ出ていく。どこまで進んでも<b>枠の外へ出ない</b> $a_1$ はあるだろうか。「結果をかくす」を押してから、折れ線がどこから始まれば動かないかを図で探そう。', set: { sel: 'a', p: 1.5, q: 2, a: 1, n: 8 },
      a: '$a_1=-4$ だけ。交点 $\\alpha=-4$ から始めると差は $0$ で、何倍しても $0$ のまま。$-3.5$ のように少しでもずれると、その差が毎回 $1.5$ 倍になって離れていく。', show: { sel: 'a', p: 1.5, q: 2, a: -4, n: 8 } },
    { q: '$q=1$ のまま、$p$ を $0.8,\\ 0.9,\\ 1$ と変える。交点はどこへ動いていくだろう。$p=1$ のとき、「$\\alpha$ との差」で考える方法が使えないのはなぜだろう。', set: { p: .8, q: 1, a: -4, n: 8 },
      a: '$\\alpha=5,\\ 10$ と右上へ遠ざかり、$p=1$ では2直線が平行になって交点がなくなる。$\\alpha=\\alpha+1$ を満たす $\\alpha$ がないので、差をとる相手がない。このとき $a_{n+1}-a_n=1$ なので、等差数列として考える。', show: { p: 1, q: 1, a: -4, n: 8 } }
  ],
  explain: `<h3>折れ線は「次の項を求める」作業</h3><p>横軸の $a_1$ から直線 $y=px+q$ まで進むと、高さは $pa_1+q=a_2$。次に横へ進んで $y=x$ に着くと、その点の横の位置も $a_2$ になる。この2つの動きをくり返すと、$a_3,\\ a_4,\\ \\cdots$ が順に出てくる。</p>
<h3>交点からの差が $p$ 倍になる</h3><p>交点では $\\alpha=p\\alpha+q$ が成り立つ。漸化式から辺々を引くと、$q$ が消える。</p>
<p>$$\\begin{aligned}a_{n+1}&=pa_n+q\\\\ \\alpha&=p\\alpha+q\\end{aligned}\\ \\Rightarrow\\ a_{n+1}-\\alpha=p(a_n-\\alpha)$$</p>
<p>$p\\neq 1,\\ p\\neq 0$ のとき、$\\{a_n-\\alpha\\}$ は初項 $a_1-\\alpha$、公比 $p$ の等比数列なので</p><p>$$a_n=\\alpha+(a_1-\\alpha)p^{n-1}$$</p>
<h3>$p$ の値で動き方が決まる</h3><ul><li>$p$ の<b>符号</b>：正なら差の符号は変わらず、$\\alpha$ の片側だけを動く（階段の形）。負なら符号が毎回変わり、$\\alpha$ の両側を行き来する（うずまきの形）。</li><li>$p$ の<b>絶対値</b>：$1$ より小さいと差が縮み、$1$ より大きいと差が広がる。$p=-1$ では差の大きさが変わらず、2つの値をくり返す。</li></ul>
<h3>つまずきやすい所</h3><ul><li>$\\alpha$ は、数列の項とは限らない（$a_1\\neq\\alpha$ なら、ふつうはどの項とも違う）。$q$ を消すために使う数で、図では交点の位置にあたる。</li><li>等比数列なのは $\\{a_n\\}$ ではなく $\\{a_n-\\alpha\\}$。初項も $a_1$ ではなく $a_1-\\alpha$ になる。</li><li>$p=1$ のときは $\\alpha$ がない（$q\\neq 0$）。先に $p=1$ かどうかを確かめ、等差数列として解く。</li><li>答えを出したら $n=1,\\ 2$ を代入し、漸化式で求めた値と比べる。</li></ul>`,
  exercises: [
    { level: '基本', q: '$a_1=5,\\ a_{n+1}=3a_n-4$ で定まる数列 $\\{a_n\\}$ の一般項を求めよ。', hint: '$\\alpha=3\\alpha-4$ を解く。',
      a: '$\\alpha=2$ だから $a_{n+1}-2=3(a_n-2)$。$\\{a_n-2\\}$ は初項 $5-2=3$、公比 $3$ の等比数列なので $a_n-2=3\\cdot 3^{n-1}=3^n$。<br>よって $a_n=3^n+2$。（確かめ：$a_2=11$ で、$3\\cdot5-4=11$ と合う）' },
    { level: '基本', q: '$a_1=7$ とする。次の漸化式で定まる数列の一般項をそれぞれ求めよ。<br>(1) $a_{n+1}=a_n-3$<br>(2) $a_{n+1}=-a_n+6$', hint: '(1) は $a_n$ の係数が $1$。(2) は $-1$。',
      a: '(1) 公差 $-3$ の等差数列だから $a_n=7-3(n-1)=-3n+10$。<br>(2) $\\alpha=-\\alpha+6$ より $\\alpha=3$。$a_n-3=(7-3)\\cdot(-1)^{n-1}$ だから $a_n=3+4\\cdot(-1)^{n-1}$。$7,\\ -1,\\ 7,\\ -1,\\cdots$ とくり返す。', show: { p: -1, q: 6, a: 7, n: 6 } },
    { level: '標準', q: '$a_1=1,\\ a_{n+1}=\\dfrac13a_n+4$ とする。<br>(1) 一般項を求めよ。<br>(2) $n$ を大きくすると $a_n$ はどんな値に近づくか。また、$a_n>5.9$ となる最小の $n$ を求めよ。', hint: '(2) は、近づく値との差が $0.1$ より小さくなる所を探す。',
      a: '(1) $\\alpha=\\dfrac13\\alpha+4$ より $\\alpha=6$。$a_n-6=(1-6)\\left(\\dfrac13\\right)^{n-1}$ だから $a_n=6-5\\left(\\dfrac13\\right)^{n-1}$。<br>(2) $6$ に近づく。$a_n>5.9$ は $5\\left(\\dfrac13\\right)^{n-1}<0.1$、つまり $3^{n-1}>50$。$3^3=27,\\ 3^4=81$ だから $n-1=4$、最小の $n$ は $5$。' },
    { level: '標準', q: '数列 $\\{a_n\\}$ は $a_{n+1}=pa_n+q$（$p,q$ は定数）を満たし、$a_1=2,\\ a_2=5,\\ a_3=11$ である。$p,\\ q$ の値と一般項を求めよ。', hint: '$n=1,\\ 2$ を代入して連立方程式を作る。図では2点 $(2,5),\\ (5,11)$ を通る直線。',
      a: '$2p+q=5,\\ 5p+q=11$ より $p=2,\\ q=1$。<br>$\\alpha=2\\alpha+1$ から $\\alpha=-1$ で、$a_n+1=(2+1)\\cdot2^{n-1}$。よって $a_n=3\\cdot2^{n-1}-1$。', show: { p: 2, q: 1, a: 2, n: 3 } },
    { level: '発展', q: '池に水が $100$ L ある。毎日、昼に水の $20$％を抜き、そのあと $30$ L を加える。$n$ 日目の朝の水の量を $a_n$ L とする（$a_1=100$）。<br>(1) $a_{n+1}$ を $a_n$ で表し、一般項を求めよ。<br>(2) 朝の水の量が初めて $140$ L を超えるのは何日目か。必要なら $0.8^7\\fallingdotseq0.210,\\ 0.8^8\\fallingdotseq0.168$ を用いてよい。', hint: '$20$％を抜くと $0.8$ 倍が残る。',
      a: '(1) $a_{n+1}=0.8a_n+30$。$\\alpha=0.8\\alpha+30$ より $\\alpha=150$ だから $a_n=150-50\\cdot0.8^{n-1}$。<br>(2) $150-50\\cdot0.8^{n-1}>140$ より $0.8^{n-1}<0.2$。$0.8^7>0.2>0.8^8$ だから $n-1=8$、$9$ 日目。水の量は $150$ L に近づくが、超えることはない。' }
  ],
  thumb: { p: .6, q: 2, a: -6, n: 7 }, thumbPlot: 0
});
})();
