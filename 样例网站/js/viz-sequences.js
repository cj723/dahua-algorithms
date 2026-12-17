'use strict';
(() => {
  const {layouts:L,ink,soft,blue,mint,gold,violet,red,quiet,base,clamp,mix,split,keyFor,str}=Stage;

  // 高斯配对。每组连线占据独立的嵌套轨道，等式与轨道分区。
  L.sum_demo=(s,c)=>{
    const pairs=c.mode==='formula', n=c.n, count=n/2, p=c.progress;
    s.frame(pairs?'首尾配对，一次看清结构':'一个一个加，规模越大步骤越多',s.vars.phase);
    const {cx,w,h,top,small}=s;
    const side=pairs && !small, chartW=side?w*.59:w, center=side?s.pad+chartW/2:cx;
    const pitch=Math.min(chartW/(n+.35),h*.32,86);
    const eqX=side?s.pad+w*.818:cx;
    const eqW=side?Math.min(260,w*.34):w;
    const tight=pairs && small && h<285;
    const plotH=pairs?h-(side?0:tight?87:102):h-66;
    const zero=top+plotH*(pairs?(tight ? .50 : .60):.80);
    const dy=Math.min((zero-top-4)/n,pitch*.69);
    const track=zero+(tight?27:36), depth=top+plotH-track-5;
    const x=i=>center+pitch*(i-(n+1)/2);
    const palette=[blue,violet,gold];
    for(let i=1;i<=n;i++){
      const group=Math.min(i,n+1-i);
      const lit=pairs?group<=p:i<=p;
      const color=pairs?palette[group-1]:i===p?gold:mint;
      for(let k=0;k<i;k++){
        const y=zero-(k+.5)*dy;
        s.box('block'+i+'-'+k,x(i),y,pitch*.79,dy*.85,lit?color:blue,lit?2:0,6);
      }
      s.text('num'+i,i,x(i),zero+(tight?13:17),pitch,tight?15:19,lit?color:ink,700);
    }
    if(!pairs){
      s.tile('sum','sum = '+c.sum,cx,s.bottom-32,Math.min(w,235),52,gold,1,25);
      return;
    }
    const gap=Math.min(57,h*.205);
    if(side) s.line('divider',s.pad+w*.621,top+10,s.pad+w*.621,s.bottom-10,'#304462',1);
    for(let i=1;i<=count;i++){
      const to=n+1-i, color=palette[i-1], on=i<=p;
      if(on) {
        s.line('pair'+i,x(i),track,x(to),track,color,2.5,{bend:depth*(count+1-i)/count});
        for(const j of [i,to]) s.dot('anchor'+j,x(j),track,3.5,color);
      }
      const tx=side?eqX:split(s.pad,w,count,i-1);
      const ty=side?s.cy+(i-2.65)*gap:s.bottom-(tight?64:76);
      const tw=side?eqW:w/count-5;
      s.tile('pairEq'+i,on?i+' + '+to+' = '+(n+1):i+' + '+to,tx,ty,tw,side?gap*.80:tight?31:36,on?color:quiet,on?1:-1,side?20:15);
    }
    const final=s.data.step===s.algo.steps.length-1;
    const expr=final?n+' × '+(n+1)+' ÷ 2 = '+c.sum:p?p+' × '+(n+1)+' = '+c.sum:'1 + 2 + … + '+n;
    s.tile('formula',expr,eqX,side?s.cy+gap*1.62:s.bottom-(tight?21:24),side?eqW:Math.min(w,240),side?gap:tight?37:44,mint,final?2:1,side?24:21);
  };

  const hints={
    linear_search:'从左到右逐个检查，命中就停',bubble:'相邻比较，大数一轮轮沉到右侧',
    bubble_opt:'一整轮没有交换，说明已经有序',selection:'每轮找出未排序区最小值，放到左侧',
    shell:'先按大间隔粗调，再按小间隔细调',heap:'堆顶最大值不断换到右侧已排序区',
    quick:'选 pivot 分区，让基准值一次次归位',quick_engineered:'三数取中、尾递归优化、堆排兜底和插入排序收尾',
    reverse:'左右指针向中间交换，额外变量数量不变',binary:'有序数组中每次排除一半',
    binary_first:'命中后继续往左找第一个',binary_last:'命中后继续往右找最后一个',
    rotated:'先判断哪一半有序，再保留目标所在半边',interpolation:'按数值比例估算目标位置',
    fibonacci:'用斐波那契比例切分搜索区间',insertion:'插入排序'
  };
  const entries=(vars,classes)=>Object.entries(vars).filter(([k,v])=>k!=='phase' && typeof v!=='object' && classes[k]?.category!=='hidden');
  function metrics(s,skip=[],limit=4) {
    return entries(s.vars,s.data.var_classes).filter(([k,v])=>!skip.includes(k) && str(v).length<17)
      .slice(0,limit).map(([k,v])=>[k,v,s.old[k]!==v?gold:blue]);
  }

  // 让相同数字按出现次序匹配，交换时图元随值移动，下标保持固定。
  function bars(s,c,stats,trace=false) {
    const {w,cx,top,h}=s, arr=c.values;
    const n=arr.length, pitch=Math.min(w/n,93), x=i=>cx+pitch*(i-(n-1)/2);
    const max=Math.max(1,...arr.map(Math.abs));
    const header=stats.length?Math.min(h*.22,58):0;
    if(header) s.stats('vars',stats,top+header/2,w,cx,header);
    const range=c.range?.length===2?c.range:null;
    const legend=trace?[]:[['比较 / 当前',gold],['已确定',mint]];
    if(c.mode==='selection')legend.push(['当前最小',violet]);
    if(c.pivotIdx!=null)legend.push(['pivot',violet]);
    if(range && !trace)legend.push(['当前区间',blue]);
    const step=Math.min(w/legend.length,118);
    legend.forEach(([name,color],i)=>{
      const mid=cx+step*(i-(legend.length-1)/2);
      s.dot('lg'+i,mid-step*.36,s.bottom-11,4,color);
      s.text('legend'+i,name,mid+7,s.bottom-11,step*.75,14,soft,500);
    });
    const baseline=s.bottom-(trace?(range?45:32):range?68:55);
    const room=baseline-top-header-20;
    const pointers=['i','j','mid','left','right','lo','hi','minIdx','pivotIdx','k'];
    if(range){
      const l=x(range[0])-pitch*.39,r=x(range[1])+pitch*.39, y=baseline+34;
      s.line('range',l,y,r,y,blue,2);
      s.dot('low',l,y,3);s.dot('high',r,y,3);
    }
    const v=s.vars;
    const indices=!trace ? c.compare||[] : s.data.write ? s.data.write[1] :
      s.data.func==='bubble_sort' && v.j!=null ? [v.j,v.j+1] :
      v.mid!=null ? [v.mid] : pointers.map(k=>v[k]).filter(Number.isInteger);
    const oldArr=s.old.concept?.values||[];
    arr.forEach((v,i)=>{
      const key='bar'+keyFor(arr,i);
      const selected=i===c.current || indices.includes(i);
      const outside=range && (i<range[0]||i>range[1]);
      const color=c.sorted?.includes(i) || (c.found&&i===c.current)?mint:
        i===c.minIdx||i===c.pivotIdx?violet:selected?gold:
        outside||c.visited?.includes(i)?quiet:c.leftZone?.includes(i)?mint:blue;
      const ht=arr.some(a=>a<0)?Math.min(65,room*.71):Math.max(31,(room-33)*Math.abs(v)/max+29);
      const bw=Math.min(70,pitch*.80);
      const lift=oldArr[i]===undefined || v>oldArr[i] ? -15 : 10;
      const movement={travel:true,bar:true,lift};
      s.box(key,x(i),baseline-ht/2,bw,ht,color,selected||color===mint||color===violet?2:outside?0:1,Math.min(bw*.18,9),movement);
      if(selected && !trace){
        // 比较指示符跟着下标移动，便于看清本次比较从哪个位置移到哪里。
        const j=indices.indexOf(i);
        s.line('pointer'+j,x(i),baseline-ht-16,x(i),baseline-ht-5,color,2,{arrow:true});
      }
      s.text(key+'v',v,x(i),baseline-ht+Math.min(ht/2,21),bw-2,Math.min(21,pitch*.52),selected||color===mint||color===violet?base:ink,700,{...movement,barLabel:true});
      s.text('index'+i,i,x(i),baseline+16,pitch,14,selected?gold:soft);
    });
  }
  L.array_process=(s,c)=>{
    const title=s.algo.title;
    const hint=title.includes('滑动窗口')?'窗口和 ≥ 7':title.includes('双指针')?c.title:hints[c.mode]||c.title;
    s.frame(hint,c.phase);
    const stats=metrics(s,['compare','range','array','target'],3);
    if(c.target!=null) stats.unshift(['目标',c.target,mint]);
    bars(s,c,stats);
  };

  function matrix(s,c,extra='') {
    const {w,h,cx,top}=s;
    const rows=c.grid.length,cols=Math.max(...c.grid.map(row=>row.length));
    const formula=c.formula||extra, badges=c.badges||[];
    const labels=c.rowLabels||[],left=labels.length?Math.min(s.small?56:85,Math.max(...labels.map(t=>str(t).length))*15+10):0;
    const dx=Math.min((w-left)/cols,88);
    const dy=Math.min((h-24-(formula?39:0)-(badges.length?34:0))/rows,54);
    const start=top+(h-(formula?39:0)-(badges.length?34:0)-dy*rows-22)/2;
    const x=j=>cx+left/2+(j-(cols-1)/2)*dx;
    for(let j=0;j<cols;j++)s.text('col'+j,c.colLabels?.[j]??j,x(j),start+9,dx-2,15,soft);
    c.grid.forEach((row,i)=>{
      const y=start+22+dy*(i+.5);
      if(labels.length)s.text('row'+i,labels[i],x(0)-(dx+left)/2,y,left-6,14,soft);
      row.forEach((v,j)=>{
        const on=c.active?.[0]===i&&c.active?.[1]===j;
        const ref=c.refs?.some(([r,k])=>r===i&&k===j);
        s.tile('cell'+i+'-'+j,v??'',x(j),y,dx-3,dy-3,on?gold:ref?mint:v===''||v==null?quiet:blue,on?2:ref?1:0,18);
      });
    });
    if(formula)s.text('formula',formula,cx,s.bottom-(badges.length?52:19),w,18,mint,650);
    if(badges.length)s.row('badge',badges,s.bottom-16,{max:248,h:29,size:14,style:()=>[violet,1]});
  }
  L.dp_table=(s,c)=>{
    s.frame(c.subtitle,c.caption||s.vars.phase);
    matrix(s,c);
  };
  L.dp_rolling=(s,c)=>{
    s.frame(c.subtitle,s.vars.phase||c.caption);
    const {w,cx,h,top}=s;
    const label=c.valueLabel||(c.mode==='coin'?'硬币':c.mode==='stock'?'价格':'数值');
    const left=clamp(w*.12,45,80);
    const row=(id,name,items,y,style)=>{
      s.text(id+'label',name,s.pad+left/2,y,left-6,14,soft);
      s.row(id,items,y,{x:s.pad+left,w:w-left,max:78,h:Math.min(44,h*.18),style});
    };
    row('input',label,c.values,top+h*.13,i=>i===c.index?[gold,2]:[blue,0]);
    if(c.dp)row('dp',s.vars.tails?'tails':'dp',c.dp.map(v=>v===null?(c.mode==='coin'?'∞':'·'):v),top+h*.39,i=>c.active?.includes(i)?[mint,2]:[blue,0]);
    const stats=c.window?.map(({label,value},i)=>[label,value,[blue,violet,mint][i%3]])||
      [['minPrice',c.minPrice],['todayProfit',c.todayProfit,gold],['bestProfit',c.bestProfit,mint]];
    s.stats('window',stats,top+h*(c.dp?.length ? .665 : .52),w,cx,Math.min(h*.205,61));
    s.text('formula',c.formula,cx,top+h*.90,w,19,mint);
  };

  L.distribution_sort=(s,c)=>{
    s.frame(c.mode==='radix'?'当前处理: '+c.digit:'把元素放进合适的桶，再按桶收集',c.phase);
    const {w,top,h}=s;
    s.row('values',c.items,top+h*.10,{h:Math.min(38,h*.17),track:true});
    const n=c.buckets.length, dx=w/n, count=Math.max(1,...c.buckets.map(b=>b[1].length));
    const cols=count>4 && dx>78?2:1, rows=Math.ceil(count/cols);
    const dy=Math.min(35,h*.46/rows);
    c.buckets.forEach(([label,items],j)=>{
      const x=split(s.pad,w,n,j),y=top+h*.68;
      s.box('bucket'+j,x,y-rows*dy/2,dx-5,rows*dy+7,quiet,-1);
      s.text('bin'+j,label,x,y+19,dx-4,14,soft);
      items.forEach((v,i)=>s.tile('b'+j+'-'+i,v,x+((i%cols)-(cols-1)/2)*dx*.48,y-(Math.floor(i/cols)+.5)*dy,dx/cols-8,dy-3,j%2?blue:violet,1,16));
    });
    if(c.result && c.result!=='-') s.text('result',c.result,s.cx,s.bottom-14,w,17,mint);
  };
  L.stable_counting=(s,c)=>{
    s.frame('从右往左放置，同分元素不会插队',c.phase);
    const {h,top}=s;
    for(const [key,array,y] of [['in',c.original,top+h*.14],['out',c.output,top+h*.80]]){
      const pos=s.row(key,array.map(v=>v?.value??''),y,{h:Math.min(40,h*.19),style:i=>[array[i]?[blue,mint,violet][array[i].value]:quiet,key==='in'&&c.scan===i?2:1]});
      array.forEach((v,i)=>{if(v)s.text(key+'id'+i,v.id,pos(i),y+Math.min(34,h*.15),23,13,soft)});
    }
    s.stats('count',c.counts.map((v,i)=>['count['+i+']',v,[blue,mint,violet][i]]),s.cy,s.w,s.cx,Math.min(60,h*.24));
  };
  L.stability_compare=(s,c)=>{
    s.frame('排序正确之外，还要看同分元素有没有插队',c.phase);
    for(const [key,label,offset] of [['bubble','冒泡排序',.26],['selection','选择排序',.76]]){
      const y=s.top+s.h*offset;
      s.text(key+'label',label,s.cx,y-31,s.w,15,soft);
      s.row(key,c[key],y+8,{max:155,track:true,h:44,style:(i,v)=>[v.includes('张三')?violet:v.includes('李四')?gold:blue,c.active?.includes(i)?2:1]});
    }
  };
  L.external_sort=(s,c)=>{
    s.frame('内存放不下时，分段排序，再多路归并',c.phase);
    const {h,top}=s;
    c.runs.forEach((arr,i)=>s.row('run'+i,arr,top+h*(.12+i*.22),{max:78,h:Math.min(41,h*.19),track:true,style:(_,v)=>c.heads.includes(v)?[gold,2]:[blue,0]}));
    s.row('out',c.output,s.bottom-h*.14,{max:64,h:34,style:()=>[mint,1]});
  };

  L.string_match_concept=(s,c)=>{
    const method=c.mode==='rk'?'Rabin–Karp':c.mode==='kmp'?'KMP':'BF';
    s.frame(method+(s.algo.recorded?'   ·   L'+s.data.line:''),c.caption||s.vars.phase);
    const {w,cy,cx}=s,dx=Math.min(w/c.text.length,44),x=i=>cx+dx*(i-(c.text.length-1)/2);
    const y=cy-(c.hashText!=null?24:0),gap=Math.min(49,s.h*.18);
    const color=c.success?mint:c.mismatch?red:gold;
    const focus=c.offset+c.j;
    for(const [id,chars,row,off] of [['t',c.text,y-gap,0],['p',c.pattern,y+gap,c.offset]]){
      [...chars].forEach((ch,i)=>{
        const j=i+off, inside=j>=c.offset&&j<c.offset+c.pattern.length;
        const hot=inside&&(c.success||c.windowOnly||j===focus);
        s.tile(id+i,ch,x(j),row,dx-(s.small?1.5:4),Math.min(42,gap),hot?color:inside&&j<focus?mint:blue,hot?2:inside?1:0,18);
      });
    }
    if(!c.windowOnly && !c.success && focus>=0 && focus<c.text.length)
      s.line('compare',x(focus),y-gap*.43,x(focus),y+gap*.43,color,2,{arrow:true});
    if(c.hashText!=null)s.text('hash','H(text) = '+c.hashText+'      H(pattern) = '+c.hashPattern,cx,s.bottom-16,w,16,color);
    s.text('offset','offset = '+c.offset+'     j = '+c.j,cx,s.top+12,w,15,soft);
  };
  L.kmp_table=(s,c)=>{
    s.frame(c.optimized?'跳过会重复失配的位置':'失配后直接查表回退',s.vars.phase);
    const opts={style:i=>i===c.active?[gold,2]:[blue,0]};
    s.row('pattern',[...c.pattern],s.cy-41,opts);
    s.text('name',c.tableName,s.cx,s.cy,s.w,16,soft);
    s.row('next',c.values,s.cy+42,{style:i=>i===c.active?[gold,2]:i<c.built?[mint,1]:[quiet,0]});
  };
  L.bit_visual=(s,c)=>{
    s.frame('把十进制数字拆开看每一个二进制位',c.caption);
    const rows=c.rows.length?c.rows:[['',c.bits]];
    const pitch=Math.min(72,s.h/rows.length), label=c.rows.length?Math.min(s.w*.22,98):0;
    const panel=Math.min(s.w,label+Math.max(...rows.map(row=>row[1].length))*68);
    const left=s.cx-panel/2;
    rows.forEach(([name,bits],i)=>{
      const y=s.cy+pitch*(i-(rows.length-1)/2);
      s.text('name'+i,name,left+label/2,y,label-6,16,soft);
      const pos=s.row('bits'+i,[...bits],y,{x:left+label,w:panel-label,h:Math.min(46,pitch*.77),style:(j,v)=>c.active.includes(j)?[gold,2]:v==='1'?[mint,1]:[quiet,0]});
      if(!i)c.labels.forEach((v,j)=>s.text('index'+j,v,pos(j),y-39,28,14,soft));
    });
  };

  // 指针、分配和输出等语句可能没有可绘制的数值。只说明当前操作，不展示后续行号。
  function statement(s) {
    const {algo:a,data:d,cx,w,cy}=s;
    const src=a.source[d.line-1].split(/\/\*|\/\//)[0].trim();
    const output=a.program_output.find(o=>o.after_step===d.step+1);
    const label=output?'本次输出':d.type==='cond'?'判断条件':d.type==='enter'?'调用函数':
      d.type==='exit'?'函数返回':/\b(?:malloc|calloc|realloc)\(/.test(src)?'分配内存':
      /\bfree\(/.test(src)?'释放内存':/\bmemset\(/.test(src)?'初始化内存':'当前语句';
    const fs=s.small?15:20,dy=fs*1.5;
    const lines=(output?.text||src).split('\n').flatMap(t=>s.lines(t,w-12,fs,600));
    const limit=Math.max(1,Math.floor((s.h-48)/dy));
    const shown=lines.slice(0,limit);
    if(lines.length>limit)shown[limit-1]=shown[limit-1].slice(0,-2)+'…';
    const y=cy-(shown.length-1)*dy/2+14;
    s.text('action',label,cx,y-34,w,15,blue);
    shown.forEach((t,i)=>s.text('statement'+i,t,cx,y+i*dy,w,fs,ink,600));
  }
  function scalars(s) {
    const items=entries(s.vars,s.data.var_classes).filter(([k,v])=>v!=='-' && k!=='条件')
      .map(([k,v])=>[k,typeof v==='number' && !Number.isInteger(v)?Number(v.toPrecision(7)):v]);
    if(!items.length) return statement(s);
    const cols=Math.min(items.length,s.small?2:Math.min(4,Math.max(3,Math.floor(s.w/162))));
    const rows=Math.ceil(items.length/cols), dy=Math.min(105,s.h/rows);
    const dx=Math.min(s.w/cols,218), hh=dy-7;
    items.forEach(([name,value],i)=>{
      const x=s.cx+(i%cols-(cols-1)/2)*dx,y=s.cy+(Math.floor(i/cols)-(rows-1)/2)*dy;
      const changed=s.old[name]!==s.vars[name];
      const c=changed?gold:s.data.var_classes[name]?.category==='primary'?blue:soft;
      s.box('var'+name,x,y,dx-8,hh,c,changed?1:-1,12);
      s.text('name'+name,name==='_return'?'返回值':name,x,y-hh*.22,dx-18,clamp(hh*.31,11,15),changed?gold:soft,550);
      s.text('value'+name,value,x,y+hh*.17,dx-18,Math.min(26,hh*.42),ink,680);
    });
  }
  function traceValues(s,key,arr) {
    const stats=metrics(s,['条件'],s.small?3:4);
    // 二分查找需要同时看到目标值、区间边界与刚刚探测的下标。
    if(key==='arr' && 'target' in s.vars && 'left' in s.vars && 'right' in s.vars){
      stats.length=0;
      for(const name of ['target','left','mid','right'])if(name in s.vars)stats.push([name,s.vars[name],s.old[name]!==s.vars[name]?gold:blue]);
    }
    if((!s.small || arr.every(a=>str(a).length<=3)) && arr.length<=12 && arr.every(Number.isFinite) && arr.every(v=>Number.isInteger(v)&&v>=0&&v<1e6)){
      const v=s.vars;
      const range=key==='arr' && 'target' in v && v.left>=0 && v.right<arr.length && v.left<=v.right?[v.left,v.right]:null;
      bars(s,{values:arr,range},stats,true);
      return;
    }
    // 很长的原始缓冲区只展示当前快照中明确写出的部分，完整数据仍留在变量区。
    const original=arr;
    arr=arr.map(v=>typeof v==='number' && !Number.isInteger(v)?Number(v.toPrecision(5)):v);
    const size=Math.max(...arr.map(a=>str(a).length));
    const cell=Math.max(arr.length>40?26:40,Math.ceil(size*8.3)+14);
    const maxCols=Math.min(arr.length,Math.max(1,Math.floor(s.w/cell)));
    const maxRows=Math.max(2,Math.floor((s.h-(stats.length?62:0))/24));
    const capacity=maxRows*maxCols;
    const index=(s.data.write?.[0]===key?s.data.write[1][0]:s.vars.i)??0;
    const offset=arr.length>capacity ? clamp(Math.floor(index/maxCols)*maxCols-maxCols,0,arr.length-capacity):0;
    if(arr.length>capacity)arr=arr.slice(offset,offset+capacity);
    const rows=Math.ceil(arr.length/maxCols);
    const head=stats.length?Math.min(54,s.h*.22):0;
    if(head) s.stats('values',stats,s.top+head/2,s.w,s.cx,head);
    const pitch=Math.min(Math.max(62,cell),s.w/maxCols),dy=Math.min(56,(s.h-head-4)/rows);
    arr.forEach((v,i)=>{
      const x=s.cx+pitch*(i%maxCols-(maxCols-1)/2);
      const y=s.cy+head/2+dy*(Math.floor(i/maxCols)-(rows-1)/2);
      const hot=s.data.write?s.data.write[0]===key && s.data.write[1][0]===i+offset:[s.vars.i,s.vars.j,s.vars.u,s.vars.v].includes(i+offset);
      const changed=s.old[key] && s.old[key][i+offset]!==original[i+offset];
      s.tile('elt'+(i+offset),v,x,y,pitch-3,dy-3,hot?gold:changed?mint:blue,hot?2:changed?1:0,16);
    });
  }
  function matchState(s) {
    const {vars:v,data:d}=s;
    const mode={bf_search:'bf',kmp_search:'kmp',rabin_karp:'rk'}[d.func];
    if(!mode || !Number.isInteger(v.i) || (mode==='rk' && (d.line<35 || d.line>50)))return;
    const literal=name=>s.algo.source.find(l=>l.includes(name+'[]'))?.match(/"([^"]+)"/)?.[1];
    const text=literal('text'),pattern=literal('pattern');
    if(!text||!pattern)return;
    // KMP 的 i++ 和 j++ 是两行独立的语句，前者执行完时暂不移动模式串。
    const advancing=mode==='kmp' && s.algo.source[d.line-1].trim()==='i++;';
    const j=v.j??0;
    const offset=mode==='kmp'?v.i-j-Number(advancing):v.i;
    if(offset<0 || offset+pattern.length>text.length || j<0)return;
    const success=j===pattern.length;
    const windowOnly=mode==='rk' && (v.hash_t!==v.hash_p || v.j==null);
    const mismatch=!success&&!windowOnly && text[offset+j]!==pattern[j];
    return {text,pattern,mode,offset,j,success,mismatch,windowOnly,
      hashText:mode==='rk'?v.hash_t:null,hashPattern:v.hash_p,
      caption:'i = '+v.i+'     j = '+(v.j??'—')+'     '+(v.条件||'')};
  }

  L.trace=s=>{
    const {vars:v,data:d,algo:a}=s;
    if(!a.recorded){
      s.frame('',v.phase);
      if(v.list)return L.list(s,v.list);
      if(v.tree)return L.tree(s,v.tree);
      return scalars(s);
    }
    if(d.step===0 && d.type==='enter' && d.func==='main')return L.intro(s);
    const match=matchState(s);
    if(match)return L.string_match_concept(s,match);
    const isList=['reverse_list','detect_cycle','find_middle','find_kth_from_end'].includes(d.func);
    const isTree=['lowest_common_ancestor','level_order'].includes(d.func);
    const graph=d.func==='kruskal';
    const arrays=Object.keys(v).filter(key=>Array.isArray(v[key])&&v[key].length);
    const focus=['best_selected','best_path','dp','memo','flow','match','board','rank','dist','arr','prefix_sum','diff','result','tails','parent','tree','pos','nextval','next'];
    const key=arrays.includes(d.write?.[0])?d.write[0]:focus.find(k=>arrays.includes(k))||arrays[0];
    const line=d.func+'()  ·  第 '+d.line+' 行';
    const comment=a.source[d.line-1].match(/(?:\/\*|\/\/)\s*(.*?)(?:\s*\*\/|$)/)?.[1];
    const written=d.write && d.write[0]+d.write[1].map(i=>'['+i+']').join('');
    const result=d.write && (d.write[1].reduce((val,i)=>val?.[i],v[d.write[0]])??v[written]);
    const action=written && result!=null?written+' = '+str(result):'';
    const ended=['10-4t','10-5t'].includes(a.demoId) && d.func==='main' && v.pos;
    const comparison=d.func==='binary_search' && d.type==='cond' && v.mid!=null && [6,8].includes(d.line)
      ?'arr['+v.mid+'] = '+v.arr[v.mid]+'，'+(d.line===6?'等于':'小于')+'目标 '+v.target+' 的条件'+v.条件:'';
    const caption=ended?'搜索已结束，共 '+v.solution_count+' 个解。pos 只保留各行最后试过的位置':comparison||action||(v._return!=null?'返回值   '+v._return:
      v.条件?'条件'+v.条件:comment && comment.length<=26?comment:'');
    s.frame([key,line,d.gap||(a.steps[d.step].gap?'节选':'')].filter(Boolean).join('    '),caption||({enter:'正在执行 '+d.func+' 函数',exit:'当前函数执行完毕',print:'程序已输出这一行'}[d.type]||'第 '+(d.step+1)+' 步，共 '+a.steps.length+' 步'));
    const x=s.pad+s.w*(d.step+1)/a.steps.length;
    s.line('rail',s.pad,s.top-6,s.pad+s.w,s.top-6,'#2a4363',1.5);
    s.line('progress',s.pad,s.top-6,x,s.top-6,blue,2);
    s.dot('cursor',x,s.top-6,3,blue);
    if(['10-4t','10-5t'].includes(a.demoId) && v.n===4 && d.func!=='main')return L.queenState(s);
    if(isList)return L.list(s,[1,2,3,4,5]);
    if(isTree){
      const leaf=n=>[n,null,null];
      return L.tree(s,d.func==='level_order'?[3,leaf(9),[20,leaf(15),leaf(7)]]:
        [3,[5,leaf(6),leaf(2)],[1,leaf(0),leaf(8)]]);
    }
    if(graph)return L.traceGraph(s,{nodes:4,edges:[[0,1,1],[2,3,2],[1,2,3],[0,2,4],[1,3,5],[0,3,6]]});
    if(ended || d.write && d.write[0]!==key)return scalars(s);
    if(key){
      const values=v[key];
      if(Array.isArray(values[0])){
        const active=d.write?.[0]===key?d.write[1]:[v.i,v.j??v.w];
        return matrix(s,{grid:values,active,rowLabels:values.map((_,i)=>i)});
      }
      return traceValues(s,key,values);
    }
    scalars(s);
  };
})();
