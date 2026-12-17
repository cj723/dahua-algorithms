'use strict';
(() => {
  const {layouts:L,ink,soft,blue,mint,gold,violet,red,quiet,base,clamp,mix,split,keyFor,str}=Stage;

  const includes=(a,k)=>Array.isArray(a)?a.includes(k):a===k;
  const hasEdge=(list,a,b)=>list?.some(e=>e[0]===a && e[1]===b);
  function connect(s,id,a,b,r,c,arrow=true,bend=0,dash=false) {
    if(!a||!b) return;
    const [x,y]=a,[u,v]=b;
    const p=Math.atan2(v-y+4*bend,u-x),q=Math.atan2(v-y-4*bend,u-x);
    s.line(id,x+r*Math.cos(p),y+r*Math.sin(p),u-r*Math.cos(q),v-r*Math.sin(q),c,c===quiet?1.6:2.6,{bend,arrow,dash});
  }
  function node(s,id,x,y,r,label,color,hot=false) {
    s.dot(id,x,y,r,color,hot?2:1);
    s.text(id+'label',label,x,y,r*1.78,Math.min(19,r*.91),hot?base:ink,700);
  }
  L.list=(s,arr,entry=s.vars.entry)=>{
    const v=s.vars, actual=s.algo.recorded;
    const cycle=entry!=null || s.data.func==='detect_cycle';
    const reverse=v.cut!=null;
    const cut=v.cut||0;
    const slots=arr.length+(reverse?2:cycle?0:1);
    const dx=Math.min(103,s.w/slots),r=Math.min(dx*.325,26);
    const y=s.cy+Math.min(24,s.h*.105),x=i=>s.cx+(i+(reverse?1:0)-(slots-1)/2)*dx;
    const pointers=['slow','fast','prev','curr','nextTemp'].filter(k=>k in v);
    const index=k=>actual?arr.indexOf(v[k]):v[k];
    const aimed=k=>index(k)<0?(reverse && k==='prev'?-1:arr.length):index(k);
    arr.forEach((value,i)=>{
      const backwards=i<cut,j=backwards?i-1:i+1;
      if(j===arr.length && cycle)connect(s,'loop',[x(i),y],[x(entry??2),y],r,violet,true,Math.min(s.h*.22,68));
      else connect(s,'link'+i,[x(i),y],[x(j),y],r,backwards?mint:blue);
    });
    arr.forEach((a,i)=>{
      const hot=pointers.some(k=>index(k)===i);
      node(s,'node'+a,x(i),y,r,a,hot?gold:i<cut?mint:blue,hot);
    });
    if(!cycle)s.text('null','NULL',x(arr.length),y,dx,14,soft);
    if(reverse)s.text('firstnull','NULL',x(-1),y,dx,14,soft);
    pointers.forEach((k,j)=>{
      const i=aimed(k),yy=y-r-19-20*j,color=[gold,mint,violet][j];
      const px=clamp(x(i),s.pad+30,s.width-s.pad-30);
      s.text('pointer'+k,k,px,yy,68,14,color);
      if(!pointers.slice(0,j).some(other=>aimed(other)===i))
        s.line('ptr'+k,px,yy+8,x(i),y-r-1,color,1.6,{arrow:true});
    });
    if(cycle && s.data.type!=='preview')s.text('entry','entry = '+arr[v.entry??2],s.cx,s.bottom-10,s.w,14,violet);
  };

  L.tree=(s,root)=>{
    const nodes=[],edges=[];
    function visit(t,x,depth,span){
      if(!Array.isArray(t)) return;
      const [id,left,right]=t;
      nodes.push({id,x,y:depth,label:id});
      if(left)edges.push([id,left[0]]);
      if(right)edges.push([id,right[0]]);
      visit(left,x-span,depth+1,span/2);
      visit(right,x+span,depth+1,span/2);
    }
    visit(root,.5,0,.25);
    const v=s.vars;
    const here=s.data.func==='level_order'?v.node:v.node??v.root;
    hierarchy(s,{nodes,edges,active:[here,v.p,v.q],best:v.lca??v._return});
  };

  // 按层分配可用宽度，避免长区间名、分支上界和邻居相撞。
  function hierarchy(s,c,extra=0) {
    const {nodes}=c;
    const branch=c.kind==='branch_bound', seg=c.kind==='segment_tree', merge=c.kind==='merge_sort';
    const redBlack=c.kind==='red_black_tree', round=redBlack||['trie','ac_automaton',undefined].includes(c.kind);
    const rows=[...new Set(nodes.map(n=>n.y))].sort((a,b)=>a-b);
    const avail=s.h-extra,dy=avail/rows.length;
    const positions=new Map(),sizes=new Map();
    rows.forEach((y,i)=>{
      const row=nodes.filter(n=>n.y===y).sort((a,b)=>a.x-b.x);
      const unit=s.w/row.length;
      let last=-Infinity;
      row.forEach((n,k)=>{
        const maxW=Math.min(unit-5,round?48:branch?132:merge?288:seg?100:122);
        const width=merge?Math.min(maxW,n.values.length*(s.small?26:36)+10):maxW;
        const x=clamp(s.pad+n.x*s.w,Math.max(last+width/2+4,s.pad+width/2),s.pad+s.w-width/2-(row.length-k-1)*(maxW+4));
        positions.set(n.id,[x,s.top+dy*(i+.5)]);
        sizes.set(n.id,width);
        last=x+width/2;
      });
    });
    const visible=k=>!c.visible||c.visible.includes(k);
    const r=Math.min(23,dy*.36,...[...sizes.values()].map(v=>v/2));
    const active=k=>includes(c.active,k)||includes(c.activeNodes,k)||includes(c.activePath,k);
    for(const [a,b] of c.edges||[...c.splitEdges,...c.mergeEdges]){
      if(!visible(a)||!visible(b)) continue;
      const hot=active(b)||hasEdge(c.activeEdges,a,b)||hasEdge(c.activeSplit,a,b)||hasEdge(c.activeMerge,a,b);
      connect(s,'edge'+a+'-'+b,positions.get(a),positions.get(b),round?r:0,hot?gold:hasEdge(c.mergeEdges,a,b)?mint:quiet,false);
    }
    for(const [a,b] of c.failEdges||[]) connect(s,'fail'+a+b,positions.get(a),positions.get(b),r,hasEdge(c.activeFails,a,b)?gold:violet,true,12,true);
    for(const n of nodes){
      if(!visible(n.id)) continue;
      const k='n'+n.id,[x,y]=positions.get(n.id);
      const cut=c.pruned?.includes(n.id), good=c.best===n.id || c.covered?.includes(n.id)||n.end;
      const color=cut?red:good?mint:active(n.id)?gold:n.phase==='merge'?mint:blue;
      const label=n.label??n.id;
      if(redBlack){
        if(active(n.id))s.dot(k+'halo',x,y,r+3,gold,2);
        s.dot(k,x,y,r,n.color==='red'?'#d34661':'#080f20',2);
        s.text(k+'v',label,x,y,r*1.8,17);
      } else if(round)node(s,k,x,y,r,label===''?'root':label,color,active(n.id)||good);
      else {
        const w=sizes.get(n.id), h=Math.min(dy*.82,branch||seg?55:43);
        if(branch||seg){
          s.box(k,x,y,w,h,color,active(n.id)||cut||good?1:0);
          const detail=branch?str(n.bound)+' · '+str(n.value):label;
          s.text(k+'v',seg?n.value:label,x,y-h*.2,w-5,clamp(h*.44,11,16),cut?red:ink);
          s.text(k+'detail',detail,x,y+h*.22,w-5,clamp(h*.39,11,14),color,550);
          if(cut)s.line(k+'cut',x-w*.4,y,x+w*.4,y,red,1.5,{dash:true});
        } else s.tile(k,merge?n.values.join('  '):label,x,y,w,h,color,active(n.id)?2:0,17);
      }
    }
  }
  L.merge_sort=(s,c)=>{s.frame('蓝色向下分解，绿色向下合并',s.vars.phase);hierarchy(s,c)};
  L.recursion_tree=(s,c)=>{
    s.frame(['memo','hit'].includes(c.marker)?'重复子问题被缓存，再遇到就直接复用':'递归会把大问题拆成小问题',s.vars.phase);
    hierarchy(s,c,c.memo.length?37:0);
    if(c.memo.length)s.text('memo','memo    '+c.memo.join('   '),s.cx,s.bottom-15,s.w,16,mint);
  };
  L.branch_bound=(s,c)=>{
    s.frame(c.problem,s.vars.phase);
    const hh=Math.min(51,s.h*.17);
    hierarchy(s,c,hh+9);
    s.stats('metrics',c.metrics.map(m=>[m.label,m.value,mint]),s.bottom-hh/2,s.w,s.cx,hh);
  };
  L.red_black_tree=(s,c)=>{s.frame(c.blackHeight||'红节点不能连红节点，每条路径黑色数量一致',c.caption);hierarchy(s,c)};
  L.segment_tree=(s,c)=>{s.frame(c.query?'当前查询区间 ['+c.query.join(', ')+']':'每个节点都是一个已经算好的区间',c.caption);hierarchy(s,c)};
  L.trie=L.ac_automaton=(s,c)=>{
    s.frame(c.word?'Trie   ·   '+c.word:'AC   ·   '+c.text+'    '+c.total,s.vars.phase);
    hierarchy(s,c);
  };
  L.union_find=(s,c)=>{
    s.frame('箭头指向 parent，沿箭头找到最终代表',c.caption);
    const dx=s.w/c.nodes.length,r=Math.min(dx*.33,27),y=s.cy+14;
    const pos=Object.fromEntries(c.nodes.map((n,i)=>[n.id,[split(s.pad,s.w,c.nodes.length,i),y]]));
    for(const {id,parent} of c.nodes){
      if(parent===id) continue;
      const d=(pos[id][0]-pos[parent][0])/dx;
      const bend=Math.abs(d)<1.1?0:-Math.sign(d)*Math.min(s.h*.30,20*Math.abs(d));
      connect(s,'e'+id,pos[id],pos[parent],r,c.path?.includes(id)?mint:blue,true,bend);
    }
    c.nodes.forEach(({id,parent})=>node(s,'node'+id,...pos[id],r,id,c.active.includes(id)?gold:parent===id?mint:blue,c.active.includes(id)));
  };
  L.skip_list=(s,c)=>{
    s.frame('多层索引，向右跳，超过目标就向下',c.levelNote);
    const max=Math.max(...c.nodes.map(n=>n.level)),cols=[...new Set(c.nodes.map(n=>n.x))].sort((a,b)=>a-b);
    const pitch=s.w/cols.length,dy=(s.h-32)/(max+1);
    const pos=Object.fromEntries(c.nodes.map(n=>[n.id,[s.pad+(cols.indexOf(n.x)+.5)*pitch,s.top+32+(max-n.level+.5)*dy]]));
    s.text('seek','目标  '+c.target,s.cx,s.top+15,s.w,17,gold);
    c.edges.forEach(([a,b])=>connect(s,'e'+a+b,pos[a],pos[b],0,hasEdge(c.activePath,a,b)?gold:quiet,false));
    c.nodes.forEach(n=>s.tile('n'+n.id,s.small&&n.value==='HEAD'?'H':n.value,...pos[n.id],Math.min(56,pitch*.79),Math.min(40,dy*.66),c.activeNodes.includes(n.id)?gold:c.updateNodes.includes(n.id)?violet:blue,c.activeNodes.includes(n.id)?2:0));
  };
  L.fenwick=(s,c)=>{
    s.frame('c[i] 管理 [i-lowbit(i)+1, i] 这一段',c.caption);
    const n=c.values.length,dx=s.w/n,dy=(s.h-41)/n;
    s.row('arr',c.values,s.top+18,{max:dx,h:32,style:i=>c.active.includes(i)?[gold,2]:[blue,0]});
    c.ranges.forEach(([l,r],i)=>{
      const x=s.pad+dx*((l+r-1)/2),y=s.top+42+dy*(i+.5);
      s.tile('interval'+i,'c['+(i+1)+']',x,y,dx*(r-l+1)-4,dy-3,c.active.includes(i)?gold:blue,c.active.includes(i)?2:0,15);
    });
  };

  // 有向边在节点轮廓处停止。交叉边的权重分开，反向边走独立弧线。
  function network(s,nodes,edges,options) {
    const {active=[],path=[],rejected=[],directed=false,extra=0}=options;
    const h=s.h-extra,r=Math.min(s.small?18:24,h*.139,s.w*.06);
    const pos={}, radius={};
    for(const n of nodes){
      pos[n.id]=[s.pad+r+(s.w-2*r)*n.x,s.top+r+(h-2*r)*n.y];
      radius[n.id]=r*(n.scale||1);
    }
    const tags=[];
    edges.forEach(([a,b,label],i)=>{
      const on=hasEdge(active,a,b)||(!directed&&hasEdge(active,b,a)),cut=hasEdge(rejected,a,b);
      const good=hasEdge(path,a,b)||(!directed&&hasEdge(path,b,a));
      const color=cut?red:on?gold:good?mint:quiet;
      const [x,y]=pos[a],[u,v]=pos[b];
      const bend=directed && hasEdge(edges,b,a)?(x<u?-1:1)*Math.min(30,h*.14):0;
      connect(s,'edge'+a+b,pos[a],pos[b],directed?radius[b]+2:0,color,directed,bend,cut);
      if(label==null) return;
      const crosses=options.cross && Math.abs(y-v)>h*.3 && Math.abs(x-u)>s.w*.27;
      const t=crosses ? .32 : .5;
      tags.push(['weight'+i,label,mix(x,u,t),mix(y,v,t)+bend,Math.max(23,str(label).length*9+9),20,color,on||good?1:0,14]);
    });
    tags.forEach(args=>s.tile(...args));
    nodes.forEach(n=>{
      const [x,y]=pos[n.id],color=n.color||blue;
      const k='node'+n.id,rr=radius[n.id];
      if(n.value!=null){
        s.dot(k,x,y,rr+2,color,n.hot?2:1);
        s.text(k+'name',n.id,x,y-rr*.39,rr*1.8,rr*.69,n.hot?base:ink);
        s.text(k+'d',n.value,x,y+rr*.38,rr*1.8,rr*.69,n.hot?base:color);
      } else node(s,k,x,y,rr,n.id,color,n.hot);
    });
  }
  const square=ids=>ids.map((id,i)=>({id,x:[.14,.86,.86,.14][i],y:[.1,.1,.9,.9][i]}));
  const flowLayout={S:[.015,.48],A:[.32,.03],B:[.30,.97],C:[.69,.10],T:[.98,.76]};
  const flowNodes=c=>c.nodes.map(n=>({...n,x:flowLayout[n.id][0],y:flowLayout[n.id][1]}));
  L.problemGraph=(s,c)=>{
    const directed={directed:true};
    switch(c.kind){
      case 'shortest_path':return L.shortest_path(s,c);
      case 'max_flow':return network(s,flowNodes(c),c.edges.map(e=>[e.from,e.to,e.capacity]),directed);
      case 'tarjan_scc':return network(s,c.nodes,c.edges,directed);
      case 'pagerank':return network(s,square(c.labels),c.edges,directed);
      default:return network(s,square(c.cities||c.nodes),c.edges,{cross:true});
    }
  };
  L.shortest_path=(s,c)=>{
    const preview=s.data.type==='preview';
    const directed=['bellman','spfa'].includes(c.mode);
    if(!preview)s.frame(c.mode==='astar'?'f = g + h，优先朝目标方向走':c.mode==='spfa'?'距离变短的点重新入队继续传播':directed?'Bellman–Ford':'每轮确定一个当前最短点',c.phase);
    // 让短边也能容下权重标签，给相邻节点和标签各保留一圈空隙。
    const layout=directed
      ? {A:[.02,.5],B:[.34,.04],C:[.96,.04],D:[.96,.96],E:[.34,.96]}
      : {A:[.025,.5],B:[.335,.12],C:[.335,.88],D:[.665,.12],E:[.665,.88],F:[.975,.5]};
    const nodes=c.nodes.map(n=>{
      const [x,y]=layout[n.id]||[n.x,n.y];
      if(preview)return {id:n.id,x,y};
      const hot=c.current===n.id;
      const g=c.dist[n.id];
      const value=c.mode==='astar' && Number.isFinite(g)?g+c.heuristic[n.id]:g??'∞';
      return {...n,x,y,value,hot,color:hot?gold:c.settled?.includes(n.id)?mint:blue};
    });
    if(preview)return network(s,nodes,c.edges,{directed});
    network(s,nodes,c.edges,{active:c.activeEdges,path:c.path,directed,extra:38});
    s.text('queue','frontier   '+c.frontier+'      best   '+c.best,s.cx,s.bottom-14,s.w,15,blue);
  };
  L.traceGraph=(s,g)=>{
    const {u,v,totalWeight}=s.vars;
    network(s,square(Array.from({length:g.nodes},(_,i)=>i)),g.edges,{active:[[u,v]],cross:true,extra:38});
    s.text('total','totalWeight = '+(totalWeight??'—'),s.cx,s.bottom-15,s.w,17,mint);
  };
  L.kruskal=(s,c)=>{
    s.frame('从最便宜的边开始，不成环就加入',c.phase);
    network(s,square(c.nodes),c.edges,{active:[c.current].filter(Boolean),path:c.chosen,rejected:c.rejected,cross:true,extra:36});
    s.text('total','total = '+c.total,s.cx,s.bottom-15,s.w,17,mint);
  };
  L.bitmask_tsp=(s,c)=>{
    s.frame('bitmask 表示“哪些城市已经访问过”',s.vars.phase);
    const nodes=square(c.cities).map(n=>({...n,hot:c.city===n.id,color:c.city===n.id?gold:c.choices.includes(n.id)?mint:blue}));
    network(s,nodes,c.edges,{active:c.path,cross:true,extra:70});
    s.text('current','mask = '+c.mask+'     '+c.city+'     cost = '+c.cost,s.cx,s.bottom-50,s.w,17,gold);
    s.row('table',c.table.map(row=>row.join(' · ')),s.bottom-18,{max:200,h:30,size:14});
  };
  L.pagerank=(s,c)=>{
    s.frame('重要度沿链接流动，反复迭代后趋于稳定',s.vars.phase);
    const nodes=square(c.labels).map((n,i)=>({...n,scale:.95+c.ranks[i],color:c.activeEdges.some(e=>e[0]===n.id)?gold:blue}));
    network(s,nodes,c.edges,{directed:true,active:c.activeEdges,extra:59});
    s.stats('rank',c.labels.map((v,i)=>[v,c.ranks[i],mint]),s.bottom-25,s.w,s.cx,50);
  };
  L.max_flow=(s,c)=>{
    s.frame(c.cutEdges.length?'最大流结束后，从最终残余图读出最小割':'BFS 找增广路，沿瓶颈容量更新流量',s.vars.phase);
    const nodes=flowNodes(c).map(n=>({...n,color:c.visited.includes(n.id)?gold:blue,hot:c.visited.includes(n.id)}));
    network(s,nodes,c.edges.map(e=>[e.from,e.to,e.flow+'/'+e.capacity]),{directed:true,active:c.activePath,rejected:c.cutEdges,extra:55});
    s.stats('flow',[['maxFlow',c.maxFlow,mint],['bottleneck',c.bottleneck,gold],['minCut',c.minCut]],s.bottom-23,s.w,s.cx,46);
  };
  L.tarjan_scc=(s,c)=>{
    s.frame(c.subtitle,s.vars.phase);
    network(s,c.nodes.map(n=>({...n,hot:c.current===n.id,color:c.current===n.id?gold:c.sccs.some(group=>group.includes(n.id))?mint:blue,
      value:(c.dfn[n.id]??'–')+'/'+(c.low[n.id]??'–')})),c.edges,{directed:true,active:c.activeEdges,extra:37});
    s.text('stack','stack    [ '+c.stack.join('   ')+' ]',s.cx,s.bottom-15,s.w,16,violet);
  };
  L.hungarian_matching=(s,c)=>{
    s.frame(c.subtitle,s.vars.phase);
    const p=(j,i)=>[s.cx+s.w*(j ? .26 : -.26),split(s.top,s.h-32,3,i)];
    c.edges.forEach(([l,r],i)=>connect(s,'e'+i,p(0,l),p(1,r),0,c.match[r]===l?mint:hasEdge([c.active],l,r)?gold:quiet,false));
    [c.left,c.right].forEach((n,j)=>{
      for(let i=0;i<n;i++){
        const on=c.active?.[j]===i,matched=j?c.match[i]>=0:c.match.includes(i);
        node(s,'n'+j+i,...p(j,i),Math.min(24,(s.h-32)/7.5),(j?'R':'L')+(i+1),on?gold:matched?mint:c.used.includes(i)&&j?violet:blue,on||matched);
      }
    });
    s.text('count','count = '+c.count,s.cx,s.bottom-14,s.w,17,mint);
  };
})();
