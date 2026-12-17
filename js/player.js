'use strict';
const $ = selector => document.querySelector(selector);
const chapter = UI.chapters[CHAPTER_NUM];
const tabs = $('#algo-tabs'), modes = $('#mode-tabs'), seek = $('#seek');
const engine = new TraceEngine('viz-canvas','code-body','var-grid','callstack');
const savedAtOpen = DHLearning.load().last;
const savedHere = savedAtOpen?.chapter === CHAPTER_NUM ? savedAtOpen : null;
const requested = new URLSearchParams(location.search).get('algo');
const owns = key => Object.prototype.hasOwnProperty.call(ALGOS,key);
let currentKey = owns(requested) ? requested : owns(savedHere?.algorithm) ? savedHere.algorithm : Object.keys(ALGOS)[0];
let currentMode;
const positions = new Map();
const chooser = $('#mobile-algorithms');
const compact = matchMedia('(max-width:900px)');

function setView(view) {
  document.body.dataset.mobileView=view;
  document.querySelectorAll('[data-view]').forEach(btn=>btn.setAttribute('aria-pressed',String(view===btn.dataset.view)));
  if(view==='code' && engine.currentStep>=0) engine._highlight_line(engine.algo.steps[engine.currentStep].line-1);
}

function scrollButtons() {
  const arrows=[$('#earlier'),$('#later')];
  if (compact.matches) {
    arrows.forEach((btn,i)=>{
      btn.hidden=false;
      btn.disabled=chooser.selectedIndex===(i ? chooser.length-1 : 0);
      btn.setAttribute('aria-label',i?'下一个算法':'上一个算法');
    });
    return;
  }
  arrows.forEach((btn,i)=>btn.setAttribute('aria-label',i?'向右滚动算法列表':'向左滚动算法列表'));
  const overflow=tabs.scrollWidth-tabs.clientWidth;
  const threshold=arrows[0].hidden ? 1 : arrows[0].offsetWidth*2+2*parseFloat(getComputedStyle($('.choose')).gap);
  arrows.forEach(btn=>btn.hidden=overflow<=threshold);
  arrows[0].disabled=tabs.scrollLeft<=1;
  arrows[1].disabled=tabs.scrollLeft>=overflow-1;
}

function progress() {
  const completed=new Set(DHLearning.load().completedDemos);
  let done=0;
  for (const [index,btn] of [...tabs.children].entries()) {
    const full=completed.has(DHLearning.demoId(CHAPTER_NUM,btn.dataset.key));
    if(full) done++;
    chooser.options[index].textContent=(full?'✓ ':'')+(index+1)+' / '+tabs.childElementCount+'　'+btn.textContent;
    btn.classList.toggle('completed',full);
    btn.setAttribute('aria-pressed',String(btn.dataset.key===currentKey));
  }
  $('#chapter-progress-text').textContent=`本章已完成 ${done} / ${tabs.childElementCount}`;
}

function breakpointLabel() {
  const count=engine.breakpoints.size, button=$('#btn-to-bp');
  button.disabled=!count;
  button.textContent=count?'运行到断点 ('+count+')':'点击行号设断点';
}

