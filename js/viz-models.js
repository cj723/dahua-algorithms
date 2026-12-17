'use strict';
(() => {
  const {layouts:L,ink,soft,blue,mint,gold,violet,red,quiet,base,clamp,mix,split,keyFor,str}=Stage;

  L.complexity_tree=(s,c)=>{
    const skew=c.shape==='skew';
    s.frame(skew?'最坏情况：递归树退化成链':'平均情况：递归树接近平衡',c.phase);
    const {top,h,w,cx}=s;
    const branch=(x,k,i)=>{
      const y=top+(k+.5)*h/4;
      const pitch=skew?w*(1-k*.19):w/2**k;
      if(k<c.depth){
        for(const d of skew?[1]:[-1,1]){
          const nx=x+(skew?w*.09:d*pitch/4);
          s.line('edge'+i+d,x,y,nx,y+h/4,quiet);
          branch(nx,k+1,i+(d>0?'r':'l'));
        }
      }
      const v=!k?'n':skew?'n − '+k:'n/'+2**k;
      s.tile('node'+i,v,x,y,Math.min(206,pitch*.83),Math.min(41,h*.18),skew?gold:blue,k===c.depth?2:0);
    };
    branch(cx,0,'root');
  };
  L.complexity_ladder=(s,c)=>{
    s.frame('同样的数据规模，不同复杂度会拉开完全不同的距离',c.phase);
    const {top,w,h,pad}=s, dy=(h-50)/c.levels.length;
    c.levels.forEach(({order,name,weight},i)=>{
      const y=top+(i+.5)*dy,hot=i===c.active,len=w*.44*weight;
      s.text('o'+i,order,pad+w*.145,y,w*.28,Math.min(16,dy*.7),hot?gold:ink);
      s.box('b'+i,pad+w*.3+len/2,y,len,dy*.52,hot?gold:blue,hot?2:1);
      s.text('n'+i,name,pad+w*.87,y,w*.25,Math.min(14,dy*.67),hot?gold:soft);
    });
    const a=c.levels[c.active];
    s.text('ex',a.example,s.cx,s.bottom-34,w,15,gold);
    s.text('sizes','10 → '+a.n10+'      100 → '+a.n100+'      1000 → '+a.n1000,s.cx,s.bottom-12,w,14,blue);
  };
  L.space_compare=(s,c)=>{
    s.frame('额外空间会不会跟着 n 一起变大',c.phase);
    s.row('A',c.array,s.top+s.h*.2,{track:true});
    for(const [j,arr] of [c.left,c.right].entries()){
      const x=s.pad+j*s.w*.51;
      const mid=x+s.w*.245;
      s.line('arrow'+j,mid,s.cy-25,mid,s.cy+13,j?mint:violet,2,{arrow:true});
      s.row('tmp'+j,arr,s.top+s.h*.76,{x,w:s.w*.49,style:()=>[j?mint:violet,1]});
    }
  };
  L.dynamic_array=(s,c)=>{
    s.frame('偶尔扩容很贵，但摊到一串插入里很便宜',c.phase);
    const cols=Math.min(8,c.capacity);
    for(let i=0;i<c.capacity;i+=cols){
      s.row('array'+i,Array.from({length:cols},(_,j)=>c.items[i+j]??''),s.top+s.h*(i ? .53 : .27),
        {h:Math.min(46,s.h*.21),style:j=>i+j===c.items.length-1?[gold,2]:i+j<c.items.length?[blue,1]:[quiet,-1]});
    }
    s.stats('stats',[['size',c.items.length],['capacity',c.capacity,violet],['cost',c.cost,gold]],s.bottom-s.h*.15,s.w,s.cx,Math.min(59,s.h*.26));
  };
  L.halting=(s,c)=>{
    s.frame('假设万能检测器存在，然后构造一个反着来的程序',c.phase);
    const {cx,w,top,h}=s;
    const y=k=>top+h*k;
    const dx=w*.23;
    s.line('test',cx,y(.10),cx,y(.38),blue,2,{arrow:true});
    for(const j of [-1,1]){
      const hot=c.index===2+(j+1)/2||c.index>=4,color=hot?gold:blue;
      s.line('side'+j,cx,y(.39),cx+dx*j,y(.69),color,2,{arrow:true});
      s.tile('out'+j,j<0?'会停 → 死循环':'不停 → 停机',cx+dx*j,y(.78),Math.min(188,w*.42),h*.16,color,hot?2:0);
    }
    s.tile('entry',c.index>=4?'paradox(paradox)':'paradox(P)',cx,y(.10),Math.min(w*.68,235),h*.18,violet,1);
    s.tile('decide','halts(P, P)',cx,y(.4),Math.min(w*.5,180),h*.18,blue,c.index===0?2:1);
    if(c.index>3)s.line('loop',cx+dx,y(.88),cx-dx,y(.88),red,2,{bend:h*.1,arrow:true});
  };
  L.karatsuba=(s,c)=>{
    s.frame('把 4 次交叉乘法变成 3 次乘法',c.phase);
    const {w,h,top,cx}=s;
    const entries=[['ac','ac'],['sum','(a+b)(c+d)'],['bd','bd']];
    [c.x,c.y].forEach((v,i)=>{
      const x=cx+(i?1:-1)*w*.22,y=top+h*.11;
      const split=c.active.includes(i?'splitY':'splitX');
      s.line('arm'+i,x,y,x,top+h*.39,quiet);
      s.tile('factor'+i,split?(i?c.c+' | '+c.d:c.a+' | '+c.b):v,x,y,w*.36,h*.18,blue,split?2:0);
    });
    entries.forEach(([k,label],i)=>{
      const x=split(s.pad,w,3,i),active=c.active.includes(k);
      s.line('link'+i,x,top+h*.46,cx,top+h*.7,active?gold:quiet);
      s.stats(k,[[label,c.values[k]??'—',active?gold:blue]],top+h*.4,w/3,x,Math.min(60,h*.25));
    });
    s.tile('middle','ad + bc = '+(c.values.middle??'…'),cx,top+h*.69,Math.min(245,w*.72),h*.17,violet,c.active.includes('middle')?2:1);
    if(c.values.result)s.text('result',c.values.result,cx,top+h*.91,w,23,mint,750);
  };
  L.answer_search=(s,c)=>{
    s.frame('在答案空间里寻找刚刚好的临界点',c.phase);
    const {w,h,top,pad}=s, sizes=[],loads=[];
    let load=0;
    for(const v of c.weights){
      if(load+v>c.capacity){loads.push(load);load=0}
      load+=v;sizes.push(loads.length);
    }
    loads.push(load);
    s.row('cargo',c.weights,top+h*.12,{style:i=>[[blue,mint,violet][sizes[i]%3],1]});
    const x=n=>pad+18+(w-36)*(n-10)/45;
    const y=top+h*.54;
    s.line('axis',x(10),y,x(55),y,quiet,3);
    s.line('range',x(c.left),y,x(c.right),y,blue,6);
    s.dot('cap',x(c.capacity),y,7,c.days<=c.D?mint:gold);
    s.text('probe',c.capacity,x(c.capacity),y-25,36,18,gold);
    s.stats('stats',[['left',c.left],['right',c.right],['天数',c.days+' / '+c.D,c.days<=c.D?mint:gold]],s.bottom-h*.16,w,s.cx,Math.min(57,h*.26));
  };
  L.activity_selection=(s,c)=>{
    s.frame('按结束时间排序，每次选择最早结束且不冲突的活动',c.phase);
    const {pad,w,h,top}=s,dy=(h-22)/c.activities.length,x=v=>pad+34+v*(w-48)/16;
    for(let i=0;i<=16;i+=2){
      s.line('grid'+i,x(i),top+20,x(i),s.bottom,'#2e4562',1,{dash:true});
      s.text('time'+i,i,x(i),top+8,23,13,soft);
    }
    c.activities.forEach(({id,start,end},j)=>{
      const y=top+22+dy*(j+.5), hot=c.current===id;
      const color=c.selected.includes(id)?mint:hot?gold:blue;
      s.text('item'+j,id,pad+13,y,24,Math.min(15,dy*.85),hot?gold:ink);
      s.box('event'+j,(x(start)+x(end))/2,y,x(end)-x(start),dy*.68,color,color===blue?0:2,4);
    });
    s.line('limit',x(c.lastEnd),top+18,x(c.lastEnd),s.bottom,gold,2);
  };
  L.huffman=(s,c)=>{
    s.frame('反复合并当前频率最小的两个节点',c.phase);
    const {cx,h,cy,w}=s;
    s.row('heap',c.heap,cy+h*.28,{max:133,track:true,h:Math.min(48,h*.22),style:()=>[mint,1]});
    c.picked.forEach((v,i)=>{
      const x=cx+(i?1:-1)*w*.21;
      s.line('edge'+i,x,cy-h*.22,cx,cy+h*.12,gold,2,{arrow:true});
      s.tile('pick'+i,v,x,cy-h*.27,Math.min(145,w*.36),43,gold,1);
    });
    if(!c.picked.length)s.text('init',c.heap.join('   +   '),cx,cy-h*.22,w,20,blue);
  };

  function board(s,c,n,cell) {
    const isQueen=!!c.queens;
    const side=s.w>1.48*s.h;
    const size=Math.min(s.w,side?s.h-5:s.h-58,isQueen?360:450);
    const cx=side?s.pad+s.w*.29:s.cx, cy=side?s.cy:s.cy-28;
    const d=size/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const x=cx+(j-(n-1)/2)*d, y=cy+(i-(n-1)/2)*d;
      const hot=cell?.[0]===i&&cell?.[1]===j;
      const conflict=c.conflicts.some(([a,b])=>a===i&&b===j);
      const fixed=!isQueen&&c.givens[i][j];
      const queen=isQueen&&c.queens[i]===j;
      const color=conflict?red:hot?gold:queen||!isQueen&&!fixed&&c.board[i][j]?mint:blue;
      const tone=(isQueen?(i+j):Math.floor(i/3)+Math.floor(j/3))%2;
      const k='square'+i+'-'+j;
      s.box(k,x,y,d-2,d-2,color,conflict||hot?1:tone?0:-1,4);
      const value=isQueen?(queen||hot&&conflict?'♛':''):c.board[i][j]||(hot?(c.try??''):'');
      s.text(k+'v',value,x,y,d-3,Math.min(isQueen?45:24,d*.66),fixed?ink:color,650);
    }
    const x=side?s.pad+s.w*.787:s.cx,y=side?s.cy:s.bottom-26, w=side?s.w*.36:s.w;
    const stats=isQueen?[['row',s.vars.row],['solutions',c.solutions]]:[['cell',cell?cell.join(', '):'—'],['try',c.try]];
    s.stats('info',stats,y,w,x,48);
    if(isQueen&&c.mode==='diagonal'&&side){
      const placed=c.queens.map((j,i)=>[i,j]).filter(([,j])=>j>=0);
      for(const dir of [-1,1]){
        const yy=y+dir*65;
        const bits=Array.from({length:2*n-1},(_,k)=>Number(placed.some(([i,j])=>i+dir*j+(dir<0?n-1:0)===k)));
        s.row('diag'+dir,bits,yy,{x:x-w/2,w,h:28,style:(_,v)=>[v?violet:quiet,v?2:0]});
      }
    }
  }
  L.queenState=s=>{
    const {row,col,n,pos=[],solution_count}=s.vars;
    const {func,write,line,type}=s.data;
    const count=func==='print_board'?n:(row??0);
    // pos 里仍留着上一分支的列号，只有递归栈上的行和本次新放的皇后有效。
    const placing=write && (write[0]==='pos'||write[0].endsWith('_used') && s.vars[write[0]][write[1][0]]===1);
    const active=Array.from({length:n},(_,r)=>r<count+Number(!!placing)?pos[r]:-1);
    const cell=row<n && col<n?[row,col]:null;
    const conflicts=[];
    const rejected=func==='is_valid' && type==='exit' && s.vars._return===0 ||
      func==='backtrack' && type==='cond' && s.data.result && /!is_valid|col_used/.test(s.algo.source[line-1]);
    if(cell && rejected){
      for(let r=0;r<row;r++)if(active[r]===col || Math.abs(active[r]-col)===row-r)conflicts.push([r,active[r]]);
      conflicts.push(cell);
    }
    board(s,{queens:active,solutions:solution_count,conflicts},n,cell);
  };
  L.n_queens=(s,c)=>{s.frame(c.mode==='diagonal'?'列与两条对角线':'N 皇后回溯',s.vars.phase);board(s,c,c.n,c.current)};
  L.sudoku=(s,c)=>{s.frame('行、列、九宫格都合法，才能继续往下填',s.vars.phase);board(s,c,9,c.cell)};

  L.bloom_filter=(s,c)=>{
    s.frame('多个哈希函数把一个元素映射到多个 bit',s.vars.phase);
    const {w,cx,cy,h}=s,dx=w/c.size;
    s.tile('key',c.key||c.mode,cx,cy-h*.34,Math.min(w*.45,168),38,violet,1,18);
    c.hashes.forEach((v,i)=>s.line('hash'+i,cx,cy-h*.34+21,s.pad+dx*(v+.5),cy-24,gold,1.8,{arrow:true}));
    for(let i=0;i<c.size;i++){
      const x=s.pad+dx*(i+.5),set=c.bits.includes(i),hot=c.hashes.includes(i);
      s.tile('bit'+i,Number(set),x,cy,dx-2,37,hot?gold:set?mint:quiet,hot?2:set?1:0,16);
      s.text('idx'+i,i,x,cy+32,dx,13,soft);
    }
    s.text('verdict',c.verdict,cx,cy+h*.38,w,19,mint);
  };
  L.birthday=(s,c)=>{
    s.frame('任意两个人撞生日，组合数量会长得很快',s.vars.phase);
    const {w,top,h,pad}=s;
    const cols=s.small?6:8,dy=(h-65)/Math.ceil(23/cols);
    c.birthdays.forEach((v,i)=>{
      const dup=v===c.duplicateDay;
      s.tile('person'+i,v,split(pad,w,cols,i%cols),top+dy*(Math.floor(i/cols)+.5),w/cols-5,Math.min(dy-5,42),dup?gold:blue,dup?2:0,16);
    });
    s.stats('numbers',[['人数',c.people],['同一天',c.duplicateDay??'—',gold],['理论概率',(100*c.probability).toFixed(1)+'%',mint]],s.bottom-27);
  };
  L.reservoir_sampling=(s,c)=>{
    s.frame('水池容量 k='+c.k+'，当前进入概率 '+c.probability,c.phase);
    const {cx,cy,h}=s;
    const x=s.row('stream',c.stream,cy-h*.3,{style:i=>i===c.current?[gold,2]:[i<c.seen?blue:quiet,0]});
    if(c.current>=0)for(const i of c.replaced) s.line('in'+i,x(c.current),cy-h*.3+23,cx+(i-1)*Math.min(85,s.w/3),cy+h*.27-26,gold,2,{arrow:true});
    s.row('pool',c.reservoir,cy+h*.27,{max:85,h:46,style:i=>[c.replaced.includes(i)?gold:mint,1]});
  };
  L.monte_carlo=(s,c)=>{
    const preview=s.data.type==='preview';
    if(!preview)s.frame('四分之一圆内的点占比约为 π / 4',s.vars.phase);
    const side=!preview && s.w>s.h*1.4,size=preview?Math.min(s.w,s.h)-8:Math.min(side?s.w*.57:s.w,s.h-(side?8:68));
    const x=side?s.pad+s.w*.30:s.cx,y=side||preview?s.cy:s.cy-32;
    s.box('area',x,y,size,size,quiet,-1,1);
    const origin=x-size/2, floor=y+size/2;
    const point=a=>[origin+size*Math.sin(a),floor-size*Math.cos(a)];
    for(let i=0;i<50;i++)s.line('arc'+i,...point(i*Math.PI/100),...point((i+1)*Math.PI/100),blue);
    if(preview)return;
    c.points.forEach(([a,b,inside],i)=>s.dot('p'+i,origin+a*size,floor-b*size,4,inside?mint:gold));
    const items=[['圆内',c.inside,mint],['样本',c.samples],['π ≈',c.pi,gold]];
    if(side)items.forEach((e,i)=>s.stats('stat'+i,[e],s.cy+(i-1)*s.h*.31,s.w*.32,s.pad+s.w*.8));
    else s.stats('stat',items,s.bottom-27);
  };
  L.lz77=(s,c)=>{
    s.frame('用“已经出现过的位置 + 长度”代替重复片段',c.phase);
    const pos=s.row('letter',c.text,s.cy-8,{style:i=>i>=c.pos && i<c.pos+Math.max(1,c.matchLen)?[gold,2]:i>=c.matchStart&&i<c.matchStart+c.matchLen?[mint,1]:[blue,0]});
    if(c.matchLen)s.line('back',pos(c.pos),s.cy-30,pos(c.matchStart),s.cy-30,mint,2,{arrow:true,bend:-s.h*.19});
    s.text('offset','offset = '+c.offset+'     length = '+c.matchLen,s.cx,s.cy+33,s.w,16,soft);
    s.row('token',c.tokens,s.bottom-23,{max:100,h:34,style:()=>[violet,1]});
  };
  L.gradient=(s,c)=>{
    s.frame('沿着负梯度，一步步靠近函数最低点',c.note||s.vars.phase);
    const x=v=>s.pad+8+(s.w-16)*v/6,y=v=>s.bottom-77-(s.h-92)*(v-3)**2/9;
    s.line('axis',x(0),y(3),x(6),y(3),quiet,1);
    for(let i=0;i<80;i++)s.line('curve'+i,x(i*.075),y(i*.075),x((i+1)*.075),y((i+1)*.075),blue,2.5);
    const paths=c.paths||[{color:gold,trail:c.trail}];
    paths.forEach(({trail,color,label},j)=>{
      if(label)s.text('label'+j,label,s.cx,s.top+16+j*21,s.w*.6,15,color);
      trail.forEach((v,i)=>{
        if(i)s.line('step'+j+'-'+i,x(trail[i-1]),y(trail[i-1]),x(v),y(v),color,1.7,{dash:true});
        s.dot('sample'+j+'-'+i,x(v),y(v),3,color);
      });
      const last=trail.at(-1);
      s.dot('cursor'+j,x(last),y(last),8,color);
    });
    s.stats('stat',[['x',c.x],['gradient',Number(c.gradient.toFixed(3)),gold],['loss',Number(c.loss.toFixed(3)),mint]],s.bottom-27);
  };
  L.convex_hull=(s,c)=>{
    s.frame('Graham 扫描求凸包',s.vars.phase);
    const scale=Math.min((s.w-42)/356,(s.h-66)/202);
    const pts=c.points.map(([x,y])=>[s.cx+(x-268)*scale,s.cy-16+(y-181)*scale]);
    const path=c.hullEdges.length?c.hullEdges:c.stack.slice(1).map((v,i)=>[c.stack[i],v]);
    path.forEach(([a,b])=>s.line('edge'+a+'-'+b,...pts[a],...pts[b],mint,2.7));
    pts.forEach(([x,y],i)=>{
      const color=c.current===i?gold:c.popped.includes(i)?red:c.stack.includes(i)?mint:blue;
      s.tile('p'+i,i,x,y,24,24,color,c.current===i?2:1,13);
    });
    s.text('stack','stack   [ '+c.stack.join('   ')+' ]',s.cx,s.bottom-14,s.w,15,mint);
  };
  L.euclid=(s,c)=>{
    s.frame('gcd(a,b) = gcd(b, a % b)',c.done?'最大公约数是 '+c.a:'把 b 和余数向左推进，数字会迅速变小');
    s.text('formula',c.expr,s.cx,s.cy-s.h*.31,s.w,25,c.done?mint:ink);
    const dx=s.w/c.a,count=c.b?Math.floor(c.a/c.b):1;
    for(let i=0;i<count;i++){
      const len=dx*(c.b||c.a);
      s.tile('part'+i,c.b||c.a,s.pad+len*(i+.5),s.cy,len-4,49,c.done?mint:blue,c.done?2:1,19);
    }
    if(c.r)s.box('rest',s.pad+s.w-dx*c.r/2,s.cy,dx*c.r,49, gold,2);
    s.stats('stat',[['a',c.a],['b',c.b,mint],['a % b',c.b?c.r:'—',gold]],s.cy+s.h*.33);
  };
})();
