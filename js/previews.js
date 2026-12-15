// 首页的独立短预览。每次悬停只构建当前章节的小例子，不加载或修改正式演示。
const preview = (() => {
  const ctx = document.querySelector('#previewCanvas').getContext('2d');
  ctx.scale(2, 2);
  const W = 260, H = 160;
  const bg = '#151926', ink = '#ecf2ff', muted = '#aab9d3', dim = '#29344b';
  const blue = '#78bbff', gold = '#ffd475', green = '#7ed9a3', red = '#ff9296', lilac = '#c1abff';
  let previewAnimId;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function schedule_preview(fn) {
    if (!document.hidden && !reduced.matches) return requestAnimationFrame(fn);
  }
  const clear = () => { ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); };
  const mix = (a, b, p) => a + (b - a) * p;
  const arc = p => Math.sin(Math.PI * p);
  const sum = values => values.reduce((a, b) => a + b, 0);
  function text(value, x, y, color = ink, size = 13, align = 'center') {
    ctx.font = '600 ' + size + 'px system-ui, sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
  }
  function title(name, info = '', color = gold) {
    text(name, 10, 20, ink, 13, 'left');
    text(info, W - 10, 20, color, 12, 'right');
  }
  function caption(value, color = gold) { text(value, W / 2, 146, color); }
  function box(x, y, w, h, color, radius = 4) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
  }
  function tile(x, y, value, color = dim, w = 28, h = 25, size = 13) {
    box(x - w / 2, y - h / 2, w, h, color);
    text(value, x, y + size * .36, color === dim ? ink : bg, size);
  }
  function dot(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function line(x, y, u, v, color = muted, width = 2) {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(u, v); ctx.stroke();
  }
  function arrow(x, y, u, v, color) {
    const a = Math.atan2(v - y, u - x);
    line(x, y, u, v, color);
    for (const d of [-.55,.55]) line(u, v, u - 6 * Math.cos(a + d), v - 6 * Math.sin(a + d), color);
  }

  // 一步包含短暂停留和连续过渡。按毫秒计时，在不同刷新率下保持相同速度。
  function play(count, ms, draw, hold = 540) {
    const start = performance.now(), duration = (count - 1) * ms + hold;
    function frame(now) {
      const elapsed = Math.max(0, now - start);
      const t = reduced.matches ? duration - 1 : elapsed % duration;
      const i = Math.min(count - 1, Math.floor(t / ms));
      const done = i === count - 1;
      const fraction = done ? 0 : (t - i * ms) / ms;
      const p = Math.max(0, (fraction - .18) / .82);
      clear();
      ctx.save();
      draw(i, p * p * (3 - 2 * p), done, Math.floor(elapsed / duration));
      ctx.restore();
      previewAnimId = schedule_preview(frame);
    }
    frame(start);
  }

  // 0 · 高斯求和，首尾配对。
  function gauss() {
    play(4, 445, (i, p, done) => {
      title('高斯求和', '1 + 2 + … + 6');
      for (let j = 0; j < 3; j++) {
        const amount = j < i ? 1 : j === i ? p : 0;
        const x = 50 + j * 80;
        const color = j < i ? green : j === i ? gold : blue;
        const travel = Math.max(0,Math.min(1,(amount-.25)*2));
        const y = 45 + 25*Math.min(1,4*amount) + 26*Math.max(0,4*amount-3);
        tile(mix(30 + j*40, x-19, travel), y, j+1, color, 24);
        tile(mix(230 - j*40, x+19, travel), y, 6-j, color, 24);
        if (j < i) {
          text('+', x, 100, muted);
          text('= 7', x, 125, green);
        }
      }
      caption(done ? '3 × 7 = 21' : (i + 1) + ' + ' + (6 - i) + ' = 7', done ? green : gold);
    });
  }

  // 1 · 每轮将未排好部分的最大值交换到末尾。
  function bubble() {
    const a = [5, 3, 8, 4, 2], frames = [];
    for (let end = a.length - 1; end > 0; end--) {
      for (let j = 0; j < end; j++) {
        const swap = a[j] > a[j + 1];
        frames.push({values: a.slice(), j, end, swap});
        if (swap) [a[j], a[j + 1]] = [a[j + 1], a[j]];
      }
    }
    frames.push({values: a, end: -1});
    play(frames.length, 245, (i, p, done) => {
      const {values, j, end, swap} = frames[i];
      title('冒泡排序', done ? '已排好' : '第 ' + (a.length - end) + ' 轮');
      values.forEach((v, k) => {
        const dir = k === j ? 1 : k === j + 1 ? -1 : 0;
        // 交换时将两根柱子上下错开，交叉的一刻仍能读出两个数字。
        const gap = swap && dir ? Math.min(1, p*5, (1-p)*5) : 0;
        const x = 38 + 46 * (k + (swap ? dir * p : 0));
        const h = mix(20 + v*8, dir===1 ? 42 : 30, gap);
        const y = mix(120, dir===1 ? 76 : 120, gap) - h;
        const color = k > end ? green : dir ? gold : blue;
        box(x - 15, y, 30, h, color);
        text(v, x, y + 17, bg);
      });
      caption(done ? '从小到大排列完成' : values[j] + (swap ? ' > ' : ' < ') + values[j+1] +
        (swap ? '   交换' : '   保持顺序'), done ? green : gold);
    });
  }

  // 2 · 共享坐标轴下的增长量，三条曲线使用相同单位。
  function growth() {
    const curves = [['n²', n => n*n, gold], ['n log₂ n', n => n*Math.log2(n), lilac], ['n', n => n, blue]];
    play(12, 155, (i, p) => {
      const n = i + 1, x = k => 14 + 12*k, y = v => 125 - v*.62;
      title('复杂度增长', 'n = ' + n);
      line(14, 30, 14, 125, dim); line(14, 125, 162, 125, dim);
      line(x(n+p),31,x(n+p),125,'#4c5970',1.5);
      curves.forEach(([label, f, color], row) => {
        for (let k = 1; k <= 12; k++) {
          const b = Math.min(k+1, 12);
          line(x(k), y(f(k)), x(b), y(f(b)), dim);
          if (k <= n) {
            const t = k === n ? n + p : b;
            line(x(k), y(f(k)), x(t), y(f(t)), color);
          }
        }
        dot(x(n+p), y(f(n+p)), 3.5, color);
        text(label, 210, 41+row*32, color, 11);
        text(Math.round(f(n)), 210, 55+row*32, ink, 12);
      });
      caption('相同规模，不同增长速度', muted);
    });
  }

  // 3 · 归并排序。先分到单元素，再逐层归并，每个数字保持自己的轨迹。
  function merge() {
    const layers = [
      [[10,5,13,3,8,15,6]], [[10,5,13,3],[8,15,6]], [[10,5],[13,3],[8,15],[6]],
      [[10],[5],[13],[3],[8],[15],[6]],
      [[5,10],[3,13],[8,15],[6]], [[3,5,10,13],[6,8,15]], [[3,5,6,8,10,13,15]]
    ];
    const positions = layers.map(groups => {
      const coords = {};
      let x = W/2 - (6*27 + (groups.length-1)*9)/2;
      groups.forEach((group, g) => {
        group.forEach(v => { coords[v] = {x, g}; x += 27; });
        x += 9;
      });
      return coords;
    });
    play(layers.length, 360, (i,p,done) => {
      title('归并排序', done ? '已合并' : i < 3 ? '拆分 ↓' : '归并 ↑');
      const a = positions[i], b = positions[i+1] || a;
      const y = 49 + 16*(3-Math.abs(3-i-p));
      for (const v of layers[0][0]) {
        const joining = i>=3 && !done;
        const lane = a[v].g % 2 ? 1 : -1;
        const gap = joining ? Math.min(1,p*5,(1-p)*5)*15 : 0;
        const shift = joining ? Math.min(1,Math.max(0,(p-.2)/.6)) : p;
        const color = done ? green : lane>0 ? lilac : blue;
        tile(mix(a[v].x,b[v].x,shift), y + lane*gap, v, color, 24,22);
      }
      caption(done ? '合成一个有序数组' : i < 3 ? '分成更小的子数组' : '比较并合并有序子数组', done ? green : gold);
    });
  }

  // ---- 第4章: 二分查找 ----
  function anim_binary_search() {
    // 数值 1～15 等于各自的位置。选取搜索树的叶子，每轮都能看到四次比较。
    const count = 15, width = (W - 20) / count;
    const searches = [11, 5, 13, 3].map(target => {
      const steps = [];
      let lo = 1, hi = count;
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        steps.push({lo, hi, mid});
        if (mid === target) break;
        if (mid < target) lo = mid + 1;
        else hi = mid - 1;
      }
      return {target, steps};
    });
    const stepMs = 440, moveMs = 180, holdMs = 650;
    const cycle = (searches[0].steps.length - 1) * stepMs + holdMs;
    const start = performance.now();
    const x = i => 10 + (i - 0.5) * width;
    const height = i => 23 + 2.6 * i;
    const active = (i, s) => i >= s.lo && i <= s.hi ? 1 : 0;

    function draw(now) {
      const elapsed = Math.max(0, now - start);
      const {target, steps} = searches[Math.floor(elapsed / cycle) % searches.length];
      const time = elapsed % cycle;
      const index = Math.min(Math.floor(time / stepMs), steps.length - 1);
      const current = steps[index], next = steps[index + 1] || current;
      const {mid} = current, found = mid === target;
      const p = Math.min(1, Math.max(0, (time - index * stepMs - stepMs + moveMs) / moveMs));
      const mix = (a, b) => a + (b - a) * p * p * (3 - 2 * p);
      const color = found ? '#7ed9a3' : '#ffd475';
      clear();
      ctx.save();
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'left'; ctx.fillStyle = '#e0e8fa';
      ctx.fillText('二分查找', 11, 20);
      ctx.textAlign = 'right'; ctx.fillStyle = color;
      ctx.fillText('目标  ' + target, W - 11, 20);

      // 被排除的柱子同步下沉，数字保留原位，便于追踪边界。
      ctx.textAlign = 'center';
      ctx.font = 'bold 11px sans-serif';
      for (let i = 1; i <= count; i++) {
        const weight = mix(active(i, current), active(i, next));
        const h = 18 + (height(i) - 18) * weight;
        const selected = i === mid;
        ctx.globalAlpha = 0.18 + 0.82 * weight;
        ctx.fillStyle = selected ? color : '#549cde';
        ctx.fillRect(x(i) - 7, 106 - h, 14, h);
        ctx.globalAlpha = 1;
        ctx.fillStyle = selected && weight > 0.5 ? '#151926' : weight > 0.5 ? '#fff' : '#8996b1';
        ctx.fillText(i, x(i), 101);
      }

      // 指针跃向新中点，下方的括号收拢到下一轮的搜索范围。
      const pos = mix(mid, next.mid);
      const tip = 102 - height(pos) - 11 * Math.sin(Math.PI * p) - 3 * Math.sin(time * 0.013);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x(pos) - 6, tip - 7); ctx.lineTo(x(pos) + 6, tip - 7);
      ctx.lineTo(x(pos), tip); ctx.fill();
      const left = x(mix(current.lo, next.lo)) - 6, right = x(mix(current.hi, next.hi)) + 6;
      ctx.strokeStyle = found ? color : '#72b9fa'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(left, 111); ctx.lineTo(left, 116);
      ctx.lineTo(right, 116); ctx.lineTo(right, 111); ctx.stroke();

      ctx.font = 'bold 13px sans-serif';
      const comparison = mid < target ? mid + ' < ' + target + '    向右查找 →'
                                      : mid + ' > ' + target + '    ← 向左查找';
      ctx.fillText(found ? '✓  第 ' + (index + 1) + ' 次找到 ' + target : comparison, W / 2, 143);
      ctx.restore();
      previewAnimId = schedule_preview(draw);
    }
    draw(start);
  }

  // 5 · 逐个计数，最后按次数展开。
  function counting() {
    const data = [4,2,2,5,3,3,1], counts = Array(6).fill(0);
    const frames = [counts.slice()];
    for (const v of data) { counts[v]++; frames.push(counts.slice()); }
    const result = counts.flatMap((n,v) => Array(n).fill(v));
    play(frames.length, 245, (i,p,done) => {
      title('计数排序', done ? '写回数组' : '计数 ' + i + ' / 7');
      const x = k => 28 + k*34, bucket = k => 30 + k*40;
      frames[i].forEach((n,v) => {
        box(bucket(v)-15, 68, 30, 42, dim);
        for (let j = 0; j < n; j++) tile(bucket(v), 99 - j*20, v, blue, 24, 17, 11);
        text(v, bucket(v), 124, muted, 11);
      });
      if (done) result.forEach((v,k) => tile(x(k), 45, v, green));
      else {
        data.forEach((v,k) => { if (k>i) tile(x(k),45,v); });
        const v = data[i];
        const travel = Math.min(1,Math.max(0,(p-.25)*2));
        const y = 45 + 22*Math.min(1,4*p) + (32-frames[i][v]*20)*Math.max(0,4*p-3);
        tile(mix(x(i),bucket(v),travel), y, v, gold, 24, 18);
      }
      caption(done ? '按数字从小到大写回' : '统计 ' + data[i] + ' 的出现次数', done ? green : gold);
    });
  }

  // 6 · 相同分数使用不同颜色，比较冒泡和直接选择对相对顺序的影响。
  function stability() {
    const scores = [658,658,600,701], colors = [blue,gold,dim,dim];
    const initial = [0,1,2,3];
    const rows = [
      [initial,[0,2,1,3],[2,0,1,3]],
      [initial,initial,[2,1,0,3]]
    ];
    play(3, 610, (i,p,done) => {
      title('排序稳定性', '两名同学都是 658');
      rows.forEach((steps,r) => {
        const y = 49 + r*54;
        text(r ? '选择' : '冒泡', 23, y+4, muted, 12);
        scores.forEach((v,id) => {
          const a = steps[i].indexOf(id), b = (steps[i+1] || steps[i]).indexOf(id);
          const shift = Math.min(1,Math.max(0,(p-.2)/.6));
          const lift = Math.min(1,p*5,(1-p)*5) * (r ? 22 : 12);
          tile(67 + mix(a,b,shift)*52, y - Math.sign(b-a)*lift, v, colors[id], 44, 19, 12);
        });
      });
      caption(done ? '同分顺序：冒泡保留，选择改变' : '观察两个 658 的先后顺序', done ? green : gold);
    }, 820);
  }

  // 7 · 按结束时间检查兼容性，不预先指定选中项。
  function activities() {
    const intervals = [[1,4],[3,5],[0,6],[5,7],[3,9],[5,9],[6,10],[8,11],[8,12],[2,14],[12,16]];
    let end = 0;
    const acts = intervals.map(([a,b],i) => {
      const take = a >= end;
      if (take) end = b;
      return {a,b,take,name:String.fromCharCode(65+i)};
    });
    const x = t => 31 + t*13.3;
    play(acts.length+1, 205, (i,p,done) => {
      title('活动选择', '结束早的优先');
      const chosen = acts.slice(0,i).filter(a=>a.take);
      const boundary = chosen.at(-1)?.b || 0;
      acts.forEach(({a,b,name,take},j) => {
        const y = 31 + j*9;
        const color = j < i ? take ? green : '#46526c' : j === i ? gold : dim;
        box(x(a), y, x(b)-x(a), 7, color, 2);
        text(name,18,y+7,j>i ? muted : color,9);
      });
      const cursor = x(acts[i]?.take ? mix(boundary,acts[i].b,p) : boundary);
      line(cursor,27,cursor,130,gold);
      const ids = chosen.map(a=>a.name).join(' ');
      caption(done ? '选中 ' + ids + ' · 共 ' + chosen.length + ' 项' :
        acts[i].name + (acts[i].take ? '   时间不冲突，选入' : '   时间冲突，跳过'), done ? green : gold);
    },720);
  }

  // 8 · 从第 0 阶开始，跳到下一阶时把前两格相加。
  function stairs() {
    const ways = [1,1];
    while (ways.length <= 5) ways.push(ways.at(-1)+ways.at(-2));
    play(ways.length, 365, (i,p,done) => {
      title('爬楼梯', '每次走 1 或 2 阶');
      ways.forEach((v,k) => {
        const x = 30 + 40*k, y = 110 - 11*k;
        box(x-18,y-10,36,136-y,k > i ? dim : k === i ? done ? green : gold : k === i-1 ? blue : '#364f72');
        if (k <= i) text(v,x,y+5,k>=i-1 ? bg : ink);
      });
      dot(30 + (i+p)*40, 91 - 11*(i+p) - arc(p)*10, 5, done ? green : gold);
      caption(done ? '第 5 阶共有 8 种走法' : i === 0 ? '第 0 阶有 1 种走法' :
        '第 ' + (i+1) + ' 阶    ' + ways[i-1] + ' + ' + ways[i] + ' = ' + ways[i+1], done ? green : gold);
    });
  }

  // 9 · 空前缀占用首行和首列。每个内部格取插入、删除、替换三者的最小值。
  function editDistance() {
    const a = 'horse', b = 'ros';
    const dp = Array.from({length:a.length+1}, (_,i) => Array.from({length:b.length+1}, (_,j) => i+j));
    for (let i=1; i<=a.length; i++) for (let j=1; j<=b.length; j++) {
      dp[i][j] = Math.min(dp[i-1][j]+1, dp[i][j-1]+1, dp[i-1][j-1]+Number(a[i-1]!==b[j-1]));
    }
    play(a.length*b.length+1, 150, (k,p,done) => {
      const row = Math.floor(k/b.length)+1, col = k%b.length+1;
      text('编辑距离', 10, 23, ink, 13,'left');
      text('horse → ros', 10, 45, blue, 12,'left');
      text(done ? '最少操作' : '正在比较',10,88,muted,12,'left');
      text(done ? dp.at(-1).at(-1)+' 次' : a[row-1]+' 和 '+b[col-1],10,111,done ? green : gold,16,'left');
      const x = j => 135 + j*32, y = i => 36 + i*20;
      [...('∅'+b)].forEach((v,j)=>text(v,x(j),20,blue,12));
      dp.forEach((values,i)=>{
        text(i ? a[i-1] : '∅',105,y(i)+4,lilac,12);
        values.forEach((v,j)=>{
          const id = (i-1)*b.length+j-1;
          const focus = !done && i===row && j===col;
          const ref = !done && i<=row && row-i<=1 && j<=col && col-j<=1;
          const color = done && i===a.length && j===b.length ? green : focus ? gold : ref ? blue : dim;
          tile(x(j),y(i),!i || !j || id<=k ? v : '',color,29,17,11);
        });
      });
    });
  }

  // 10 · 逐行尝试，死路撤回。只记录安全落子和回退，直到第一个解。
  function queens() {
    const cols = [], frames = [{cols:[]}];
    function place() {
      const row = cols.length;
      if (row === 4) return true;
      for (let c=0;c<4;c++) {
        if (cols.some((v,r)=>v===c || Math.abs(v-c)===row-r)) continue;
        cols.push(c); frames.push({cols:cols.slice()});
        if (place()) return true;
        cols.pop(); frames.push({cols:cols.slice(),back:true});
      }
      return false;
    }
    place();
    play(frames.length, 225, (i,p,done) => {
      const state = frames[i], next = frames[i+1] || state;
      const board = next.back ? state.cols : next.cols;
      text('四皇后', 166, 38, ink, 14,'left');
      text(done ? '找到解' : next.back ? '回退' : '放置',166,72,done ? green : next.back ? red : gold,16,'left');
      text('已放 ' + state.cols.length + ' / 4',166,99,muted,12,'left');
      for (let r=0;r<4;r++) for (let c=0;c<4;c++) {
        const x=26+c*33,y=30+r*33;
        box(x-15,y-15,31,31,(r+c)%2 ? '#364b6d' : '#23304a',2);
        if (board[r]===c) {
          const moving = !done && r===board.length-1;
          const amount = moving ? next.back ? 1-p : p : 1;
          if (amount>0) {
            ctx.globalAlpha = amount;
            text('♛', x,y+8-(1-amount)*10,done ? green : moving && next.back ? red : gold,24);
            ctx.globalAlpha = 1;
          }
        }
      }
    });
  }

  // 11 · 取自零一背包概念演示，节点标出上界。找到可行解后再剪枝。
  function bounds() {
    const tree = [
      [131,39,'根',42], [85,65,'选 A',42,0], [207,65,'舍 A',31,0],
      [54,91,'选 B',39,1], [143,91,'舍 B',35,1],
      [36,117,'选 C',39,3], [101,117,'舍 C',34,3]
    ];
    const best = 39, prune = [6,2,4].filter(k=>tree[k][3]<=best);
    play(5 + prune.length, 335, (i,p,done) => {
      title('背包分支限界', i < 3 ? '节点标注上界' : '当前最优 ' + best);
      const current = prune[i-4];
      const pruned = prune.slice(0, Math.max(0,i-3));
      tree.forEach(([x,y,,,parent],k) => {
        const stage = Math.ceil(k/2);
        if (stage > i+1) return;
        const visible = stage <= i ? 1 : p;
        const cut = pruned.includes(k);
        if (k) {
          const [u,v] = tree[parent];
          line(u,v,mix(u,x,visible),mix(v,y,visible),cut ? red : blue);
        }
      });
      tree.forEach(([x,y,label,bound],k) => {
        const stage = Math.ceil(k/2);
        if (stage > i+1) return;
        ctx.globalAlpha = stage <= i ? 1 : p;
        const cut = pruned.includes(k);
        tile(x,y,label+' '+bound,cut ? dim : k===5 ? green : stage===i ? gold : blue,56,19,11);
        if (cut) line(x-25,y+5,x+25,y-5,red,2.5);
        ctx.globalAlpha = 1;
      });
      const labels = ['展开根节点','先选上界更高的 A','继续尝试 B 和 C','选 A、B、C 得到可行解'];
      caption(done ? '最优选择 A + B + C，价值 39' : i<4 ? labels[i] :
        '上界 '+tree[current][3]+' < '+best+'，剪枝', done ? green : i>=4 ? red : gold);
    });
  }

  function edge(nodes, from, to, label, color, directed, progress) {
    const [x,y] = nodes[from], [u,v] = nodes[to];
    const gap = 15 / Math.hypot(u-x,v-y);
    if (directed) arrow(x,y,mix(u,x,gap),mix(v,y,gap),color);
    else line(x,y,u,v,color,color === dim ? 2 : 3);
    if (progress != null) {
      const t = mix(gap,1-gap,progress);
      if (directed) line(x,y,mix(x,u,t),mix(y,v,t),green,4);
      dot(mix(x,u,t),mix(y,v,t),4,ink);
    }
    const mx=(x+u)/2, my=(y+v)/2;
    const dx = directed ? (y>v ? -3 : 3) : 0;
    const dy = directed ? (y>80 && v>80 ? 10 : -10) : 0;
    box(mx+dx-(directed?12:7),my+dy-7,directed?24:14,14,bg,2);
    text(label,mx+dx,my+dy+4,color===dim ? muted : color,11);
  }
  function vertex([x,y],label,color) {
    dot(x,y,14,color);
    text(label,x,y+4,color===dim ? ink : bg,12);
  }

  // 12 · 三条最短增广路。沿整条路径同步增加瓶颈流量，保持流量守恒。
  function flow() {
    const nodes = {S:[21,78],A:[87,44],B:[87,111],C:[163,44],T:[238,87]};
    const edges = [['S','A',3],['S','B',5],['A','C',2],['B','C',4],['B','T',3],['C','T',6]];
    const paths = [[1,4],[0,2,5],[1,3,5]], f = edges.map(()=>0);
    let total = 0;
    const frames = paths.map(path => {
      const add = Math.min(...path.map(k=>edges[k][2]-f[k]));
      const frame = {path,add,total,values:f.slice()};
      for (const k of path) f[k] += add;
      total += add;
      return frame;
    });
    frames.push({path:[],total,values:f});
    play(frames.length, 630, (i,p,done) => {
      const step = frames[i];
      title('最大流', '流量 / 容量', muted);
      edges.forEach(([a,b,c],k) => {
        const active = step.path.includes(k);
        edge(nodes,a,b,step.values[k]+'/'+c,active ? gold : step.values[k] ? green : dim,true,active ? p : null);
      });
      for (const [id,pos] of Object.entries(nodes)) {
        const active = step.path.some(k=>edges[k][0]===id || edges[k][1]===id);
        if (active) dot(...pos,14+4*arc(p),gold);
        vertex(pos,id,done ? green : active ? gold : blue);
      }
      caption(done ? '最大流 = '+total : '当前流量 '+step.total+'   本轮增广 +'+step.add,done ? green : gold);
    });
  }

  // 13 · Dijkstra，每次确定最近的未访问顶点，沿边更新距离并保留前驱。
  function shortest() {
    const nodes = {A:[21,79],B:[88,45],C:[88,112],D:[171,45],E:[171,112],F:[239,79]};
    const edges = ['AB4','AC2','BD5','BC1','CE7','DF3','EF2','DE1'];
    const dist = {A:0}, prev = {}, fixed = [], frames = [];
    while (!fixed.includes('F')) {
      const a = Object.keys(dist).filter(v=>!fixed.includes(v)).sort((x,y)=>dist[x]-dist[y])[0];
      fixed.push(a);
      const active = [];
      frames.push({a,active,dist:{...dist},fixed:fixed.slice()});
      edges.forEach(([u,v,w],k) => {
        const b = u===a ? v : v===a ? u : null;
        if (!b || fixed.includes(b)) return;
        if (dist[a]+Number(w) < (dist[b] ?? Infinity)) {
          dist[b] = dist[a]+Number(w);
          prev[b] = a;
          active.push(k);
        }
      });
    }
    const path = ['F'];
    while (prev[path[0]]) path.unshift(prev[path[0]]);
    play(frames.length, 415, (i,p,done) => {
      const step = frames[i];
      title('Dijkstra 最短路', 'A → F');
      edges.forEach(([u,v,w],k)=>{
        const route = done && path.includes(u) && path.includes(v) && Math.abs(path.indexOf(u)-path.indexOf(v))===1;
        const active = step.active.includes(k);
        edge(nodes,u,v,w,route ? green : active ? gold : dim,false,active ? step.a===u ? p : 1-p : null);
      });
      for (const [id,pos] of Object.entries(nodes)) {
        const color = done ? path.includes(id) ? green : dim :
          id===step.a ? gold : step.fixed.includes(id) ? blue : dim;
        vertex(pos,id+(step.dist[id] ?? '∞'),color);
      }
      caption(done ? path.join(' → ')+'   长度 '+dist.F : '确定 '+step.a+' 的最短距离为 '+step.dist[step.a],done ? green : gold);
    },740);
  }

  // 14 · 缩短示例以适应卡片。失配时保持文本下标，按前缀表回退模式下标。
  function kmp() {
    const s='ABABABCABAB', pat='ABABC', prefix=[0], frames=[];
    for (let j=1,k=0;j<pat.length;j++) {
      while (k && pat[j]!==pat[k]) k=prefix[k-1];
      if (pat[j]===pat[k]) k++;
      prefix.push(k);
    }
    let a=0,b=0;
    while (a<s.length && b<pat.length) {
      const same = s[a]===pat[b];
      if (!same) frames.push({a,b,same,compare:true});
      frames.push({a,b,same});
      if (same) { a++; b++; }
      else if (b) b=prefix[b-1];
      else a++;
    }
    frames.push({a,b});
    const x = k => 20 + 22*k;
    play(frames.length, 285, (i,p,done) => {
      const {a,b,same,compare} = frames[i], next=frames[i+1] || frames[i];
      const start=a-b, offset=mix(start,next.a-next.b,p);
      const color=done ? green : same ? gold : compare ? red : blue;
      title('KMP 匹配',done ? '匹配成功' : same ? '比较字符' : '失配回退',color);
      [...s].forEach((ch,k)=>tile(x(k),52,ch,k===a && !done ? color :
        k>=start && k<a && (same || done || k>=next.a-next.b) ? green : dim,20));
      [...pat].forEach((ch,k)=>tile(x(k+offset),105,ch,k===b && (same || compare) ? color :
        k<(same || done ? b : next.b) ? green : dim,20));
      if (!done) {
        const pointer=x(mix(a,next.a,p));
        if (same || compare) arrow(pointer,68,pointer,88,color);
        else arrow(x(start),78,x(next.a-next.b),78,blue);
      }
      caption(done ? '从下标 '+start+' 开始匹配成功' : same ? '已匹配 '+b+' 个字符' :
        compare ? 'A 与 C 失配，文本指针不回退' : '复用前缀 AB，模式串右移 2 位',color);
    });
  }

  // 15 · 顺次插入 1、2、3，父节点和新节点同红，变色并绕 1 左旋。
  function redBlack() {
    const initial=[[66,44],[130,78],[194,112]], final=[[66,105],[130,49],[194,105]];
    const labels=['插入红色节点 2','插入红色节点 3','父子同红，2 变黑、1 变红','以 1 为支点左旋','恢复平衡，根节点为黑色'];
    play(5,465,(i,p,done)=>{
      title('红黑树', ['插入','插入','变色','左旋','完成'][i],done?green:gold);
      const t=done ? 1 : i===3 ? p : 0;
      const pos=initial.map(([x,y],k)=>[x,mix(y,final[k][1],t)]);
      for(let k=1;k<=2;k++) {
        const [x,y]=pos[k-1], [u,v]=pos[k];
        const f=k<=i ? 1 : k===i+1 ? p : 0;
        line(x,y,mix(x,u,f),mix(y,v,f),i===2 && p<.55 && k===2 ? red : blue,3);
      }
      pos.forEach(([x,y],k)=>{
        if (k>i+1) return;
        const black=k===(i+p>=2.55 ? 1 : 0);
        ctx.globalAlpha=k>i ? p : 1;
        dot(x,y,15,black ? muted : red);
        dot(x,y,13,black ? '#090c16' : '#b0344c');
        text(k+1,x,y+5);
        ctx.globalAlpha=1;
      });
      caption(labels[i],done ? green : gold);
    });
  }

  // 16 · n & (n - 1) 每轮只消去最低位的 1。
  function bits() {
    const values=[42];
    while (values.at(-1)) values.push(values.at(-1) & (values.at(-1)-1));
    play(values.length,620,(i,p,done)=>{
      const n=values[i], bit=n & -n;
      title('统计二进制中的 1', '计数 '+i);
      const rows=done ? [['n',n]] : [['n',n],['n − 1',n-1],['结果',n & (n-1)]];
      rows.forEach(([label,v],r)=>{
        const y=45+34*r;
        text(label,26,y+5,muted,12);
        for(let j=0;j<6;j++) {
          const mask=1<<(5-j), set=v & mask, focus=mask===bit;
          const color=done ? green : focus ? r===2 ? green : gold : set ? blue : dim;
          const reveal = r===2 ? Math.min(1,Math.max(0,p*8-(5-j))) : 1;
          ctx.globalAlpha = reveal;
          tile(65+33*j,y-8*(1-reveal),Number(!!set),color);
          ctx.globalAlpha = 1;
        }
      });
      if (done) text('42 = 32 + 8 + 2',130,98,green,19);
      else line(51,96,244,96,muted,1);
      caption(done ? '一共消去了 '+i+' 个 1' : 'n & (n − 1)   消去最低位的 1',done ? green : gold);
    });
  }

  // 17 · 在正方形内均匀取点，随样本累积更新圆内比例。
  function monteCarlo() {
    let batch=-1;
    const points=[];
    play(61,35,(i,p,done,round)=>{
      if (round!==batch) {
        points.length=0;
        batch=round;
        let hits=0;
        for(let k=0;k<360;k++) {
          const x=Math.random()*2-1, y=Math.random()*2-1;
          const inside=x*x+y*y<=1;
          if (inside) hits++;
          points.push({x,y,inside,hits});
        }
      }
      const count = Math.min(360, Math.floor((i+p)*6)+1);
      const hits = points[count-1].hits;
      box(10,20,120,120,dim,0);
      dot(70,80,60,'#193757');
      ctx.strokeStyle=blue; ctx.lineWidth=1; ctx.stroke();
      for (let k=0;k<count;k++) {
        const {x,y,inside}=points[k];
        dot(70+x*60,80+y*60,1.65,inside ? green : gold);
      }
      text('蒙特卡洛估算',194,33,ink);
      text('圆内 '+hits+' / '+count,194,64,green,12);
      text('π ≈ 4 × 圆内占比',194,92,muted,12);
      text((4*hits/count).toFixed(3),194,122,gold,21);
    });
  }

  // 18 · f(x) = (x-3)²，学习率 0.2。沿曲线移动，越靠近最低点步长越小。
  function descent() {
    const steps=[0];
    while (steps.length<8) {
      const x=steps.at(-1);
      steps.push(x-.2*2*(x-3));
    }
    const X=v=>19+37*v, Y=v=>119-8.8*(v-3)**2;
    play(steps.length,320,(i,p,done)=>{
      const now=mix(steps[i],steps[i+1] ?? steps[i],p);
      title('梯度下降','f(x) = (x − 3)²');
      line(12,120,248,120,dim);
      for(let k=0;k<120;k++) line(X(k/20),Y(k/20),X((k+1)/20),Y((k+1)/20),k/20<now ? blue : '#495c7c',2.5);
      for(let k=0;k<=i;k++) dot(X(steps[k]),Y(steps[k]),3,blue);
      dot(X(now),Y(now),6,done ? green : gold);
      text('第 '+i+' 步',130,49,muted,12);
      text('x = '+now.toFixed(3),130,72,done ? green : gold,15);
      caption(done ? '逐步逼近最低点 x = 3' : '学习率 0.2    沿负梯度方向前进',done ? green : gold);
    });
  }

  // 19 · 保存后继，断开旧链接，接到已反转的前缀上，再移动两个指针。
  function reverseList() {
    const x=k=>4+42*k;
    play(6,460,(i,p,done)=>{
      title('反转链表',done ? '新头节点 5' : '已反转 '+i+' / 5');
      text('∅',11,85,muted); text('∅',249,85,muted);
      for(let k=1;k<=5;k++) {
        const current = k===i+1;
        const direction = k<=i || (current && p>=.5) ? -1 : 1;
        const fraction=current ? Math.abs(2*p-1) : 1;
        const color=current ? gold : k<=i ? green : blue;
        const d=x(k)+direction*12;
        if (fraction>.25) arrow(d,80,d+direction*17*fraction,80,color);
        tile(x(k),80,k,color,23);
      }
      const shift=Math.max(0,(p-.7)/.3);
      text(done ? '头节点' : 'prev',mix(i ? x(i) : 16,x(i+1),shift),49,green,12);
      if(!done) text('curr',mix(x(i+1),i===4 ? 243 : x(i+2),shift),116,gold,12);
      caption(done ? '5 → 4 → 3 → 2 → 1 → ∅' :
        '保存 '+(i===4?'∅':i+2)+'，让 '+(i+1)+' 指向 '+(i || '∅'),done ? green : gold);
    });
  }

  // 20 · 打家劫舍，只保留前两项，依次计算不选与选当前房屋的收益。
  function rolling() {
    const values=[2,7,9,3,1], frames=[];
    let older=0, last=0;
    for (const v of values) {
      const best=Math.max(last,older+v);
      frames.push({older,last,best});
      older=last; last=best;
    }
    play(values.length+1,465,(i,p,done)=>{
      title('打家劫舍', '滚动更新');
      values.forEach((v,k)=>tile(38+k*46,45,v,k===i ? gold : k<i ? blue : dim,34));
      const {older,last,best}=frames[Math.min(i,frames.length-1)];
      const shift=i>=frames.length-1 ? 0 : Math.max(0, (p-.3)/.7);
      const xs=[54,130,206];
      ['dp[i−2]','dp[i−1]','dp[i]'].forEach((s,k)=>text(s,xs[k],81,muted,11));
      ctx.globalAlpha=Math.max(0,1-3*shift);
      tile(xs[0],105,older,blue,44);
      ctx.globalAlpha=1;
      tile(mix(xs[1],xs[0],shift),105,last,blue,44);
      tile(mix(xs[2],xs[1],shift),105,best,green,44);
      caption(done ? '不选相邻房屋，最多获得 '+best :
        'max('+last+', '+older+' + '+values[i]+') = '+best,done ? green : gold);
    });
  }

  // 21 · 正数数组，达标则缩左端，否则扩右端。结束时回到最短的合格窗口。
  function windowSum() {
    const values=[2,3,1,2,4,3], frames=[];
    let left=0, right=-1, total=0, best;
    while (right<values.length-1 || total>=7) {
      if (total>=7) total-=values[left++];
      else total+=values[++right];
      const size=right-left+1;
      if (total>=7 && (!best || size<best.size)) best={left,right,total,size};
      frames.push({left,right,total,size:best?.size});
    }
    frames.push(best);
    play(frames.length,230,(i,p,done)=>{
      const a=frames[i], b=frames[i+1] || a;
      const x=k=>30+k*40, color=done ? green : a.total>=7 ? gold : blue;
      title('滑动窗口', '目标和 ≥ 7');
      text('窗口和 '+a.total,67,48,color);
      text('最短长度 '+(a.size ?? '—'),190,48,muted);
      values.forEach((v,k)=>tile(x(k),79,v,k>=a.left && k<=a.right ? color : dim,32,29));
      const l=x(mix(a.left,b.left,p))-16, r=x(mix(a.right,b.right,p))+16;
      line(l,100,l,109,color); line(l,109,r,109,color); line(r,100,r,109,color);
      caption(done ? '最短子数组 [4, 3]，长度 2' : i===frames.length-2 ? '扫描结束，回看最短窗口' :
        a.total>=7 ? '已经达标，收缩左边界' : '还未达标，扩展右边界',color);
    });
  }

  // 22 · 辗转相除，把余数移到下一轮作为除数。
  function euclid() {
    const frames=[];
    let a=1071,b=462;
    while (b) {
      const r=a%b;
      frames.push({a,b,r,q:Math.floor(a/b)});
      a=b; b=r;
    }
    play(frames.length+1,650,(i,p,done)=>{
      title('欧几里得算法', done ? '余数为 0' : '第 '+(i+1)+' 轮');
      if(done) {
        text(a,130,92,green,38);
        for(const x of [55,205]) for(let j=0;j<8;j++) {
          const angle=j*Math.PI/4;
          line(x+12*Math.cos(angle),78+12*Math.sin(angle),x+20*Math.cos(angle),78+20*Math.sin(angle),gold);
        }
        caption('1071 和 462 的最大公约数',green);
        return;
      }
      const {a:m,b:n,q,r}=frames[i];
      const unit=232/m;
      text(m+' = '+n+' × '+q+' + '+r,130,53,ink,16);
      box(14,71,232,31,dim);
      for(let k=0;k<q;k++) {
        const f=Math.max(0,Math.min(1,p*q-k));
        box(14+k*n*unit,71,n*unit-2,31,'#384865',2);
        if(f>0) box(14+k*n*unit,71,(n*unit-2)*f,31,blue,2);
        if(f>.9) text(n,13+(k+.5)*n*unit,91,bg,12);
      }
      if (r) {
        box(246-r*unit,71,r*unit,31,gold);
        if (r*unit>24) text(r,246-r*unit/2,91,bg,12);
        else {
          const center=246-r*unit/2;
          line(center,102,center,110,gold,1);
          text(r,center,123,gold,12);
        }
      }
      caption(r ? '余数 '+r+'，下一轮用 '+n+' 除以 '+r : '整除，最后一个非零除数是 '+n);
    },760);
  }

  const animations = [
    gauss, bubble, growth, merge, anim_binary_search, counting, stability, activities,
    stairs, editDistance, queens, bounds, flow, shortest, kmp, redBlack, bits,
    monteCarlo, descent, reverseList, rolling, windowSum, euclid
  ];
  return id => {
    cancelAnimationFrame(previewAnimId);
    if (id != null) animations[id]();
  };
})();
