'use strict';
const {chapters,id,href,icon,bookmark}=UI;
const $=s=>document.querySelector(s);
const {algorithmCount}=ALGO_SITE_INDEX;
const nodes=$('#islands'), trail=$('#trail'), card=$('#preview');
const filter=$('#library select');
let current, done, last, saved, hoverTimer;
$('#chapterCount').append(chapters.length+' 个章节');
$('#demoCount').append(algorithmCount+' 个算法演示');

// 沿用 v2 中入门、练习、推演和学成四个节点的插画。
const milestones = {0:'student',14:'practice',19:'thinking',22:'engineer'};
function sprite(i) {
  if (milestones[i]) return `<img class="sprite mascot" src="assets/mascots/${milestones[i]}-dog.png" alt="" decoding="async">`;
  // 每行的实际图标中心略有偏移，在 CSS 中对齐图集。
  const x=[135,380,626,875,1129,125,377,621,874,1130,130,373,622,876,1129,127,370,613,862,1122,126,368,625][i];
  const y=[134,391,642,881,1124][Math.floor(i/5)];
  return `<span class="sprite" aria-hidden="true" style="--x:${(x-125)/1004*100}%;--y:${(y-125)/1004*100}%;--clip:${i===1?5:1}%"></span>`;
}

function hidePreview() {
  clearTimeout(hoverTimer);
  card.hidden=true;
  preview(null);
}
function showPreview(node,ch) {
  hidePreview();
  if (innerWidth < 740 || !matchMedia('(hover:hover)').matches) return;
  hoverTimer=setTimeout(()=>{
    const box=node.getBoundingClientRect();
    card.querySelector('h3').textContent=ch.title;
    card.querySelector('p').textContent=ch.algorithms.length+' 个演示 · '+ch.algorithms.slice(0,3).map(a=>a.title).join('、')+(ch.algorithms.length>3?' 等':'');
    card.hidden=false;
    const x=box.right+20+card.offsetWidth>innerWidth ? box.left-card.offsetWidth-20 : box.right+20;
    card.style.left=x+'px';
    card.style.top=Math.max(10,Math.min(innerHeight-card.offsetHeight-10,box.top-65))+'px';
    preview(ch.id);
  },280);
}

function locate(ch) {
  const node=nodes.children[ch.id];
  node.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  node.focus({preventScroll:true});
}
function drawMap() {
  $('#done').innerHTML=`<b>${done.size}</b> / ${algorithmCount} 个演示`;
  $('#chaptersDone').textContent=`已完成 ${DHLearning.completedChapterIds(ALGO_SITE_INDEX).length} / ${chapters.length} 章`;
  $('#start').innerHTML=(last?'继续学习':'开始学习')+icon('arrow');
  $('#start').href=href(current.id,last?.key);
  $('#position').textContent=last?`第 ${current.id} 章 · ${last.title}`:'';
  $('#reset').disabled=!last && !done.size;
  nodes.replaceChildren();
  $('#meter').replaceChildren();
  for(const ch of chapters) {
    const count=ch.algorithms.filter(a=>done.has(id(ch,a))).length;
    const full=count===ch.algorithms.length;
    const label=`第 ${ch.id} 章 · ${ch.title}，已完成 ${count} / ${ch.algorithms.length} 个演示`;
    const bar=document.createElement('button');
    bar.style.setProperty('--pct',count/ch.algorithms.length*100+'%');
    bar.title=label;
    bar.setAttribute('aria-label',label);
    bar.onclick=()=>locate(ch);
    $('#meter').append(bar);
    const node=document.createElement('a');
    node.className='island'+(full?' finished':'')+(ch===current?' current':'');
    node.href=href(ch.id,ch===current?last?.key:null);
    node.setAttribute('aria-label',label);
    if(ch===current) node.setAttribute('aria-current','step');
    node.innerHTML=sprite(ch.id)+`<strong>${ch.title}</strong><span class="number">第 ${ch.id} 章 · ${ch.algorithms.length} 个演示${full?icon('check'):''}</span>`;
    node.onpointerenter=e=>{if(e.pointerType==='mouse') showPreview(node,ch)};
    node.onpointerleave=node.onblur=hidePreview;
    node.onfocus=()=>{if(node.matches(':focus-visible')) showPreview(node,ch)};
    nodes.append(node);
  }
  layout();
}

