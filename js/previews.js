// v2 首页的章节预览，与逐步演示分开运行。
const preview = (() => {
  const ctx = document.querySelector('#previewCanvas').getContext('2d');
  ctx.scale(2,2);
  let previewFrame=0, previewAnimId=null;
  function schedule_preview(fn) {
    if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    return requestAnimationFrame(fn);
  }

  const W = 260, H = 160;

  function clear() { ctx.fillStyle = '#151926'; ctx.fillRect(0, 0, W, H); }
  function label(text, color) {
    ctx.fillStyle = 'rgba(21,25,38,0.85)'; ctx.fillRect(8, H - 28, 140, 22);
    ctx.fillStyle = color || '#abb2bf'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(text, 14, H - 12);
  }

  // ---- 第0章: 灯泡亮起 + 代码字符飘落 ----
  function anim_bulb() {
    const t = previewFrame * 0.03;
    clear();
    // Bulb
    const brightness = Math.min(1, Math.sin(t * 0.5) * 0.5 + 0.5 + t * 0.05);
    const bx = W / 2, by = 55, r = 28;
    // Glow
    if (brightness > 0.1) {
      const grd = ctx.createRadialGradient(bx, by, 5, bx, by, r + 15);
      grd.addColorStop(0, `rgba(255,220,100,${brightness * 0.6})`);
      grd.addColorStop(1, 'rgba(255,220,100,0)');
      ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(bx, by, r + 15, 0, Math.PI * 2); ctx.fill();
    }
    // Bulb body
    ctx.fillStyle = `rgba(255,220,100,${0.2 + brightness * 0.8})`;
    ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(255,220,100,${0.3 + brightness * 0.7})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.stroke();
    // Base
    ctx.fillStyle = '#5c6370'; ctx.fillRect(bx - 8, by + r - 2, 16, 10);
    // Falling code chars
    for (let i = 0; i < 15; i++) {
      const y = ((t * 30 + i * 47) % (H + 30)) - 10;
      const x = (Math.sin(i * 2.3 + t * 0.3) * 0.5 + 0.5) * (W - 20) + 10;
      const chars = '01<>{}[];+-*/=';
      ctx.fillStyle = `rgba(152,195,121,${0.1 + Math.sin(t + i) * 0.15})`;
      ctx.font = '12px monospace'; ctx.fillText(chars[i % chars.length], x, y);
    }
    label('点亮算法思维', '#e5c07b');
    previewFrame++; previewAnimId = schedule_preview(anim_bulb);
  }

  // ---- 第1章: 冒泡排序 ----
  function anim_bubble_sort() {
    const t = previewFrame * 0.04, bars = 12, bw = (W - 20) / bars;
    const arr = [5, 2, 8, 1, 9, 3, 7, 4, 6, 10, 2, 8];
    // Simulate bubble passes
    const pass = Math.floor(t) % (bars + 2);
    clear();
    for (let i = 0; i < bars; i++) {
      const h = arr[i] / 10 * (H - 50) + 15;
      const x = 10 + i * bw, y = H - h - 15;
      const isSwapping = i < bars - 1 && i === Math.floor((t * 2) % (bars - 1));
      ctx.fillStyle = isSwapping ? '#e06c75' : (i < pass ? '#98c379' : '#4a8fd4');
      ctx.fillRect(x + 1, y, bw - 2, h);
    }
    // Bubbles floating up
    for (let i = 0; i < 5; i++) {
      const by = H - 10 - ((t * 20 + i * 35) % (H - 20));
      const bx = 20 + (i * 47) % (W - 40);
      ctx.fillStyle = `rgba(74,143,212,${0.2 + Math.sin(t + i) * 0.15})`;
      ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill();
    }
    label('冒泡排序', '#4a8fd4');
    previewFrame++; previewAnimId = schedule_preview(anim_bubble_sort);
  }

  // ---- 第3章: 分而治之 ----
  function anim_divide() {
    const t = previewFrame * 0.03;
    clear();
    function draw_rect(x, y, w, h, depth) {
      if (depth > 3 || w < 20 || h < 15) {
        ctx.fillStyle = `hsl(${200 + depth * 30},60%,${40 + depth * 8}%)`;
        ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#1e2336'; ctx.strokeRect(x, y, w, h);
        return;
      }
      const split = (Math.sin(t + depth) * 0.5 + 0.5);
      if (depth % 2 === 0) {
        const mid = x + w * split;
        draw_rect(x, y, mid - x, h, depth + 1);
        draw_rect(mid, y, x + w - mid, h, depth + 1);
      } else {
        const mid = y + h * split;
        draw_rect(x, y, w, mid - y, depth + 1);
        draw_rect(x, mid, w, y + h - mid, depth + 1);
      }
    }
    draw_rect(30, 25, W - 60, H - 50, 0);
    label('分而治之', '#4a8fd4');
    previewFrame++; previewAnimId = schedule_preview(anim_divide);
  }

  // ---- 第2章: Big-O 天平 ----
  function anim_big_o() {
    const t = previewFrame * 0.025;
    clear();
    // Balance scale
    const cx = W / 2, cy = H / 2 + 10, armLen = 90;
    const tilt = Math.sin(t) * 0.25;
    ctx.strokeStyle = '#5c6370'; ctx.lineWidth = 3;
    // Stand
    ctx.beginPath(); ctx.moveTo(cx, cy + 30); ctx.lineTo(cx, cy - 40); ctx.stroke();
    // Arm
    const ax1 = cx - armLen * Math.cos(tilt), ay1 = cy - 40 - armLen * Math.sin(tilt);
    const ax2 = cx + armLen * Math.cos(tilt), ay2 = cy - 40 + armLen * Math.sin(tilt);
    ctx.beginPath(); ctx.moveTo(ax1, ay1); ctx.lineTo(ax2, ay2); ctx.stroke();
    // Pans
    ctx.strokeStyle = '#c678dd'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ax1, ay1); ctx.lineTo(ax1 - 15, ay1 + 25); ctx.lineTo(ax1 + 15, ay1 + 25); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax2, ay2); ctx.lineTo(ax2 - 15, ay2 + 25); ctx.lineTo(ax2 + 15, ay2 + 25); ctx.closePath(); ctx.stroke();
    // Labels
    ctx.fillStyle = '#c678dd'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('O(n²)', ax1, ay1 - 8); ctx.fillText('O(n)', ax2, ay2 - 8);
    // Complexity curve in background
    ctx.strokeStyle = 'rgba(198,120,221,0.15)'; ctx.lineWidth = 1;
    ctx.beginPath(); for (let x = 0; x < W; x++) { const y = H - 10 - (x / W) * (x / W) * 80; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke();
    label('复杂度度量', '#c678dd');
    previewFrame++; previewAnimId = schedule_preview(anim_big_o);
  }

  // ---- 第4章: 二分查找 ----
  function anim_binary_search() {
    const t = previewFrame * 0.03;
    clear();
    const items = 16, iw = (W - 20) / items;
    const target = 7;
    // Simulate search state
    const phase = Math.floor(t * 0.5) % 6;
    let lo = 0, hi = items - 1, mid;
    for (let p = 0; p <= phase; p++) { mid = Math.floor((lo + hi) / 2); if (mid < target) lo = mid + 1; else if (mid > target) hi = mid - 1; }
    for (let i = 0; i < items; i++) {
      const x = 10 + i * iw, y = H / 2 - 15;
      let col = '#2a3040';
      if (i >= lo && i <= hi) col = '#4a8fd4';
      if (i === mid) col = '#e5c07b';
      if (phase >= 5 && i === target) col = '#98c379';
      ctx.fillStyle = col;
      ctx.fillRect(x + 1, y, iw - 2, 30);
      ctx.fillStyle = '#fff'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(i, x + iw / 2, y + 20);
    }
    // Arrow
    if (phase < 5) {
      const ax = 10 + mid * iw + iw / 2;
      ctx.fillStyle = '#e5c07b'; ctx.beginPath();
      ctx.moveTo(ax - 5, H / 2 + 22); ctx.lineTo(ax + 5, H / 2 + 22); ctx.lineTo(ax, H / 2 + 30); ctx.fill();
    }
    label('二分查找', '#4a8fd4');
    previewFrame++; previewAnimId = schedule_preview(anim_binary_search);
  }

  // ---- 第5章: 计数排序 桶 ----
  function anim_bucket() {
    const t = previewFrame * 0.035;
    clear();
    const buckets = 8, bw = (W - 30) / buckets, maxH = H - 60;
    const counts = [2, 4, 1, 5, 3, 2, 4, 3];
    for (let i = 0; i < buckets; i++) {
      const h = counts[i] / 5 * maxH;
      const x = 15 + i * bw;
      // Bucket
      ctx.fillStyle = 'rgba(74,143,212,0.15)'; ctx.fillRect(x, H - 20 - h, bw - 4, h);
      ctx.strokeStyle = '#4a8fd4'; ctx.lineWidth = 1;
      ctx.strokeRect(x, H - 20 - h, bw - 4, h);
      // Falling numbers
      const numCount = counts[i];
      for (let n = 0; n < numCount; n++) {
        const fallProgress = ((t + i * 0.3 + n * 0.5) % 3);
        if (fallProgress < 1) {
          const ny = 20 + fallProgress * (H - 50 - h);
          ctx.fillStyle = `rgba(152,195,121,${1 - fallProgress * 0.3})`;
          ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(i + 1, x + (bw - 4) / 2, ny);
        }
      }
    }
    label('线性排序 · 桶', '#4a8fd4');
    previewFrame++; previewAnimId = schedule_preview(anim_bucket);
  }

  // ---- 第6章: 排序稳定性 ----
  function anim_stable() {
    const t = previewFrame * 0.03;
    clear();
    const items = 8, iw = (W - 20) / items;
    const data = [
      { v: 3, c: '#e06c75', id: 'A' }, { v: 1, c: '#61afef', id: 'B' }, { v: 3, c: '#e06c75', id: 'C' },
      { v: 2, c: '#98c379', id: 'D' }, { v: 1, c: '#61afef', id: 'E' }, { v: 2, c: '#98c379', id: 'F' },
      { v: 3, c: '#e06c75', id: 'G' }, { v: 1, c: '#61afef', id: 'H' }
    ];
    // Sort by value, maintain stability
    const sorted = [...data].sort((a, b) => a.v - b.v);
    const swapPhase = Math.floor(t) % 10;
    // Draw current state (interpolate between original and sorted)
    for (let i = 0; i < items; i++) {
      const targetIdx = sorted.indexOf(data[i]);
      const progress = Math.min(1, Math.max(0, swapPhase - Math.abs(targetIdx - i) * 0.5));
      const curX = 10 + i * iw + (targetIdx - i) * iw * progress;
      const y = H / 2 - 20;
      ctx.fillStyle = data[i].c; ctx.fillRect(curX + 2, y, iw - 4, 35);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(data[i].v, curX + iw / 2, y + 22);
      ctx.font = '9px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillText(data[i].id, curX + iw / 2, y + 34);
    }
    label('稳定性保持', '#4a8fd4');
    previewFrame++; previewAnimId = schedule_preview(anim_stable);
  }

  // ---- 第7章: 贪心 · 活动时间选择 ----
  function anim_greedy() {
    const t = previewFrame * 0.025;
    clear();
    // Timeline
    const timelineY = H / 2 + 20;
    ctx.strokeStyle = '#5c6370'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, timelineY); ctx.lineTo(W - 20, timelineY); ctx.stroke();
    // Activities as horizontal bars
    const acts = [
      { s: 10, e: 40 }, { s: 30, e: 60 }, { s: 50, e: 80 }, { s: 70, e: 100 },
      { s: 90, e: 130 }, { s: 120, e: 160 }, { s: 140, e: 180 }, { s: 170, e: 200 }
    ];
    const scale = (W - 40) / 220;
    acts.forEach((act, i) => {
      const x = 20 + act.s * scale;
      const w = (act.e - act.s) * scale;
      const y = timelineY - 45 + (i % 2) * 30;
      const isSelected = i === 0 || i === 3 || i === 6;
      const alpha = isSelected ? 0.8 : 0.25;
      ctx.fillStyle = isSelected ? `rgba(229,192,123,${alpha})` : `rgba(92,99,112,${alpha})`;
      ctx.fillRect(x, y, w, 18);
      ctx.strokeStyle = isSelected ? '#e5c07b' : '#5c6370';
      ctx.lineWidth = 1; ctx.strokeRect(x, y, w, 18);
      if (isSelected) {
        ctx.fillStyle = '#e5c07b'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('✓', x + w / 2, y + 13);
      }
    });
    // Greedy cursor
    const cursorX = 20 + ((t * 20) % 220) * scale;
    ctx.strokeStyle = '#e5c07b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cursorX, timelineY - 55); ctx.lineTo(cursorX, timelineY + 10); ctx.stroke();
    label('贪心选择', '#e5c07b');
    previewFrame++; previewAnimId = schedule_preview(anim_greedy);
  }

  // ---- 第8章: 爬楼梯 DP ----
  function anim_climb_stairs() {
    const t = previewFrame * 0.03;
    clear();
    const steps = 7, sw = (W - 40) / steps, baseY = H - 25;
    // Draw stairs
    for (let i = 0; i < steps; i++) {
      const x = 20 + i * sw;
      const y = baseY - i * 14;
      ctx.fillStyle = i <= Math.floor(t * 0.8) % (steps + 2) ? '#e5c07b' : '#2a3040';
      ctx.fillRect(x, y, sw - 2, 15);
      ctx.strokeStyle = '#5c6370'; ctx.strokeRect(x, y, sw - 2, 15);
      // DP value
      if (i <= Math.floor(t * 0.8) % (steps + 2)) {
        const dp = [1, 1, 2, 3, 5, 8, 13][i] || 1;
        ctx.fillStyle = '#1e2336'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(dp, x + sw / 2, y + 11);
      }
    }
    // Person jumping
    const jumpPhase = (t * 0.8) % (steps + 2);
    const curStep = Math.floor(jumpPhase);
    const px = 20 + curStep * sw + sw / 2;
    const py = baseY - curStep * 14 - 20 - Math.sin((jumpPhase % 1) * Math.PI) * 15;
    ctx.fillStyle = '#e5c07b';
    ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
    // Trail
    for (let i = 0; i < 3; i++) {
      const trailT = Math.max(0, jumpPhase - 0.3 - i * 0.2);
      const ts = Math.floor(trailT);
      if (ts >= 0 && ts < steps) {
        const tx = 20 + ts * sw + sw / 2;
        const ty = baseY - ts * 14 - 20 - Math.sin((trailT % 1) * Math.PI) * 15;
        ctx.fillStyle = `rgba(229,192,123,${0.3 - i * 0.1})`;
        ctx.beginPath(); ctx.arc(tx, ty, 4 - i, 0, Math.PI * 2); ctx.fill();
      }
    }
    label('爬楼梯 DP', '#e5c07b');
    previewFrame++; previewAnimId = schedule_preview(anim_climb_stairs);
  }

  // ---- 第9章: 编辑距离矩阵 ----
  function anim_edit_dist() {
    const t = previewFrame * 0.025;
    clear();
    const s1 = 'ALGO', s2 = 'LOGO';
    const cellSize = 32, startX = (W - (s2.length + 1) * cellSize) / 2, startY = 20;
    // Matrix
    for (let i = 0; i <= s1.length; i++) {
      for (let j = 0; j <= s2.length; j++) {
        const x = startX + j * cellSize, y = startY + i * cellSize;
        const active = i + j <= Math.floor(t * 1.5) % ((s1.length + 1) * (s2.length + 1));
        ctx.fillStyle = active ? `rgba(229,192,123,${0.15 + Math.sin(t + i + j) * 0.1})` : '#1e2336';
        ctx.fillRect(x, y, cellSize - 2, cellSize - 2);
        ctx.strokeStyle = active ? '#e5c07b' : '#2a3040'; ctx.lineWidth = 1; ctx.strokeRect(x, y, cellSize - 2, cellSize - 2);
        if (i === 0 && j > 0) { ctx.fillStyle = '#61afef'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(s2[j - 1], x + cellSize / 2, y + 20); }
        else if (j === 0 && i > 0) { ctx.fillStyle = '#e06c75'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(s1[i - 1], x + cellSize / 2, y + 20); }
        else if (i > 0 && j > 0 && active) {
          ctx.fillStyle = (s1[i - 1] === s2[j - 1]) ? '#98c379' : '#e5c07b';
          ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
          const val = (i === j && s1[i - 1] === s2[j - 1]) ? i - 1 : Math.min(i, j) + 1;
          ctx.fillText(val, x + cellSize / 2, y + 20);
        }
      }
    }
    label('编辑距离', '#e5c07b');
    previewFrame++; previewAnimId = schedule_preview(anim_edit_dist);
  }

  // ---- 第10章: 迷宫回溯 ----
  function anim_maze() {
    const t = previewFrame * 0.025;
    clear();
    const cols = 15, rows = 10, cs = (W - 10) / cols, rs = (H - 10) / rows;
    // Simple maze grid
    const maze = [
      [0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0],
      [0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0],
      [0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0],
      [1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0],
      [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0],
      [1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0],
      [0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
      [0, 1, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 0]
    ];
    // Draw maze
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = 5 + c * cs, y = 5 + r * rs;
        ctx.fillStyle = maze[r][c] ? '#2a3040' : '#1e2336';
        ctx.fillRect(x, y, cs - 1, rs - 1);
      }
    }
    // DFS path animation
    const pathLen = Math.floor(t * 2) % 40;
    const path = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [3, 2], [4, 2], [4, 3], [4, 4], [4, 5], [5, 5], [6, 5], [6, 6], [6, 7], [7, 7], [8, 7], [8, 8], [8, 9], [9, 9], [10, 9], [11, 9], [12, 9], [13, 9], [14, 9], [14, 10]];
    for (let i = 0; i < Math.min(pathLen, path.length); i++) {
      const [c, r] = path[i];
      if (r < rows && c < cols) {
        const x = 5 + c * cs, y = 5 + r * rs;
        const alpha = 0.3 + 0.7 * (i / Math.min(pathLen, path.length));
        ctx.fillStyle = `rgba(229,192,123,${alpha})`;
        ctx.fillRect(x, y, cs - 1, rs - 1);
      }
    }
    // Current position
    if (pathLen < path.length) {
      const [c, r] = path[pathLen];
      const x = 5 + c * cs, y = 5 + r * rs;
      ctx.fillStyle = '#e5c07b';
      ctx.beginPath(); ctx.arc(x + cs / 2, y + rs / 2, 4, 0, Math.PI * 2); ctx.fill();
    }
    label('回溯 · 迷宫', '#e5c07b');
    previewFrame++; previewAnimId = schedule_preview(anim_maze);
  }

  // ---- 第11章: BFS 分支限界 ----
  function anim_bfs() {
    const t = previewFrame * 0.025;
    clear();
    // Tree nodes
    const nodes = [
      { x: W / 2, y: 25, d: 0 }, { x: W / 2 - 50, y: 55, d: 1 }, { x: W / 2 + 50, y: 55, d: 1 },
      { x: W / 2 - 80, y: 90, d: 2 }, { x: W / 2 - 20, y: 90, d: 2 }, { x: W / 2 + 20, y: 90, d: 2 }, { x: W / 2 + 80, y: 90, d: 2 },
      { x: W / 2 - 90, y: 130, d: 3 }, { x: W / 2 - 50, y: 130, d: 3 }, { x: W / 2 - 10, y: 130, d: 3 }, { x: W / 2 + 30, y: 130, d: 3 }
    ];
    const edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6], [3, 7], [3, 8], [4, 9], [5, 10]];
    const wave = Math.floor(t * 0.8) % 5;
    // Draw edges
    ctx.strokeStyle = 'rgba(74,143,212,0.2)'; ctx.lineWidth = 1;
    edges.forEach(([a, b]) => {
      ctx.beginPath(); ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(nodes[b].x, nodes[b].y); ctx.stroke();
    });
    // Draw nodes
    nodes.forEach((n, i) => {
      const isActive = n.d <= wave;
      const isCurrent = n.d === wave;
      ctx.fillStyle = isCurrent ? '#4a8fd4' : (isActive ? '#233d5c' : '#1e2336');
      ctx.beginPath(); ctx.arc(n.x, n.y, isCurrent ? 7 : 5, 0, Math.PI * 2); ctx.fill();
      if (isCurrent) {
        ctx.strokeStyle = '#4a8fd4'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(n.x, n.y, 10, 0, Math.PI * 2); ctx.stroke();
      }
    });
    // Queue indicator
    ctx.fillStyle = '#4a8fd4'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('队列:', 10, H - 10);
    for (let i = 0; i < Math.min(wave + 1, 4); i++) {
      ctx.fillStyle = `rgba(74,143,212,${0.4 + i * 0.2})`;
      ctx.fillRect(45 + i * 18, H - 20, 14, 14);
    }
    label('BFS 层次展开', '#4a8fd4');
    previewFrame++; previewAnimId = schedule_preview(anim_bfs);
  }

  // ---- 第12章: 网络流 ----
  function anim_flow() {
    const t = previewFrame * 0.03;
    clear();
    // Source, intermediate nodes, sink
    const src = { x: 30, y: H / 2 }, sink = { x: W - 30, y: H / 2 };
    const mids = [{ x: 90, y: 40 }, { x: 90, y: H / 2 }, { x: 90, y: H - 40 }, { x: 170, y: 40 }, { x: 170, y: H / 2 }, { x: 170, y: H - 40 }];
    // Draw edges with flow animation
    const draw_edge = (a, b, flow, cap) => {
      ctx.strokeStyle = `rgba(152,195,121,${0.3 + flow * 0.5})`; ctx.lineWidth = 1 + flow * 2;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      // Animated flow particles
      const dx = b.x - a.x, dy = b.y - a.y, dist = Math.sqrt(dx * dx + dy * dy);
      const particles = Math.floor(dist / 20);
      for (let p = 0; p < particles; p++) {
        const pt = ((t * 0.5 + p / particles) % 1);
        const px = a.x + dx * pt, py = a.y + dy * pt;
        ctx.fillStyle = `rgba(152,195,121,${0.5 + Math.sin(t * 3 + p) * 0.3})`;
        ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2); ctx.fill();
      }
    };
    mids.slice(0, 3).forEach(m => draw_edge(src, m, 0.6, 10));
    mids.slice(0, 3).forEach((m, i) => draw_edge(m, mids[i + 3], 0.5, 8));
    mids.slice(3).forEach(m => draw_edge(m, sink, 0.7, 10));
    // Nodes
    ctx.fillStyle = '#98c379'; ctx.beginPath(); ctx.arc(src.x, src.y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e2336'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('S', src.x, src.y + 4);
    ctx.fillStyle = '#e06c75'; ctx.beginPath(); ctx.arc(sink.x, sink.y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e2336'; ctx.fillText('T', sink.x, sink.y + 4);
    mids.forEach(m => { ctx.fillStyle = '#2a3040'; ctx.beginPath(); ctx.arc(m.x, m.y, 6, 0, Math.PI * 2); ctx.fill(); });
    label('最大网络流', '#98c379');
    previewFrame++; previewAnimId = schedule_preview(anim_flow);
  }

  // ---- 第13章: 最短路径 ----
  function anim_shortest() {
    const t = previewFrame * 0.025;
    clear();
    // Map-like nodes
    const nodes = [
      { x: 40, y: 40, label: 'A', d: 0 }, { x: 120, y: 30, label: 'B', d: 4 }, { x: 200, y: 50, label: 'C', d: 7 },
      { x: 80, y: 90, label: 'D', d: 3 }, { x: 160, y: 100, label: 'E', d: 5 }, { x: 230, y: 110, label: 'F', d: 9 }
    ];
    const edges = [[0, 1, 4], [0, 3, 3], [1, 2, 2], [1, 4, 1], [3, 4, 2], [4, 5, 3], [2, 5, 5]];
    // Draw edges
    edges.forEach(([a, b, w]) => {
      ctx.strokeStyle = 'rgba(152,195,121,0.2)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(nodes[b].x, nodes[b].y); ctx.stroke();
      const mx = (nodes[a].x + nodes[b].x) / 2, my = (nodes[a].y + nodes[b].y) / 2;
      ctx.fillStyle = '#5c6370'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(w, mx, my - 3);
    });
    // Highlight shortest path progressively
    const pathEdges = [[0, 3], [3, 4], [4, 5]];
    const pathPhase = Math.floor(t) % 5;
    pathEdges.forEach(([a, b], i) => {
      if (i < pathPhase) {
        ctx.strokeStyle = '#98c379'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(nodes[b].x, nodes[b].y); ctx.stroke();
      }
    });
    // Nodes
    nodes.forEach((n, i) => {
      const isPath = [0, 3, 4, 5].includes(i);
      ctx.fillStyle = isPath ? '#98c379' : '#2a3040';
      ctx.beginPath(); ctx.arc(n.x, n.y, isPath ? 10 : 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x, n.y + 4);
      if (isPath && i <= pathPhase + 1) {
        ctx.fillStyle = '#98c379'; ctx.font = '9px sans-serif';
        ctx.fillText(`d=${n.d}`, n.x, n.y - 14);
      }
    });
    label('最短路径', '#98c379');
    previewFrame++; previewAnimId = schedule_preview(anim_shortest);
  }

  // ---- 第14章: KMP 字符串匹配 ----
  function anim_kmp() {
    const t = previewFrame * 0.03;
    clear();
    const text = 'ABABABCABAB', pattern = 'ABABC';
    const charW = 20, startX = (W - text.length * charW) / 2;
    const phase = Math.floor(t) % (text.length + 3);
    // Draw text
    ctx.font = 'bold 14px monospace'; ctx.textAlign = 'center';
    for (let i = 0; i < text.length; i++) {
      const x = startX + i * charW;
      ctx.fillStyle = (i < phase) ? '#c678dd' : '#5c6370';
      ctx.fillText(text[i], x + charW / 2, 45);
    }
    // Draw pattern sliding
    const patStart = Math.min(phase, text.length - pattern.length);
    const slide = (t % 1) * charW;
    for (let i = 0; i < pattern.length; i++) {
      const x = startX + (patStart) * charW + i * charW + (phase < text.length ? slide : 0);
      const y = 75;
      const match = i < phase - patStart;
      ctx.fillStyle = match ? '#98c379' : '#c678dd';
      ctx.fillRect(x + 2, y - 14, charW - 4, 20);
      ctx.fillStyle = '#fff'; ctx.fillText(pattern[i], x + charW / 2, y);
    }
    // Arrow showing shift
    if (phase < text.length) {
      const ax = startX + patStart * charW + pattern.length * charW / 2;
      ctx.strokeStyle = '#c678dd'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(ax, 90); ctx.lineTo(ax + 10, 95); ctx.lineTo(ax, 100); ctx.stroke();
    }
    label('KMP 匹配', '#c678dd');
    previewFrame++; previewAnimId = schedule_preview(anim_kmp);
  }

  // ---- 第15章: 红黑树 ----
  function anim_rbtree() {
    const t = previewFrame * 0.025;
    clear();
    // Simple BST with color
    const tree = [
      { x: W / 2, y: 25, v: 7, c: 'B', p: -1 },
      { x: W / 2 - 50, y: 60, v: 3, c: 'R', p: 0 }, { x: W / 2 + 50, y: 60, v: 10, c: 'R', p: 0 },
      { x: W / 2 - 80, y: 100, v: 1, c: 'B', p: 1 }, { x: W / 2 - 20, y: 100, v: 5, c: 'B', p: 1 },
      { x: W / 2 + 30, y: 100, v: 8, c: 'B', p: 2 }, { x: W / 2 + 80, y: 100, v: 12, c: 'B', p: 2 }
    ];
    // Edges
    ctx.strokeStyle = '#5c6370'; ctx.lineWidth = 1;
    tree.forEach((n, i) => {
      if (n.p >= 0) {
        ctx.beginPath(); ctx.moveTo(tree[n.p].x, tree[n.p].y + 10); ctx.lineTo(n.x, n.y - 10); ctx.stroke();
      }
    });
    // Rotation highlight
    const rotNode = Math.floor(t) % tree.length;
    // Nodes
    tree.forEach((n, i) => {
      const isRot = i === rotNode;
      ctx.fillStyle = n.c === 'R' ? '#e06c75' : '#2a3040';
      ctx.beginPath(); ctx.arc(n.x, n.y, isRot ? 13 : 10, 0, Math.PI * 2); ctx.fill();
      if (isRot) {
        ctx.strokeStyle = '#c678dd'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(n.x, n.y, 15, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = n.c === 'R' ? '#fff' : '#abb2bf';
      ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(n.v, n.x, n.y + 4);
    });
    label('红黑树', '#c678dd');
    previewFrame++; previewAnimId = schedule_preview(anim_rbtree);
  }

  // ---- 第16章: 位运算 ----
  function anim_bitwise() {
    const t = previewFrame * 0.03;
    clear();
    const rows = 8, bh = 14, startY = 20;
    for (let r = 0; r < rows; r++) {
      const val = (r + 1) * 3 + Math.floor(t * 0.3) % 50;
      const bits = val.toString(2).padStart(8, '0');
      const startX = (W - bits.length * 22) / 2;
      for (let i = 0; i < bits.length; i++) {
        const x = startX + i * 22, y = startY + r * (bh + 4);
        const flip = Math.sin(t * 2 + r + i * 0.5) > 0;
        ctx.fillStyle = bits[i] === '1' ? (flip ? '#c678dd' : '#61afef') : '#2a3040';
        ctx.fillRect(x, y, 18, bh);
        ctx.fillStyle = bits[i] === '1' ? '#fff' : '#5c6370';
        ctx.font = '10px monospace'; ctx.textAlign = 'center'; ctx.fillText(bits[i], x + 9, y + 11);
      }
    }
    // Operation flash
    const ops = ['&', '|', '^', '~', '<<', '>>'];
    const op = ops[Math.floor(t) % ops.length];
    ctx.fillStyle = 'rgba(198,120,221,0.2)'; ctx.fillRect(W / 2 - 20, H - 30, 40, 22);
    ctx.fillStyle = '#c678dd'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(op, W / 2, H - 14);
    label('位运算魔法', '#c678dd');
    previewFrame++; previewAnimId = schedule_preview(anim_bitwise);
  }

  // ---- 第17章: 蒙特卡洛 ----
  function anim_monte_carlo() {
    const t = previewFrame * 0.03;
    clear();
    const cx = W / 2, cy = H / 2 + 5, r = 55;
    // Square
    ctx.strokeStyle = '#5c6370'; ctx.lineWidth = 1;
    ctx.strokeRect(cx - r, cy - r, r * 2, r * 2);
    // Circle
    ctx.strokeStyle = '#d19a66'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    // Random points
    const total = 200;
    const shown = Math.min(total, Math.floor(t * 10));
    let inside = 0;
    for (let i = 0; i < shown; i++) {
      const seed = i * 997;
      const px = cx - r + (Math.sin(seed) * 0.5 + 0.5) * r * 2;
      const py = cy - r + (Math.cos(seed * 1.3) * 0.5 + 0.5) * r * 2;
      const isIn = (px - cx) * (px - cx) + (py - cy) * (py - cy) < r * r;
      if (isIn) inside++;
      ctx.fillStyle = isIn ? '#d19a66' : '#5c6370';
      ctx.beginPath(); ctx.arc(px, py, 1.5, 0, Math.PI * 2); ctx.fill();
    }
    // Estimate
    if (shown > 0) {
      const pi = (inside / shown * 4).toFixed(3);
      ctx.fillStyle = '#d19a66'; ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`π ≈ ${pi}`, 10, H - 10);
    }
    label('蒙特卡洛', '#d19a66');
    previewFrame++; previewAnimId = schedule_preview(anim_monte_carlo);
  }

  // ---- 第18章: GPS 导航 ----
  function anim_gps() {
    const t = previewFrame * 0.025;
    clear();
    // Roads
    ctx.strokeStyle = '#2a3040'; ctx.lineWidth = 4;
    const roads = [[20, 40, 120, 40], [120, 40, 120, 100], [120, 40, 220, 40], [220, 40, 220, 120], [20, 100, 120, 100], [120, 100, 220, 100], [20, 100, 20, 140], [120, 100, 120, 140]];
    roads.forEach(([x1, y1, x2, y2]) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
    // Route
    const route = [[20, 40], [120, 40], [120, 100], [120, 140]];
    ctx.strokeStyle = '#d19a66'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(route[0][0], route[0][1]);
    for (let i = 1; i < route.length; i++) ctx.lineTo(route[i][0], route[i][1]);
    ctx.stroke();
    // Moving car
    const pathLen = route.length - 1;
    const carPos = (t * 0.5) % pathLen;
    const seg = Math.floor(carPos);
    const frac = carPos - seg;
    const cx = route[seg][0] + (route[seg + 1][0] - route[seg][0]) * frac;
    const cy = route[seg][1] + (route[seg + 1][1] - route[seg][1]) * frac;
    ctx.fillStyle = '#d19a66'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '8px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('🚗', cx, cy + 3);
    // Destination
    ctx.fillStyle = '#e06c75'; ctx.beginPath(); ctx.arc(route[route.length - 1][0], route[route.length - 1][1], 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText('🏁', route[route.length - 1][0], route[route.length - 1][1] + 4);
    label('GPS 导航', '#d19a66');
    previewFrame++; previewAnimId = schedule_preview(anim_gps);
  }

  // ---- 第19章: 链表反转 ----
  function anim_linked_list() {
    const t = previewFrame * 0.03;
    clear();
    const nodes = 6, nw = 28, nh = 18, gap = 18;
    const startX = (W - (nodes * (nw + gap) - gap)) / 2;
    const y = H / 2 - 10;
    // Draw nodes
    for (let i = 0; i < nodes; i++) {
      const x = startX + i * (nw + gap);
      const isReversed = i < Math.floor(t * 0.6) % (nodes + 2);
      ctx.fillStyle = isReversed ? '#c678dd' : '#2a3040';
      ctx.fillRect(x, y, nw, nh);
      ctx.strokeStyle = isReversed ? '#c678dd' : '#5c6370'; ctx.lineWidth = 1; ctx.strokeRect(x, y, nw, nh);
      // Value
      ctx.fillStyle = '#fff'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(i + 1, x + nw / 2, y + 12);
      // Arrow
      if (i < nodes - 1) {
        const ax = x + nw, ay = y + nh / 2;
        ctx.strokeStyle = isReversed ? '#c678dd' : '#5c6370';
        ctx.beginPath();
        if (isReversed) {
          ctx.moveTo(ax + gap, ay); ctx.lineTo(ax, ay);
        } else {
          ctx.moveTo(ax, ay); ctx.lineTo(ax + gap, ay);
        }
        ctx.stroke();
        // Arrowhead
        ctx.beginPath();
        const hx = isReversed ? ax : ax + gap;
        ctx.moveTo(hx, ay - 3); ctx.lineTo(hx + (isReversed ? -1 : 1) * 5, ay); ctx.lineTo(hx, ay + 3); ctx.fill();
      }
    }
    label('链表反转', '#c678dd');
    previewFrame++; previewAnimId = schedule_preview(anim_linked_list);
  }

  // ---- 第20章: 滚动数组 ----
  function anim_rolling() {
    const t = previewFrame * 0.03;
    clear();
    const arrW = 28, cols = 7;
    const startX = (W - cols * arrW) / 2;
    // 2D representation fading
    for (let row = 0; row < 3; row++) {
      const alpha = row === 2 ? 1 : Math.max(0, 1 - (t * 0.5) % 3 + row);
      for (let c = 0; c < cols; c++) {
        const x = startX + c * arrW, y = 30 + row * (arrW + 4);
        const val = [1, 2, 3, 5, 8, 13, 21][c] || 1;
        ctx.fillStyle = `rgba(229,192,123,${alpha * 0.3})`;
        ctx.fillRect(x, y, arrW - 2, arrW - 2);
        if (alpha > 0.3) {
          ctx.fillStyle = `rgba(229,192,123,${alpha})`;
          ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(val, x + arrW / 2, y + 18);
        }
      }
    }
    // 1D rolling array overlay
    const activeCol = Math.floor(t * 0.8) % cols;
    for (let c = 0; c < cols; c++) {
      const x = startX + c * arrW, y = H - 50;
      const isActive = c === activeCol || c === activeCol - 1;
      ctx.fillStyle = isActive ? '#e5c07b' : '#2a3040';
      ctx.fillRect(x, y, arrW - 2, arrW - 2);
      ctx.fillStyle = '#fff'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText([1, 2, 3, 5, 8, 13, 21][c] || 1, x + arrW / 2, y + 18);
    }
    // Arrow showing roll
    ctx.strokeStyle = '#e5c07b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(startX + cols * arrW + 5, H - 40); ctx.lineTo(startX + cols * arrW + 20, H - 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(startX + cols * arrW + 20, H - 43); ctx.lineTo(startX + cols * arrW + 25, H - 40); ctx.lineTo(startX + cols * arrW + 20, H - 37); ctx.fill();
    label('降维打击', '#e5c07b');
    previewFrame++; previewAnimId = schedule_preview(anim_rolling);
  }

  // ---- 第21章: 滑动窗口 ----
  function anim_sliding_window() {
    const t = previewFrame * 0.03;
    clear();
    const data = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8];
    const cw = 18, startX = (W - data.length * cw) / 2;
    const winSize = 4;
    const winStart = Math.floor(t * 0.6) % (data.length - winSize + 1);
    // Draw array
    for (let i = 0; i < data.length; i++) {
      const x = startX + i * cw, y = H / 2 - 15;
      const inWindow = i >= winStart && i < winStart + winSize;
      ctx.fillStyle = inWindow ? '#d19a66' : '#2a3040';
      ctx.fillRect(x, y, cw - 2, 28);
      ctx.fillStyle = '#fff'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(data[i], x + cw / 2, y + 18);
    }
    // Window brackets
    ctx.strokeStyle = '#d19a66'; ctx.lineWidth = 2;
    const wx1 = startX + winStart * cw - 3, wx2 = startX + (winStart + winSize) * cw - 3;
    ctx.beginPath(); ctx.moveTo(wx1, H / 2 - 22); ctx.lineTo(wx1, H / 2 + 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx2, H / 2 - 22); ctx.lineTo(wx2, H / 2 + 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx1, H / 2 - 22); ctx.lineTo(wx1 + 10, H / 2 - 22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx2 - 10, H / 2 - 22); ctx.lineTo(wx2, H / 2 - 22); ctx.stroke();
    // Sum display
    const sum = data.slice(winStart, winStart + winSize).reduce((a, b) => a + b, 0);
    ctx.fillStyle = '#d19a66'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`sum=${sum}`, W / 2, H - 15);
    label('滑动窗口', '#d19a66');
    previewFrame++; previewAnimId = schedule_preview(anim_sliding_window);
  }

  // ---- 第22章: 烟花庆祝 ----
  function anim_firework() {
    const t = previewFrame * 0.03;
    clear();
    // Background gradient
    const grd = ctx.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#151926'); grd.addColorStop(1, '#1a2030');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
    // Multiple fireworks
    for (let f = 0; f < 3; f++) {
      const ft = (t + f * 2) % 5;
      const fx = 50 + (f * 80 + Math.sin(f * 3) * 30) % (W - 100);
      const fy = 40 + Math.sin(f * 2) * 20;
      if (ft < 1) {
        // Rising
        const ry = H - 20 - ft * (H - fy - 20);
        ctx.fillStyle = '#e5c07b'; ctx.beginPath(); ctx.arc(fx, ry, 2, 0, Math.PI * 2); ctx.fill();
      } else if (ft < 4) {
        // Explosion
        const phase = ft - 1;
        const particles = 16;
        for (let p = 0; p < particles; p++) {
          const angle = (p / particles) * Math.PI * 2;
          const dist = phase * 40;
          const px = fx + Math.cos(angle) * dist;
          const py = fy + Math.sin(angle) * dist;
          const alpha = 1 - phase / 3;
          const colors = ['#e5c07b', '#98c379', '#4a8fd4', '#c678dd', '#e06c75'];
          ctx.fillStyle = colors[p % colors.length].replace(')', `,${alpha})`).replace('rgb', 'rgba').replace('#', '');
          ctx.fillStyle = colors[p % colors.length];
          ctx.globalAlpha = alpha;
          ctx.beginPath(); ctx.arc(px, py, 2 + Math.sin(p) * 1, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
    }
    // Text
    ctx.fillStyle = '#98c379'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🎉 算法之旅', W / 2, H - 20);
    label('毕业庆祝', '#98c379');
    previewFrame++; previewAnimId = schedule_preview(anim_firework);
  }


  const animations = [
    anim_bulb,
    anim_bubble_sort,
    anim_big_o,
    anim_divide,
    anim_binary_search,
    anim_bucket,
    anim_stable,
    anim_greedy,
    anim_climb_stairs,
    anim_edit_dist,
    anim_maze,
    anim_bfs,
    anim_flow,
    anim_shortest,
    anim_kmp,
    anim_rbtree,
    anim_bitwise,
    anim_monte_carlo,
    anim_gps,
    anim_linked_list,
    anim_rolling,
    anim_sliding_window,
    anim_firework
  ];
  return id => {
    cancelAnimationFrame(previewAnimId);
    previewFrame=0;
    if (id != null) animations[id]();
  };
})();
