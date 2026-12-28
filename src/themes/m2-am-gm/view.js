(() => {
  const { C, prog, sqrtTex } = MA, M = MA.math['m2-am-gm'];
  const section = s => M.section(s.a,10-s.a);
  const steps = s => [
    '長さ $a,b$ の線分を $\\mathrm{H}$ でつなぎ、全体を直径とする半円をかく。中心を $\\mathrm{O}$ とする。',
    '$\\mathrm{H}$ から垂線を引き、半円との交点を $\\mathrm{P}$ とする。高さを $h$ とおく。',
    '半径を回して $\\mathrm{P}$ に合わせる。半径 $r=\\dfrac{a+b}{2}$ が相加平均。',
    s.a===5 ? '$\\mathrm{H}$ と $\\mathrm{O}$ が重なり、$h=r$。このときも $h^2=r^2-\\mathrm{OH}^2$ が成り立つ。'
      : '直角三角形 $\\mathrm{OHP}$ で $h^2=r^2-\\mathrm{OH}^2$。分点と中点の距離は $\\mathrm{OH}=|a-r|$。',
    '$h^2=r^2-(a-r)^2=a(2r-a)=ab$。したがって高さ $h=\\sqrt{ab}$ が相乗平均。',
    '半径を真上に向けて比べると、高さは半径以下。等しくなるのは $\\mathrm{OH}=0$、つまり $a=b$ のときだけ。'
  ];
  function draw(g,s) {
    const {radius:r,height:h,equal,angle} = section(s);
    const A=[0,0], B=[2*r,0], O=[r,0], H=[s.a,0], P=[s.a,h];
    const u=prog(s.st,1), v=prog(s.st,2), w=prog(s.st,3);
    const turn=prog(s.st,5,0,.72), guide=prog(s.st,5,.72,1);
    const R=M.endpoint(r,angle+(Math.PI/2-angle)*turn,v);
    g.arc(O,r,0,Math.PI,{color:C.gray,w:2.5});
    if (!equal && w>0) g.poly([O,H,P],{fill:C.main,fop:.11*w*(1-turn),color:'none'});
    g.seg(A,H,{color:C.ink,w:3}).seg(H,B,{color:C.ink,w:3});
    if (w>0 && !equal) g.seg(O,H,{color:C.sub,w:5,op:w*(1-turn)});
    if (guide>0 && !equal) g.seg(P,[s.a+(r-s.a)*guide,h],{color:C.min,dash:true,w:2});
    if (u>0) {
      g.seg(H,[s.a,h*u],{color:C.min,w:3+2*prog(s.st,4)});
      if (u===1) {
        g.angle(H,P,s.a<=r ? B : A,{right:true,r:19,color:C.min});
        g.pt(...P,{r:6,color:C.min,label:'P',keep:true,dir:'n'});
      }
    }
    if (v>0) {
      g.seg(O,R,{color:C.max,w:4.5});
      if (v<1) g.pt(...R,{r:6,color:C.max});
    }
    if (equal && v===1) g.seg(H,P,{color:C.min,w:4.5,dash:true});
    const vertex = (p,label,dir,color) => g.pt(...p,{label,dir,keep:true,color,r:5.5});
    vertex(A,'A','w',C.ink);
    vertex(B,'B','e',C.ink);
    if (!equal) vertex(O,'O','s',C.max);
    g.pt(...H,{r:5.5,color:C.min});
    g.text(...H,equal?'O=H':'H',{fixed:true,dy:20+.48*g.fs,color:C.min});
    const edge = {from:P,bold:true,gap:22+g.fs*1.1};
    g.side(A,H,'a',edge).side(H,B,'b',edge);
    if (u===1 && !equal) g.side(H,P,'h',{from:O,color:C.min,bold:true});
    if (v===1 && !equal) g.side(O,R,'r',{from:H,color:C.max,bold:true});
    if (equal && u===1) g.side(H,P,v===1?'h=r':'h',{from:B,color:C.min,bold:true});
  }
  MA.define({
    id:'m2-am-gm', subject:'2', unit:'式と証明', title:'相加平均と相乗平均',
    lead:'半円の半径と高さを使って、二つの平均の大小と等号の成立条件を証明する。',
    problem:'正の数 $a,b$ の相加平均 $\\dfrac{a+b}{2}$ と相乗平均 $\\sqrt{ab}$ の大小を比べ、等しくなる条件を求めよ。',
    vary:'$a+b=10$ に固定し、$a$（左端から分点まで）を $1$ から $9$ まで',
    params:[
      { key:'a',label:'$a$',min:1,max:9,step:1,init:2,marks:[1,5,9] },
      { key:'st',type:'step',init:0,ms:1400,steps }
    ],
    plots:[{ ratio:.8, view:{x:[-1.1,11.1],y:[-2.2,6.1],equal:true,pad:[8,8,8,8]},draw,
      handles:s=>[{ x:s.a,y:0,name:'分点 H',move:x=>({a:x}) }] }],
    thumb:{st:4},
    table(s,on) {
      const b=10-s.a, {radius,equal}=section(s);
      return {title:`$a=${s.a},\\ b=${b}$`,head:['平均','値'],rows:[
        ['相加平均',{calc:'arithmetic',label:'$\\dfrac{a+b}{2}$',value:`$${radius}$`}],
        ['相乗平均',{calc:'geometric',label:'$\\sqrt{ab}$',value:`$${sqrtTex(s.a*b)}$`}]
      ],note:on('arithmetic') && on('geometric') ? (equal?'分点は中央。二つの平均は等しい。':'分点は中央から離れ、相乗平均のほうが小さい。') : ''};
    },
    points:[
      '$a,b>0$ のとき $\\dfrac{a+b}{2}\\geqq\\sqrt{ab}$。等号成立は $a=b$ のときに限る。',
      '和が一定なら積は $a=b$ で最大。積が一定なら和は $a=b$ で最小。'
    ],
    exercises:[
      {level:'基本',q:'$4$ と $36$ の相加平均と相乗平均を求めよ。',hint:'和の半分と、積の正の平方根を求める。',
        a:'相加平均は $\\dfrac{4+36}{2}=20$、相乗平均は $\\sqrt{4\\times36}=12$。'},
      {level:'基本',q:'正の数 $a,b$ が $a+b=24$ を満たすとき、$ab$ の最大値を求めよ。',hint:'相乗平均の上限を求める。',
        a:'$\\sqrt{ab}\\leqq12$ より $ab\\leqq144$。$a=b=12$ のとき最大値 $144$。'},
      {level:'標準',q:'$x>0$ のとき $x+\\dfrac{49}{x}$ の最小値を求めよ。',hint:'二つの項の積は一定。',
        a:'和は $2\\sqrt{49}=14$ 以上。$x=\\dfrac{49}{x}$ を満たす $x=7$ で最小値 $14$。'},
      {level:'発展',q:'正の数 $x,y$ が $2x+3y=30$ を満たすとき、$xy$ の最大値とそのときの $x,y$ を求めよ。',
        hint:'平均をとる二数を $2x,3y$ とする。',
        a:'$\\sqrt{6xy}\\leqq15$ より $xy\\leqq\\dfrac{75}{2}$。$2x=3y=15$、すなわち $x=\\dfrac{15}{2},y=5$ で最大値 $\\dfrac{75}{2}$。'}
    ]
  });
})();
