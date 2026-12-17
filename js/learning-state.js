// 大话算法 — 本地学习进度
(function () {
  'use strict';

  const STORAGE_KEY = 'dh_learning_state_v3';

  function emptyState() {
    return {
      version: 3,
      favorites: [],
      completedDemos: [],
      visitedChapters: [],
      last: null,
    };
  }

  function normalize(raw) {
    const state = emptyState();
    if (!raw || typeof raw !== 'object') return state;
    state.favorites = Array.isArray(raw.favorites) ? raw.favorites.filter(v => typeof v === "string") : [];
    state.completedDemos = Array.isArray(raw.completedDemos)
      ? [...new Set(raw.completedDemos.filter(value => typeof value === 'string'))]
      : [];
    state.visitedChapters = Array.isArray(raw.visitedChapters)
      ? [...new Set(raw.visitedChapters.map(Number).filter(Number.isInteger))]
      : [];
    if (raw.last && Number.isInteger(Number(raw.last.chapter))) {
      state.last = {
        chapter: Number(raw.last.chapter),
        algorithm: typeof raw.last.algorithm === 'string' ? raw.last.algorithm : null,
        mode: typeof raw.last.mode === 'string' ? raw.last.mode : null,
        step: Number.isInteger(Number(raw.last.step)) ? Number(raw.last.step) : 0,
      };
    }
    return state;
  }

  // 仅首次读取同源 v2 进度，以后独立保存。禁用本地存储时仍可播放。
  const memory = new Map();
  function get(key) {
    if (memory.has(key)) return memory.get(key);
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function put(key, value) {
    try { localStorage.setItem(key, value); memory.delete(key); }
    catch { memory.set(key, String(value)); }
  }
  function load() {
    try {
      const raw = get(STORAGE_KEY);
      if (raw !== null) return normalize(JSON.parse(raw));
      return save(JSON.parse(get('dh_learning_state_v2') || 'null'));
    } catch { return emptyState(); }
  }

  function save(state) {
    const normalized = normalize(state);
    put(STORAGE_KEY, JSON.stringify(normalized));
    return normalized;
  }

  function demoId(chapter, algorithm) {
    return `${String(Number(chapter)).padStart(2, '0')}:${algorithm}`;
  }

  function visitChapter(chapter) {
    const state = load();
    const id = Number(chapter);
    if (!state.visitedChapters.includes(id)) state.visitedChapters.push(id);
    state.last = {
      chapter: id,
      algorithm: state.last && state.last.chapter === id ? state.last.algorithm : null,
      mode: state.last && state.last.chapter === id ? state.last.mode : null,
      step: state.last && state.last.chapter === id ? state.last.step : 0,
    };
    return save(state);
  }

  function updateLast(chapter, algorithm, mode, step) {
    const state = load();
    const id = Number(chapter);
    if (!state.visitedChapters.includes(id)) state.visitedChapters.push(id);
    state.last = {
      chapter: id,
      algorithm: algorithm || null,
      mode: mode || null,
      step: Math.max(-1, Number(step) || 0),  // -1 为理解动画的问题预览
    };
    return save(state);
  }

  function markDemoComplete(chapter, algorithm) {
    const state = load();
    const id = demoId(chapter, algorithm);
    if (!state.completedDemos.includes(id)) state.completedDemos.push(id);
    return save(state);
  }

  function completedChapterIds(siteIndex, state) {
    if (!siteIndex || !Array.isArray(siteIndex.chapters)) return [];
    const current = state || load();
    const completed = new Set(current.completedDemos);
    return siteIndex.chapters
      .filter(chapter => {
        const algorithms = Array.isArray(chapter.algorithms) ? chapter.algorithms : [];
        return algorithms.length > 0
          && algorithms.every(algo => completed.has(demoId(chapter.id, algo.key)));
      })
      .map(chapter => Number(chapter.id));
  }

  function reset() {
    return save({...emptyState(), favorites: load().favorites});
  }

  window.DHLearning = {
    get, put,
    STORAGE_KEY,
    load,
    save,
    demoId,
    visitChapter,
    updateLast,
    markDemoComplete,
    completedChapterIds,
    reset,
  };
})();