function loadAlgorithm(key,mode=null,restore=null) {
  engine.stop_play();
  currentKey=key;
  chooser.value=key;
  const raw=ALGOS[key];
  currentMode=raw.modes ? (Object.hasOwn(raw.modes,mode)?mode:raw.defaultMode) : null;
  const active=currentMode ? raw.modes[currentMode] : raw;
  const concept=currentMode==='concept' || (!currentMode && active.steps.some(s=>s.vars?.concept));
  const position=restore ?? positions.get(key+'|'+currentMode) ?? (concept?-1:0);
  modes.replaceChildren();
  for(const name of Object.keys(raw.modes || {})) {
    const btn=document.createElement('button');
    btn.className='btn';
    btn.innerHTML=UI.icon(name==='trace'?'code':'screen');
    btn.append(raw.modeLabels[name]);
    btn.setAttribute('aria-pressed',String(name===currentMode));
    btn.onclick=()=>{
      if(currentMode===name) return;
      loadAlgorithm(key,name);
      setView(name==='trace'?'code':'animation');
    };
    modes.append(btn);
  }
  const algo=chapter.algorithms.find(a=>a.key===key);
  const next=chapter.algorithms[chapter.algorithms.indexOf(algo)+1];
  const following=UI.chapters[CHAPTER_NUM+1];
  $('#next').href=next?UI.href(CHAPTER_NUM,next.key):following?UI.href(following.id):'../index.html';
  $('#next').innerHTML=(next?'下一演示':following?'下一章':'学习地图')+UI.icon('arrow');
  $('#next').title=next?.title||following?.title||'返回学习地图';
  $('#source').innerHTML=UI.icon('code')+(concept?'伪代码':'C 代码');
  $('#demoTitle').innerHTML=UI.icon('screen')+raw.title;
  document.title=raw.title+' · 第 '+CHAPTER_NUM+' 章 · 大话算法';
  UI.bookmark($('#save'),chapter,algo);
  progress();
  scrollButtons();
  const selected=tabs.querySelector('[aria-pressed=true]');
  tabs.scrollLeft+=selected.getBoundingClientRect().left-tabs.getBoundingClientRect().left+(selected.clientWidth-tabs.clientWidth)/2;
  $('#notice').hidden=true;
  $('#var-grid').scrollTop=0;
  $('.stage').scrollTo(0,0);
  engine.load(active,position);
  breakpointLabel();
  try {history.replaceState(null,'',UI.href(CHAPTER_NUM,key))} catch { /* 部分浏览器限制本地文件的地址更新。 */ }
}

for(const {key,title} of chapter.algorithms) {
  const btn=document.createElement('button');
  btn.className='algo-tab';
  btn.dataset.key=key;
  btn.textContent=title;
  btn.onclick=()=>{
    if(key!==currentKey) {
      setView('animation');
      loadAlgorithm(key);
    }
  };
  tabs.append(btn);
  chooser.add(new Option(title,key));
}
document.addEventListener('dh:stepchange',({detail})=>{
  const {currentStep,total,atEnd}=detail;
  Recap.update(engine.algo,atEnd,detail.playing);
  const preview=currentStep<0;
  const start=$('#start-trace');
  start.hidden=!(preview || engine.algo.recorded && currentStep===0);
  start.querySelector('span').textContent=preview?'开始演示':'开始执行';
  $('#step-label').textContent=preview?'':'步骤 ';
  $('#step-cur').textContent=preview?'预览':currentStep+1;
  seek.min=engine.algo.recorded?1:0;
  seek.max=total;
  seek.value=currentStep+1;
  seek.style.setProperty('--p',((seek.value-seek.min)/Math.max(1,total-seek.min)*100)+'%');
  seek.setAttribute('aria-valuetext',(preview?'问题预览':'第 '+(currentStep+1)+' 步')+'，共 '+total+' 步');
  positions.set(currentKey+'|'+currentMode,currentStep);
  const state=DHLearning.updateLast(CHAPTER_NUM,currentKey,currentMode,currentStep);
  if(atEnd && !state.completedDemos.includes(DHLearning.demoId(CHAPTER_NUM,currentKey))) {
    DHLearning.markDemoComplete(CHAPTER_NUM,currentKey);
    progress();
  }
});

