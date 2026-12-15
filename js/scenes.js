// 题图和学习状态分开记录。刷新与自动换图共用同一顺序，一轮内不重复。
(() => {
  'use strict';
  const scenes = ['metro', 'rover', 'coin', 'chalk', 'track',
                  'study', 'ridge', 'sound', 'stacks', 'graduation'];
  const frame = document.querySelector('.scenery');
  const world = document.querySelector('#world');
  const key = 'dh_campus_scene_v3';
  const interval = 60_000;
  let last;
  try { last = sessionStorage.getItem(key); }
  catch { last = history.state?.[key]; }
  let index = scenes.indexOf(last);

  // 只加载即将显示的一张。单张加载失败时跳过它，保留当前画面。
  async function prepare() {
    for (let n = 1; n <= scenes.length; n++) {
      const next = (index + n) % scenes.length;
      if (next === index) break;
      const image = new Image();
      image.alt = '';
      image.dataset.scene = scenes[next];
      image.src = 'assets/scenes/' + scenes[next] + '.webp';
      try { await image.decode(); }
      catch { continue; }
      return { image, next };
    }
  }

  function show({ image, next }) {
    const previous = frame.lastElementChild;
    frame.append(image);
    index = next;
    try { sessionStorage.setItem(key, scenes[index]); }
    catch { history.replaceState({ ...history.state, [key]: scenes[index] }, ''); }
    if (!previous) return;
    // 新图覆盖旧图淡入，避免两张图同时降低透明度导致中间闪暗。
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !image.animate) {
      previous.remove();
    } else {
      const fade = image.animate([{opacity: 0}, {opacity: 1}], {duration: 1600, easing: 'ease-in-out'});
      fade.onfinish = () => previous.remove();
    }
  }

  let preloadTimer, changeTimer, pending, generation = 0;
  function schedule(delay) {
    const turn = ++generation;
    clearTimeout(preloadTimer);
    clearTimeout(changeTimer);
    if (document.hidden || world.hidden) return;
    if (delay) preloadTimer = setTimeout(() => { pending ??= prepare(); }, delay - 8000);
    changeTimer = setTimeout(async () => {
      const scene = await (pending ??= prepare());
      if (turn !== generation || document.hidden || world.hidden) return;
      pending = null;
      if (scene) show(scene);
      schedule(interval);
    }, delay);
  }
  const resume = () => schedule(frame.childElementCount ? interval : 0);
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('hashchange', resume);
  resume();
})();
