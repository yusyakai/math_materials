(() => {
  const { C,prog }=MA, M=MA.math['mB-induction'];
  const steps=[
    '実線の正方形は $k^2$ マス。破線の枠を埋めるには、あと何マス必要だろうか。',
    '出発点を確かめる。$n=4$ では $2^4=4^2$ だが、$n=5$ では $2^5=32>25=5^2$。',
    'ある整数 $k\\geqq5$ で $2^k>k^2$ と仮定する。両辺を2倍すると $2^{k+1}>2k^2$。正方形が2枚使える。',
    '2枚目の上の1行、$k$ マスを移し、1枚目の上辺に並べる。',
    '残った左端の1列は $k-1$ マス。これを1枚目の右辺に移す。',
    '右上の残り2マスを埋める。追加したのは $k+(k-1)+2=2k+1$ マス。',
    '2枚目の余りは $k^2-(2k+1)=(k-1)^2-2$。$k\\geqq5$ なら $(k-1)^2-2\\geqq16-2>0$。',
    'よって $2^{k+1}>2k^2>(k+1)^2$。初めの確認と合わせ、数学的帰納法によりすべての整数 $n\\geqq5$ で成り立つ。'
  ];
  function draw(g,s) {
    const {k,st}=s, x=M.start(k), u=prog(st,2), offset=x*(1-u)/2;
    const colors=[C.min,C.sub,C.max], parts=M.pieces(k);
    function block(a,b,w,h,color,opacity) {
      g.rect(a,b,w,h,{color,w:2.5,fill:color,fop:opacity});
      for (let i=1; i<w; i++) g.seg([a+i,b],[a+i,b+h],{color,w:1,op:.55});
      for (let j=1; j<h; j++) g.seg([a,b+j],[a+w,b+j],{color,w:1,op:.55});
    }
    g.rect(offset,0,k+1,k+1,{color:C.ink,dash:true,w:2.4});
    block(offset,0,k,k,C.main,.14);
    const label={fixed:true,bold:true,dy:g.fs,color:C.main};
    g.text(offset+k/2,0,'k',label);
    g.text(offset+(k+1)/2,k+1,'k+1',{...label,dy:-g.fs,color:C.ink});
    if (u===1) {
      // 右の正方形を、動く3部品と動かない2長方形に分けて描く。
      g.rect(x,0,k,k,{color:C.gray,dash:true,w:2});
      const spare=st>5 ? C.accent : C.main;
      // まだ移していない分は、切れ目を出さずに外側の輪郭だけを太くする。
      const cells=(a,b,w,h)=>{
        for (let i=0; i<w; i++) for (let j=0; j<h; j++) g.rect(a+i,b+j,1,1,{color:spare,w:1,op:.55,fill:spare,fop:.15});
      };
      const rest=M.rest(k,st);
      cells(x+2,0,k-2,k-1);
      cells(x+1,0,1,k-3);
      parts.forEach((part,i)=>{ if (st<=i+2) cells(...part.path[0],part.w,part.h); });
      g.poly(rest,{color:spare,w:2.5});
      g.text(x+k/2,0,'k',label);
      parts.forEach((part,i)=>{
        if (st>i+2) block(...M.position(part,prog(st,i+3)),part.w,part.h,colors[i],.36);
      });
    } else if (u>0) {
      block(x-offset,0,k,k,C.main,.1);
    }
  }
  MA.define({
    id:'mB-induction',subject:'B',unit:'数列',title:'数学的帰納法と不等式',
    lead:'一辺を1だけ伸ばすのに必要なマスを移し、帰納法の仮定から次の不等式を導く。',
    problem:'すべての整数 $n\\geqq5$ について $2^n>n^2$ が成り立つことを、数学的帰納法で証明せよ。',
    vary:'$k$（帰納法で仮定を置く整数、正方形の一辺）を $5$ から $10$ まで',
    params:[
      {key:'k',label:'$k$',min:5,max:10,step:1,init:7,marks:[5,10]},
      {key:'st',type:'step',init:0,ms:i=>i===5 ? 2100 : 1400,steps}
    ],
    plots:[{ratio:.8,view:({k,st})=>{
      const x=M.start(k), offset=x*(1-prog(st,2))/2;
      return {x:[offset-.5,x+k-offset+1.5],y:[-1.45,k+2.55],equal:true,pad:[10,10,10,10]};
    },draw}],
    thumb:{st:5},
    table(s,on) {
      if (s.st<2) return;
      const r=M.compare(s.k);
      return {head:['マスの数','計算'],rows:[
        ['2枚分',{calc:'double',label:'$2k^2$',value:`$${r.double}$`}],
        ['破線の枠内',{calc:'next',label:'$(k+1)^2$',value:`$${r.next}$`}]
      ],note:on('double') && on('next') ? `差は $${r.double}-${r.next}=${r.spare}$ マス` : ''};
    },
    points:[
      '最初の整数で成立することと、$k$ での成立から $k+1$ での成立を導くことの両方が必要。',
      '仮定 $2^k>k^2$ から $2^{k+1}>2k^2$。さらに $2k^2$ と $(k+1)^2$ を比べる。',
      '図で確かめた例を、$k\\geqq5$ で常に成り立つ式にする。'
    ],
    exercises:[
      {level:'基本',q:'$3^n>2n+1$ を $n=1,2$ で調べ、成立するほうを答えよ。',hint:'等号のときは含まない。',
        a:'$n=1$ では $3=3$。$n=2$ では $9>5$ だから、$n=2$ だけ。'},
      {level:'基本',q:'整数 $n\\geqq1$ で $2^n\\geqq n+1$ を数学的帰納法で示せ。',hint:'仮定の両辺を2倍する。',
        a:'$n=1$ では $2=2$。$k\\geqq1$ で $2^k\\geqq k+1$ とすると $2^{k+1}\\geqq2k+2\\geqq k+2$。よって成立。'},
      {level:'標準',q:'整数 $n\\geqq4$ で $n!>2^n$ を数学的帰納法で示せ。',hint:'$k!$ に掛ける数と $2$ を比べる。',
        a:'$4!=24>16$。$k\\geqq4$ で $k!>2^k$ とすると、$(k+1)!>(k+1)2^k>2^{k+1}$。よって成立。'},
      {level:'発展',q:'整数 $n\\geqq10$ で $2^n>n^3$ を数学的帰納法で示せ。',hint:'$\\dfrac{k+1}{k}$ の上限を求める。',
        a:'$2^{10}=1024>1000$。$k\\geqq10$ で $2^k>k^3$ とする。$\\left(1+\\dfrac1k\\right)^3\\leqq\\left(\\dfrac{11}{10}\\right)^3<2$ より、$(k+1)^3<2k^3<2^{k+1}$。よって成立。'}
    ]
  });
})();