// DOM 始终按书中章节排序，折返路线随列数重新计算。
function layout() {
  if ($('#world').hidden) return;
  const cols=Number(getComputedStyle(nodes).getPropertyValue('--cols'));
  const list=[...nodes.children];
  list.forEach((node,i)=>{
    const row=Math.floor(i/cols), col=i%cols;
    node.style.gridArea=(row+1)+' / '+(row%2?cols-col:col+1);
  });
  const base=trail.getBoundingClientRect();
  const points=list.map(node=>{
    const box=node.firstElementChild.getBoundingClientRect();
    return {x:box.left+box.width/2-base.left,y:box.top+box.height*.5-base.top};
  });
  let paths='';
  points.forEach(({x,y},i)=>{
    if(!i) return;
    const p=points[i-1], dx=x-p.x;
    const turn=i%cols===0;
    const arc=(i%2?-1:1)*(cols===2?15:23);
    // 三次曲线在中点处达到控制点偏移的 3/4，转弯留在标题外侧。
    const cell=base.width/cols;
    const bend=(Math.floor(i/cols)%2?1:-1)*Math.min((cell/2+4)/.75,155);
    const curve=turn ? [p.x+bend,p.y,x+bend,y] : [p.x+dx*.45,p.y+arc,x-dx*.45,y+arc];
    paths+=`<path class="${list[i-1].classList.contains('finished')?'passed':''}" d="M${p.x} ${p.y}C${curve.join(' ')} ${x} ${y}"/>`;
  });
  trail.innerHTML=paths;
}

function drawLibrary() {
  const groups=$('#groups');
  groups.replaceChildren();
  let count=0;
  for(const ch of chapters) {
    const group=document.createElement('section');
    group.className='group';
    group.innerHTML=`<h2>${sprite(ch.id)}<a href="${href(ch.id)}"><small>第 ${ch.id} 章</small>${ch.title}</a></h2>`;
    for(const a of ch.algorithms) {
      const key=id(ch,a), full=done.has(key);
      if(location.hash==='#saved' && !saved.has(key)) continue;
      if(filter.value==='todo' && full || filter.value==='done' && !full) continue;
      const block=document.createElement('div');
      block.className='entry';
      block.innerHTML=`<a href="${href(ch.id,a.key)}">${a.title}${full?icon('check'):''}</a><button class="iconbtn"></button>`;
      bookmark(block.lastElementChild,ch,a);
      group.append(block);
      count++;
    }
    if(group.children.length>1) groups.append(group);
  }
  $('#library h1').innerHTML=(location.hash==='#saved'?'我的收藏':'演示目录')+`<small>${count} 个演示</small>`;
  if(!count) groups.innerHTML='<p class="empty">'+(location.hash==='#saved' && !saved.size?'在演示目录或播放页点击书签，即可收藏演示。':'没有符合条件的演示。')+'</p>';
}

function render() {
  hidePreview();
  const state=DHLearning.load();
  current=chapters.find(c=>c.id===state.last?.chapter)||chapters[0];
  last=current.algorithms.find(a=>a.key===state.last?.algorithm);
  done=new Set(state.completedDemos);
  saved=new Set(state.favorites);
  const route=['#saved','#catalog'].includes(location.hash)?location.hash:'#map';
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.hash===route) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  $('#world').hidden=route!=='#map';
  $('#library').hidden=route==='#map';
  if(route==='#map') drawMap(); else drawLibrary();
}

document.querySelectorAll('header a').forEach(link=>{
  link.addEventListener('click',()=>{if(location.hash===link.hash) scrollTo(0,0)});
});
$('#reset').onclick=()=>{
  if(confirm('清空本机的 v3 学习进度？收藏将保留。')) {DHLearning.reset(); render();}
};
$('#locate').onclick=()=>locate(current);
$('#up').onclick=()=>scrollTo(0,0);
filter.onchange=drawLibrary;
document.addEventListener('dh:bookmark',()=>{if(location.hash==='#saved') render()});
document.addEventListener('dh:search',hidePreview);
document.addEventListener('visibilitychange',hidePreview);
window.addEventListener('scroll',hidePreview,{passive:true});
window.addEventListener('hashchange',()=>{filter.value='all';render();scrollTo(0,0)});
window.addEventListener('pageshow',e=>{if(e.persisted) render()});
window.addEventListener('storage',render);
new ResizeObserver(layout).observe(nodes);
render();
