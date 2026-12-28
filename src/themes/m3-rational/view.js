(() => {
  const { C, prog } = MA, M = MA.math['m3-rational'];
  const steps = s => {
    const { hole, sign } = M.solve(s.a);
    return [
      '分母が $0$ になる $x=1$ は、どんな $a$ でも定義域から除く。',
      '分子を $2(x-1)+(a+2)$ と書けば、${y=2+\\frac{a+2}{x-1}}$。$x=2$ の青い点の高さは $2+(a+2)$。',
      hole ? '分子も $2(x-1)$。約分すると $y=2$ だが、$(1,2)$ は白丸のまま。'
        : '$|x-1|$ が大きいほど、$|y-2|$ は小さい。左右の遠くで直線 $y=2$ に近づく。',
      hole ? '$x$ が $1$ に近づいても高さは $2$。縦の漸近線はない。'
        : '$x$ が左右から $1$ に近づくと $|y-2|$ は限りなく大きくなる。縦の漸近線は $x=1$。',
      hole ? '直線 $y=2$ から点 $(1,2)$ を除いた図になる。'
        : `$(x-1)(y-2)=a+2$。積が${sign > 0 ? '正なので、$(1,2)$ から右上と左下' : '負なので、$(1,2)$ から右下と左上'}に枝がある。`
    ];
  };

  function draw(g, s) {
    const { k, hole } = M.solve(s.a);
    const h = prog(s.st, 2), v = prog(s.st, 3), last = prog(s.st, 4);
    g.axes({ xticks: false, yticks: false, origin: false, y: '' });
    g.text(0, g.y1, 'y', { fixed: true, dy: -g.fs });
    if (h && !hole) g.hline(2, { color: C.min, w: 2.5, dash: true, op: h });
    if (v && !hole) g.vline(1, { color: C.max, w: 2.5, dash: true, op: v });
    if (hole) {
      g.hline(2, { color: C.main, w: 4 }).pt(1, 2, { open: true, color: C.main, r: 8 });
    } else {
      for (const side of [-1, 1]) {
        // 各枝を別々に描き、分母が 0 の所を線でつながない。
        g.param(t => M.point(k, side * Math.exp(t)), {
          from: Math.log(Math.abs(k) / 5), to: Math.log(6), color: C.main, w: 4, n: 120
        });
        const offset = side * Math.sqrt(Math.abs(k));
        if (last) {
          const [x, y] = M.point(k, offset);
          g.rect(Math.min(1, x), Math.min(2, y), Math.abs(offset), Math.abs(y - 2),
            { color: C.sub, fill: C.sub, fop: .13 * last, op: last, w: 2 });
        }
        if (h) {
          const d = 1 + 4.6 * h;
          g.pt(...M.point(k, side*d), { color: C.min, r: 6 });
        }
        if (v) {
          const d = Math.abs(k) / (Math.abs(k) + (4.7 - Math.abs(k)) * v);
          g.pt(...M.point(k, side*d), { color: C.max, r: 6 });
        }
      }
    }
    if (s.st === 1) g.pt(2, 2+k, { color: C.main, r: 7 });
    if (h === 1) g.text(g.x1, 2, 'y=2', { fixed: true, anchor: 'l', dx: 6, color: hole ? C.main : C.min, bold: true });
    if (v === 1 && !hole) g.text(1, g.y1, 'x=1', { fixed: true, dy: -g.fs, color: C.max, bold: true });
  }

  MA.define({
    id: 'm3-rational', subject: '3', unit: '関数', title: '分数関数と漸近線',
    lead: '分子の定数を変え、双曲線の枝が入れ替わる境目でグラフがどうなるかを調べる。',
    problem: '実数 $a$ に対し、$y=\\dfrac{2x+a}{x-1}$ のグラフをかけ。双曲線になるとき、その漸近線を求めよ。',
    vary: '$a$（分子の定数項）を $-6$ から $2$ まで',
    params: [
      { key: 'a', label: '$a$', min: -6, max: 2, step: 1, init: 1, marks: [-6, -2, 2] },
      { key: 'st', type: 'step', init: 0, ms: 1500, steps }
    ],
    plots: [{ ratio: .84, view: (s, w) => ({ x: [-5,7], y: [-3,7], pad: [36,w > 500 ? 85 : 52,18,16] }), draw }],
    thumb: { st: 4 },
    readout(s) {
      const { k, hole } = M.solve(s.a);
      if (s.st < 1) return [];
      const rows = [['変形', hole ? '$y=2\\ (x\\ne 1)$' : `$y=2${k < 0 ? '-' : '+'}\\dfrac{${Math.abs(k)}}{x-1}$`]];
      if (s.st >= 3) rows.push(hole ? ['除く点', '$(1,2)$', C.max] : ['漸近線', '$x=1,\\ y=2$', C.min]);
      return rows;
    },
    cases: s => s.st < 4 ? { groups: [] } : [
      { when: '$a<-2$', then: '右下と左上', on: s.a < -2 },
      { when: '$a=-2$', then: '直線から1点を除く', on: s.a === -2 },
      { when: '$a>-2$', then: '右上と左下', on: s.a > -2 }
    ],
    points: [
      '$y=q+\\dfrac{k}{x-p}$ は $k\\ne0$ なら漸近線が $x=p,\\ y=q$ の双曲線。',
      '$(x-p)(y-q)=k$ の符号で、中心 $(p,q)$ から見た枝の位置が決まる。',
      '約分で分母が消えても、もとの分母が $0$ になる値は除く。'
    ],
    exercises: [
      { level: '基本', q: '$y=\\dfrac{3x-1}{x+2}$ の漸近線を求めよ。', hint: '$3x-1$ から $3(x+2)$ を引く。',
        a: '$y=3-\\dfrac{7}{x+2}$ より、$x=-2,\\ y=3$。' },
      { level: '基本', q: '$y=\\dfrac{6-2x}{x-3}$ のグラフをかけ。', hint: '約分の前に定義域を確かめる。',
        a: '$6-2x=-2(x-3)$ なので、直線 $y=-2$ から点 $(3,-2)$ を除く。' },
      { level: '標準', q: '$y=\\dfrac{2x+b}{x-3}$ が点 $(5,4)$ を通るとき、$b$ と双曲線の中心を求めよ。',
        hint: '点を代入してから分子を分ける。', a: '$10+b=8$ より $b=-2$。$y=2+\\dfrac{4}{x-3}$ なので中心は $(3,2)$。' },
      { level: '発展', q: '$y=\\dfrac{x+2}{x-2}$ と $y=x-1$ の交点を求めよ。', hint: '$x\\ne2$ のもとで両辺に $x-2$ をかける。',
        a: '$x+2=(x-1)(x-2)$ より $x(x-4)=0$。いずれも定義域に入る。交点は $(0,-1),(4,3)$。' }
    ]
  });
})();