// 窄屏切到代码视图时也要能切回理解动画，专注模式保留同一个模式开关。
function positionModes() {
  if (compact.matches && !document.body.classList.contains('focus')) $('.choose').append(modes);
  else $('#expand').before(modes);
}
compact.addEventListener('change',positionModes);
function focusMode(on) {
  document.body.classList.toggle('focus',on);
  positionModes();
  $('#expand').innerHTML=UI.icon(on?'shrink':'expand')+(on?'退出专注':'专注模式');
  $('#expand').setAttribute('aria-pressed',String(on));
}
$('#expand').onclick=()=>focusMode(!document.body.classList.contains('focus'));
$('#code-body').addEventListener('click',breakpointLabel);
$('#start-trace').onclick=()=>{
  $('#btn-play').focus({preventScroll:true});
  engine.start_play();
};
$('#recap-open').addEventListener('click',()=>setView('animation'));
$('#btn-play').onclick=()=>engine.playing?engine.stop_play():engine.start_play();
$('#btn-step').onclick=()=>{engine.stop_play();engine.step_forward()};
$('#btn-back').onclick=()=>{engine.stop_play();engine.step_backward()};
$('#btn-reset').onclick=()=>engine.reset();
$('#btn-to-bp').onclick=()=>{engine.stop_play();engine.play_to_bp()};
$('#font-dec').onclick=()=>engine.font_dec();
$('#font-inc').onclick=()=>engine.font_inc();
chooser.onchange=()=>tabs.children[chooser.selectedIndex].click();
function browse(direction) {
  if(compact.matches) tabs.children[chooser.selectedIndex+direction]?.click();
  else tabs.scrollBy({left:direction*tabs.clientWidth*.8});
}
$('#earlier').onclick=()=>browse(-1);
$('#later').onclick=()=>browse(1);
compact.addEventListener('change',scrollButtons);
tabs.onscroll=scrollButtons;
seek.oninput=()=>{engine.stop_play();engine.go_to_step(Number(seek.value)-1)};
document.querySelectorAll('[data-view]').forEach(btn=>btn.onclick=()=>setView(btn.dataset.view));

const compactPlay=$('#compact-play');
compactPlay.checked=DHLearning.get('dh3_compact')!=='false';
compactPlay.onchange=()=>DHLearning.put('dh3_compact',String(compactPlay.checked));
const speed=$('#speed-slider');
speed.value=DHLearning.get('dh3_speed')||'5';
function updateSpeed() {
  const label=(765/engine.get_speed()).toFixed(2).replace(/\.?0+$/,'')+'×';
  $('#rate').textContent=$('#speed').textContent=label;
  speed.setAttribute('aria-valuetext',label);
}
speed.oninput=()=>{
  DHLearning.put('dh3_speed',speed.value);
  updateSpeed();
  if(engine.playing) {
    clearTimeout(engine.playTimer);
    engine.playTimer=setTimeout(()=>engine._play_loop(),engine.get_speed());
  }
};
document.addEventListener('click',e=>{if(!e.target.closest('details')) $('details').open=false});
document.addEventListener('dh:search',()=>{engine.stop_play();$('details').open=false});
document.addEventListener('keydown',e=>{
  if(e.isComposing || e.altKey || e.ctrlKey || e.metaKey || $('dialog[open]')) return;
  if(e.key==='Escape') {
    if($('details').open) $('details').open=false;
    else focusMode(false);
    return;
  }
  if(e.target.closest('input,select,textarea,summary,[contenteditable]')) return;
  if(e.key===' ' && e.target.closest('button,a')) return;
  const selector={' ':'#btn-play',ArrowLeft:'#btn-back',ArrowRight:$('#recap-open').hidden?'#btn-step':'#recap-open',r:'#btn-reset'}[e.key.length===1?e.key.toLowerCase():e.key];
  if(selector) {e.preventDefault();$(selector).click()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden) engine.stop_play()});
window.addEventListener('pagehide',()=>engine.stop_play());
new ResizeObserver(()=>engine.redraw()).observe(engine.canvas);
new ResizeObserver(scrollButtons).observe(tabs);
new ResizeObserver(()=>{if(engine.currentStep>=0) engine._highlight_line(engine.algo.steps[engine.currentStep].line-1)}).observe(engine.codeBody);
updateSpeed();
focusMode(false);
setView('animation');
const saved=savedHere?.algorithm===currentKey?savedHere:null;
loadAlgorithm(currentKey,saved?.mode,saved?.step);
