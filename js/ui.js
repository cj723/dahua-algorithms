'use strict';
const UI = (() => {
  const paths = {
    map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',
    list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
    save:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4z',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
    close:'M6 6l12 12M6 18L18 6', arrow:'M4 12h16m-7-7 7 7-7 7',
    play:'M6 4l13 8-13 8z', pause:'M7 5v14M17 5v14',
    reset:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
    flag:'M5 22V4q3-3 8-1t8 0v11q-4 2-8 0t-8 0',
    target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 1v5m0 12v5M1 12h5m12 0h5M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
    book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
    screen:'M2 4h20v14H2zM8 22h8m-4-4v4M10 8l5 3-5 3z',
    back:'M5 5v14m14-14L9 12l10 7z',step:'M19 5v14M5 5l10 7-10 7z',
    code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
    expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    shrink:'M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4',
    check:'M4 12l5 5L20 6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
    settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 4h4v6H7zM13 14h4v6h-4z',
    up:'M5 14l7-7 7 7',terminal:'M4 5l7 7-7 7m9-1h8',
    vars:'M9 3H7Q5 3 5 5v4l-3 3 3 3v4q0 2 2 2h2M15 3h2q2 0 2 2v4l3 3-3 3v4q0 2-2 2h-2'
  };
  const icon = name => `<svg aria-hidden="true" class="icon i-${name}" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
  document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  const {chapters} = ALGO_SITE_INDEX;
  const prefix = document.body.hasAttribute('data-mobile-view') ? '' : 'chapters/';
  const href = (id,key) => prefix+'ch'+String(id).padStart(2,'0')+'.html'+(key?'?algo='+encodeURIComponent(key):'');
  const id = (ch,algo) => DHLearning.demoId(ch.id,algo.key);
  const items = chapters.flatMap(ch => [{ch,title:ch.title},...ch.algorithms.map(a=>({ch,...a}))]);
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/0[-–]?1背包/g,'零一背包').replace(/[\s_()–-]/g,'');
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label','搜索算法或章节');
  dialog.innerHTML = `<div class="find-field">${icon('search')}<input type="search" autofocus placeholder="搜索算法、章号或章节名称" aria-label="搜索算法或章节" autocomplete="off"><button class="iconbtn" aria-label="关闭搜索">${icon('close')}</button></div><div class="find-list"></div>`;
  document.body.append(dialog);
  const input = dialog.querySelector('input'), results = dialog.querySelector('.find-list');
  let index;
  function select(n) {
    if (!results.firstElementChild?.matches('a')) return;
    results.children[index]?.removeAttribute('aria-selected');
    index = (n + results.children.length) % results.children.length;
    results.children[index].setAttribute('aria-selected','true');
    results.children[index].scrollIntoView({block:'nearest'});
  }
  function find() {
    const q = normalize(input.value);
    const list = items.filter(({ch,key,title}) => !q ? !key :
      normalize(title+' '+(key||'')).includes(q) || (!key && normalize('第'+ch.id+'章').includes(q)));
    results.replaceChildren();
    list.forEach(({ch,key,title},i) => {
      const link = document.createElement('a');
      link.href = href(ch.id,key);
      link.textContent = title;
      const meta = document.createElement('small');
      meta.textContent = '第 '+ch.id+' 章'+(key?' · '+ch.title:'');
      link.append(meta);
      link.onpointermove = () => { if (index!==i) select(i); };
      link.onclick = () => dialog.close();
      results.append(link);
    });
    if (!list.length) results.innerHTML='<p class="empty">没有找到匹配的演示，试试章号或更短的关键词。</p>';
    results.scrollTop=0;
    select(0);
  }
  function search() {
    document.dispatchEvent(new Event('dh:search'));
    input.value='';
    dialog.showModal();
    find();
    input.focus();
  }
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog) dialog.close()};
  input.oninput=find;
  input.onkeydown=e=>{
    if(e.isComposing) return;
    if(e.key==='Enter') results.querySelector('a[aria-selected]')?.click();
    if(['ArrowDown','ArrowUp'].includes(e.key)) {
      e.preventDefault();
      select(index+(e.key==='ArrowDown'?1:-1));
    }
  };
  document.querySelectorAll('[data-search]').forEach(el=>el.onclick=search);
  document.addEventListener('keydown',e=>{
    if(e.key==='/' && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]') && !e.target.closest('input,textarea')) {
      e.preventDefault();
      search();
    }
  });
  function bookmark(button,ch,a) {
    const key=id(ch,a);
    function draw() {
      const on=DHLearning.load().favorites.includes(key);
      button.innerHTML=icon('save');
      button.setAttribute('aria-pressed',String(on));
      button.title=(on?'取消收藏':'收藏')+' · '+a.title;
      button.setAttribute('aria-label',button.title);
      button.classList.toggle('bookmarked',on);
    }
    button.onclick=()=>{
      const state=DHLearning.load(), saved=new Set(state.favorites);
      if(saved.has(key)) saved.delete(key); else saved.add(key);
      state.favorites=[...saved];
      DHLearning.save(state);
      draw();
      document.dispatchEvent(new Event('dh:bookmark'));
    };
    draw();
  }
  return {icon,chapters,href,id,bookmark};
})();
