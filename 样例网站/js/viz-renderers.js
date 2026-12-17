// 画布按步骤生成带稳定标识的图元。只在步骤变化时排版，帧间只更新位置、颜色和透明度。
'use strict';
const Stage = (() => {
  const ink='#eef6ff', soft='#a5bad8', blue='#69c4ff', mint='#56e1ba', gold='#ffcd68',
        violet='#b699ff', red='#ff8396', quiet='#587599', base='#101c34';
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  const mix=(a,b,t)=>a+(b-a)*t;
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  function blend(a,b,t) {
    if(a===b || !t) return a;
    if(t===1) return b;
    const to=rgb(b);
    return '#'+rgb(a).map((v,i)=>Math.round(mix(v,to[i],t)).toString(16).padStart(2,'0')).join('');
  }
  const font=(size,weight)=>weight+' '+size+'px -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",system-ui,sans-serif';
  const split=(x,w,n,i)=>x+w*((i+.5)/n);
  const layouts=Object.create(null);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const str=v=>v===null||v===undefined?'—':String(v);
  const keyFor=(arr,i)=>str(arr[i])+'#'+arr.slice(0,i).filter(v=>v===arr[i]).length;

  class Scene {
    constructor(ctx,width,height,data,prev,algo) {
      this.ctx=ctx;
      this.width=width;
      this.height=height;
      this.data=data;
      this.vars=data.vars;
      this.old=prev?.vars || {};
      this.algo=algo;
      this.small=width<550;
      this.pad=this.small?12:25;
      this.w=width-2*this.pad;
      this.cx=width/2;
      this.items=new Map();
    }
    put(key,kind,coords,color,extra) {
      this.items.set(key,{key,kind,coords,color,alpha:1,...extra});
    }
    text(id,value,x,y,width,size=16,color=ink,weight=600,extra={}) {
      if (value==='') return;
      const text=str(value);
      this.ctx.font=font(size,weight);
      const len=this.ctx.measureText(text).width;
      const fitted=Math.min(size,Math.max(this.small?11:12,size*width/Math.max(1,len)));
      this.put(id,'text',[x,y,width,fitted],color,{text,weight,...extra});
    }
    box(id,x,y,w,h,color=quiet,level=0,radius=9,extra={}) {
      this.put(id,'box',[x,y,w,h,Math.min(radius,w/2,h/2),level],color,extra);
    }
    tile(id,value,x,y,w,h,color=blue,level=0,size=18,extra={}) {
      this.box(id,x,y,w,h,color,level,Math.min(w,h)*.2,extra);
      this.text(id+'/v',value,x,y,w-Math.min(w*.15,12),Math.min(size,h*.63),
        level===2?base:level===1?color:ink,level===2?750:620,extra);
    }
    line(id,x,y,u,v,color=quiet,width=2,opts={}) {
      this.put(id,'line',[x,y,u,v,width,opts.bend||0],color,opts);
    }
    dot(id,x,y,r,color=blue,level=2) {this.box(id,x,y,2*r,2*r,color,level,r)}
    // 固定说明区给图形留出稳定的空间，长句按实测字宽换行。
    lines(value,maxWidth,size,weight) {
      this.ctx.font=font(size,weight);
      const lines=[];
      let line='';
      for(const ch of str(value)){
        if(line && this.ctx.measureText(line+ch).width>maxWidth) {lines.push(line);line=''}
        line+=ch;
      }
      if(line) lines.push(line);
      return lines;
    }
    frame(subtitle='',caption='') {
      const {cx,w,small,height:H}=this;
      const fs=small?14:16;
      const top=this.lines(subtitle,w,fs,550);
      const foot=this.lines(caption,w-18,fs,550);
      const leading=fs*1.46;
      const short=H<370;
      const topH=top.length?Math.max(short?38:small?54:48,top.length*leading+14):10;
      const bottomH=foot.length?Math.max(short?48:small?60:54,foot.length*leading+22):12;
      top.forEach((t,i)=>this.text('subtitle'+i,t,cx,topH/2+leading*(i-(top.length-1)/2),w,fs,soft,550));
      if(foot.length) {
        const y=H-bottomH/2-5;
        if(!this.algo.recorded)this.box('caption-box',cx,y,w,bottomH-8,blue,-1,10);
        foot.forEach((t,i)=>this.text('caption'+i,t,cx,y+leading*(i-(foot.length-1)/2),w-16,fs,ink,550));
      }
      this.top=topH+5;
      this.h=H-this.top-bottomH-10;
      this.cy=this.top+this.h/2;
      this.bottom=this.top+this.h;
    }
    row(id,arr,y,{x=this.pad,w=this.w,h=38,max=66,gap=5,style=()=>[],size=17,track=false}={}) {
      const pitch=Math.min(max,w/arr.length);
      const left=x+(w-pitch*arr.length)/2;
      arr.forEach((v,i)=>{
        const [color=blue,level=0]=style(i,v);
        const key=id+':'+(track?keyFor(arr,i):i);
        this.tile(key,v,left+pitch*(i+.5),y,pitch-Math.min(pitch*.13,gap),h,color,level,size,{travel:track});
      });
      return i=>left+(i+.5)*pitch;
    }
    // 标签与数值各占一行，宽度相同，位数变化不挤动相邻单元。
    stats(id,entries,y,w=this.w,cx=this.cx,height=54) {
      const pitch=Math.min(196,w/entries.length);
      entries.forEach(([name,v,c=blue],i)=>{
        const x=cx+pitch*(i-(entries.length-1)/2);
        this.box(id+i,x,y,pitch-6,height,c,-1);
        this.text(id+i+'name',name,x,y-height*.21,pitch-12,clamp(height*.29,11,14),soft,500);
        this.text(id+i+'val',v,x,y+height*.18,pitch-12,Math.min(22,height*.41),c,700);
      });
    }
  }

  function draw(ctx,item) {
    const {kind,color:c,coords:p,alpha}=item;
    if(alpha<=0) return;
    const [x,y,w,h,r,level]=p;
    ctx.globalAlpha=alpha;
    if(kind==='text') {
      ctx.font=font(h,item.weight);
      ctx.fillStyle=c;
      ctx.fillText(item.text,x,y,Math.max(1,w));
    } else if(kind==='box'){
      ctx.beginPath();
      ctx.roundRect(x-w/2,y-h/2,w,h,Math.max(0,r));
      const fill=level>=1?mix(.27,.98,level-1):mix(.085,.17,level);
      const g=ctx.createLinearGradient(0,y-h/2,0,y+h/2);
      g.addColorStop(0,blend(base,c,fill));
      g.addColorStop(1,blend(base,c,fill*.78));
      ctx.fillStyle=g;
      if(level>1 && w>12 && h>12) {ctx.shadowBlur=11*(level-1);ctx.shadowColor=c+'45'}
      ctx.fill();
      ctx.shadowBlur=0;
      ctx.lineWidth=level>.5?1.5:1;
      ctx.strokeStyle=blend(base,c,clamp(.44+.38*level,.18,1));
      ctx.stroke();
    } else {
      const mx=(x+w)/2, my=(y+h)/2+level*2;
      ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=r;
      ctx.beginPath(); ctx.moveTo(x,y);ctx.quadraticCurveTo(mx,my,w,h);
      if(item.dash) ctx.setLineDash([4,5]);
      ctx.stroke();
      if(item.dash) ctx.setLineDash([]);
      if(item.pulse!=null) {
        // 沿当前曲线走一遍，提示这一步传播的方向。
        const t=item.pulse,u=1-t;
        ctx.fillStyle=ink;
        ctx.beginPath();
        ctx.arc(u*u*x+2*u*t*mx+t*t*w,u*u*y+2*u*t*my+t*t*h,3.5*Math.sin(Math.PI*t),0,Math.PI*2);
        ctx.fill();ctx.fillStyle=c;
      }
      if(item.arrow) {
        const a=Math.atan2(h-my,w-mx);
        ctx.beginPath();ctx.moveTo(w,h);
        for(const d of [-.52,.52])ctx.lineTo(w-8*Math.cos(a+d),h-8*Math.sin(a+d));
        ctx.closePath();ctx.fill();
      }
    }
  }

  function tween(from,to,t) {
    const result=new Map();
    // 先擦去消失的对象，再让新对象进入；文字不会叠成两层。
    for(const [key,item] of from) if(!to.has(key) && t<.45)
      result.set(key,{...item,alpha:item.alpha*(1-t/.45)});
    for(const [key,b] of to) {
      const a=from.get(key);
      if(!a || a.kind!==b.kind) {
        const coords=b.coords.slice();
        if(b.kind==='line') {
          coords[2]=mix(coords[0],coords[2],t);
          // 截取二次曲线的前 t 段，折返弧线从起点沿固定轨迹延伸。
          coords[3]=mix(coords[1],coords[3],t)+4*coords[5]*t*(1-t);
          coords[5]*=t*t;
        } else coords[1]+=8*(1-t);
        result.set(key,{...b,coords,alpha:t});
        continue;
      }
      const coords=b.coords.map((n,i)=>mix(a.coords[i],n,t));
      const swap=b.travel && Math.abs(b.coords[0]-a.coords[0])>5;
      if(swap && b.bar) {
        // 较高的柱子从上方越过，数字随柱移动。
        coords[1]+=b.lift*Math.sin(Math.PI*t);
      }
      if(swap && !b.bar) coords[1]+=Math.sign(a.coords[0]-b.coords[0])*Math.sin(Math.PI*t)*22;
      const changing=a.text!==b.text;
      if(changing) coords[1]+=t<.42?-t*12:(1-t)*9;
      const alpha=changing?(t<.42?a.alpha*(1-t/.42):(t-.42)/.58):mix(a.alpha,b.alpha,t);
      const pulse=b.kind==='line' && b.color!==a.color && [gold,mint,blue].includes(b.color) ? t : null;
      const color=b.kind==='text' && (a.color===base || b.color===base)
        ? (t<.68?a.color:b.color) : blend(a.color,b.color,t);
      result.set(key,{...(changing && t<.42?a:b),coords,alpha,color,pulse});
    }
    return result;
  }

  class Player {
    constructor(canvas,type,algo) {
      this.canvas=canvas;
      this.ctx=canvas.getContext('2d');
      this.type=type;
      this.algo=algo;
      this.resize();
    }
    resize() {
      const {width,height}=this.canvas.getBoundingClientRect();
      const ratio=window.devicePixelRatio||1;
      // 大屏与专注模式等比例放大文字和几何图形，避免只让空白变大。
      this.zoom=clamp(Math.min(width/745,height/395),1,2.35);
      this.width=width/this.zoom;this.height=height/this.zoom;
      this.canvas.width=Math.round(width*ratio);
      this.canvas.height=Math.round(height*ratio);
      this.ctx.scale(ratio*this.zoom,ratio*this.zoom);
      this.ctx.textAlign='center';this.ctx.textBaseline='middle';
      this.ctx.lineJoin='round';this.ctx.lineCap='round';
      this.visible=null;
    }
    clear(){this.ctx.clearRect(0,0,this.width,this.height)}
    stop_animation(){cancelAnimationFrame(this.raf)}
    set_initial_data(initial){this.initial=initial}
    render(step,prev,speed) {
      this.stop_animation();
      const scene=new Scene(this.ctx,this.width,this.height,step,prev,this.algo);
      const c=step.vars.concept;
      const layout=step.type==='preview'?layouts.intro:c && layouts[c.kind];
      if(layout) layout(scene,c);
      else layouts.trace(scene,this.type,this.initial);
      const to=scene.items, from=this.visible;
      const duration=Math.min(410,speed*.56);
      const paint=items=>{
        this.clear();
        for(const item of items.values()) if(!item.barLabel) draw(this.ctx,item);
        for(const item of items.values()) if(item.barLabel) draw(this.ctx,item);
        this.visible=items;
      };
      this.canvas.setAttribute('aria-label',[this.algo.title,scene.description||step.vars.phase||c?.phase||c?.caption].filter(Boolean).join('，'));
      if(!from || duration<45 || motion.matches) return paint(to);
      const start=performance.now();
      const animate=now=>{
        const p=clamp((now-start)/duration,0,1);
        if(p>=1 || motion.matches) {paint(to);return}
        paint(tween(from,to,p*p*(3-2*p)));
        this.raf=requestAnimationFrame(animate);
      };
      this.raf=requestAnimationFrame(animate);
    }
  }
  return {Player,layouts,ink,soft,blue,mint,gold,violet,red,quiet,base,clamp,mix,split,keyFor,str};
})();
