// 大话算法 v3 — 共享执行引擎
'use strict';

class TraceEngine {
  constructor(canvasId, codeBodyId, varGridId, callstackId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.codeBody = document.getElementById(codeBodyId);
    this.varGrid = document.getElementById(varGridId);
    this.callstackEl = document.getElementById(callstackId);

    this.algo = null;
    this.currentStep = -1;
    this.state = {};
    this.playing = false;
    this.playTimer = null;
    this.breakpoints = new Set();
    this.callStack = [];
    this.executedLines = new Set();
    this.renderer = null;
    this.prevStepData = null;
    this.omitted = 0;

    this.codeFontSize = parseInt(DHLearning.get('dh3_font_size')) || 15;
    this._apply_font_size();
  }

  // ===== 加载算法 =====
  load(algo,position) {
    const meta = algo.meta || {};
    if (!algo.source) algo.source = meta.source_lines || [];
    if (!algo.track_vars) algo.track_vars = meta.track_vars || {};
    if (!algo.var_classes) algo.var_classes = meta.var_classes || {};
    if (!algo.initial_data) algo.initial_data = meta.initial_data || {};
    if (!algo.program_output) algo.program_output = meta.program_output || [];
    if (!algo.important_vars) {
      algo.important_vars = {};
      const classes = algo.var_classes;
      Object.entries(classes).forEach(([k, info]) => {
        const cat = (typeof info === 'object') ? info.category : info;
        algo.important_vars[k] = cat === 'primary' ? '主要' : '其他';
      });
      if (Object.keys(algo.important_vars).length === 0) {
        (algo.track_vars.primary || []).forEach(v => { algo.important_vars[v] = '主要'; });
        (algo.track_vars.secondary || []).forEach(v => { algo.important_vars[v] = '其他'; });
      }
    }
    this.algo = algo;
    document.getElementById('compact-option').hidden = !algo.recorded;
    this.breakpoints.clear();
    this.showSecondary = false;
    this.codeBody.scrollTo(0, 0);
    this._init_code_panel();
    document.getElementById('step-total').textContent = algo.steps.length;
    // 恢复进度时直接画上次的快照，避免问题预览短暂闪现。
    if (position>=0) {
      this.stop_play();
      this._rewind();
      this.go_to_step(Math.min(position,algo.steps.length-1));
    } else this.reset();
  }

  _init_renderer() {
    this.prevStepData = null;
    this.renderer = new Stage.Player(this.canvas, this.algo.recorded ? 'trace' : 'concept', this.algo);
  }

  _init_code_panel() {
    this.codeBody.innerHTML = '';
    this.algo.source.forEach((line, i) => {
      const div = document.createElement('div');
      div.className = 'code-line';
      div.dataset.line = i;
      div.innerHTML = `<button type="button" class="line-num" data-line="${i}" aria-label="在第 ${i + 1} 行切换断点">${i+1}</button><div class="line-content">${this._hl(line)}</div>`;
      div.querySelector('.line-num').addEventListener('click', e => {
        this._toggle_bp(i);
      });
      this.codeBody.appendChild(div);
    });
  }

  _hl(s) {
    s = s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const re = /(\/\/.*$|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|\b(int|float|char|void|return|if|else|while|for|do|struct|typedef|const|static|sizeof|double|long|unsigned|short|switch|case|default|break|continue|goto|enum|union|extern|register|volatile|signed|auto|inline|restrict|NULL|EOF|stdin|stdout|stderr|size_t|FILE)\b|\b(printf|scanf|sprintf|fprintf|malloc|calloc|realloc|free|main|make_node|strlen|strcmp|strcpy|strcat|memset|memcpy|memmove|abs|rand|srand|clock|time|qsort|pow|sqrt|floor|ceil|fopen|fclose|fgets|fputs|fread|fwrite|exit|atoi|atof|strtol|strtod)\b|\b(\d+\.?\d*(?:e[+-]?\d+)?f?)\b|\b([a-zA-Z_]\w*)\b/gi;
    return s.replace(re, (m, comment, strlit, kw, fn, num, ident) => {
      if (comment) return `<span class="cmt">${m}</span>`;
      if (strlit)  return `<span class="str">${m}</span>`;
      if (kw)      return `<span class="kw">${m}</span>`;
      if (fn)      return `<span class="fn">${m}</span>`;
      if (num)     return `<span class="num">${m}</span>`;
      return m;
    });
  }

  _toggle_bp(line) {
    this.breakpoints.has(line) ? this.breakpoints.delete(line) : this.breakpoints.add(line);
    document.querySelectorAll('.line-num').forEach(el => {
      const l = parseInt(el.dataset.line);
      const dot = el.querySelector('.breakpoint');
      el.setAttribute("aria-pressed",String(this.breakpoints.has(l)));
      if (this.breakpoints.has(l)) { if (!dot) { const d=document.createElement('div'); d.className='breakpoint'; el.appendChild(d); } }
      else { if (dot) dot.remove(); }
    });
  }

  _highlight_line(line) {
    document.querySelectorAll('.code-line').forEach(el => el.classList.remove('active'));
    const t = document.querySelector(`.code-line[data-line="${line}"]`);
    const hint = document.getElementById('line-hint');
    hint.hidden = !!t;
    hint.title = t ? '' : '轨迹行号 ' + (line + 1) + ' 超出当前代码范围';
    if (t) {
      t.classList.add('active');
      const c = this.codeBody;
      const top = t.offsetTop;
      if (top < c.scrollTop || top + t.offsetHeight > c.scrollTop + c.clientHeight) c.scrollTop = top - c.clientHeight / 3;
    }
  }

  _mark_executed() {
    this.codeBody.querySelectorAll('.code-line').forEach(el => {
      el.classList.toggle('executed', this.executedLines.has(Number(el.dataset.line)));
    });
  }

  _render_vars(changedKeys, before) {
    const classes = this.algo.var_classes;
    const data = this.state;
    const step = this.algo.steps[this.currentStep];
    const fields = document.createDocumentFragment();
    const focus = document.createDocumentFragment();
    const arrays = document.createDocumentFragment();
    const extras = document.createDocumentFragment();
    const add = (parent,key,v,changed,hot=false) => {
      const item = document.createElement('div');
      item.className = 'var-item'+(changed?' var-changed':'')+(hot?' var-highlight':'');
      const name=document.createElement('span'),value=document.createElement('span');
      name.className='var-name';
      value.className='var-val';
      name.textContent=key;
      value.textContent=v;
      item.append(name,' = ',value);
      parent.append(item);
    };
    const pointer = key => ['prev','curr','nextTemp','slow','fast'].includes(key);
    const format = v => typeof v==='number' && !Number.isInteger(v) ? String(Number(v.toPrecision(7))) : v??'·';
    for (const [key,value] of Object.entries(data)) {
      if(key==='concept'||key==='cut'||classes[key]?.category==='hidden') continue;
      const changed=changedKeys.includes(key);
      if (!Array.isArray(value)) {
        let label=format(value);
        if(data.list && (pointer(key)||key==='entry')) label=value<0?'NULL':'节点 '+data.list[value];
        else if (this.algo.recorded && pointer(key) && ['reverse_list','find_middle','find_kth_from_end','detect_cycle'].includes(step.func) && typeof value==='number') label='节点 '+value;
        else if(value && typeof value==='object') label=JSON.stringify(value);
        if(key!=='phase')add(fields,key==='_return'?'返回值':key,label,changed);
        continue;
      }
      if(classes[key]?.type==='tree'){
        add(arrays,key,value[0]+'（根节点）',changed);
        continue;
      }
      const grid=Array.isArray(value[0]);
      const rows=grid?value:[value];
      const big=grid || value.length>15;
      for (const [r,row] of rows.entries()) for (const [j,v] of row.entries()) {
        const prev=grid?before[key]?.[r]?.[j]:before[key]?.[j];
        const diff=prev!==v && changed;
        const write=step.write;
        const hot=write ? write[0]===key && write[1].at(-1)===j && (!grid || write[1][0]===r)
          : data.concept?.kind==='dp_rolling' && ['dp','tails'].includes(key) ? data.concept.active?.includes(j)
          : grid ? data.i===r && (data.j??data.w)===j
          : (data.concept?.compare || [data.mid,data.left,data.right,data.i,data.j]).includes(j);
        const important=hot || (diff && before[key]!==undefined && !grid && value.length<=30);
        add(hot?focus:big && !important?extras:arrays,key+(grid?'['+r+']':'')+'['+j+']',format(v),diff,hot);
      }
    }
    const row=document.createElement('div');
    row.className='var-row';
    row.append(focus, fields, arrays);
    if(data.phase)add(row,'说明',data.phase,false);
    this.varGrid.replaceChildren();
    if(row.childElementCount)this.varGrid.append(row);
    if(extras.childElementCount){
      const toggle=document.createElement('button');
      const more=document.createElement('div');
      more.className='var-row';
      more.append(extras);
      toggle.className='var-toggle';
      const update=()=>{
        more.hidden=!this.showSecondary;
        toggle.setAttribute('aria-expanded',String(this.showSecondary));
        toggle.textContent=(more.hidden?'▸':'▾')+' 其他变量 ('+more.childElementCount+')';
      };
      toggle.onclick=()=>{this.showSecondary=!this.showSecondary;update()};
      update();
      this.varGrid.append(toggle,more);
    }
  }

  // 深拷贝状态（数组也拷贝），避免引用共享
  _snapshot_state() {
    const snap = {};
    for (const [k, v] of Object.entries(this.state)) {
      snap[k] = Array.isArray(v) ? [...v] : v;
    }
    return snap;
  }

  _render_viz(step, prevStep, prevState) {
    if (!this.renderer) return;
    // 用调用栈推断当前函数（普通 step 没有 func 字段）
    const func = step.func || (this.callStack.length > 0 ? this.callStack[this.callStack.length - 1] : null);
    const stepData = {
      step: this.currentStep,
      line: step.line,
      type: step.type,
      func: func,
      write: step.write,
      result: step.result,
      gap: this.omitted,
      listState: step.listState,
      vars: { ...this.state },
      var_classes: this.algo.var_classes || {},
    };
    if (prevStep && prevState) {
      this.prevStepData = {
        step: this.currentStep - 1,
        line: prevStep.line,
        type: prevStep.type,
        func: func,
        vars: prevState,
        var_classes: this.algo.var_classes || {},
      };
    }
    // 隐藏画布时也保留前一帧数据，切回动画或进入专注模式时保持高亮一致。
    if (!this.canvas.clientWidth || !this.renderer.width) return;
    this.renderer.render(stepData, this.prevStepData, this.playing ? this.get_speed() : 765);
  }

  _render_output(stepIdx) {
    const outputEl = document.getElementById('output-content');
    if (!outputEl) return;
    const outputs = this.algo.program_output || [];
    // 累积显示到当前步骤为止的输出
    const visible = outputs.filter(o => o.after_step <= stepIdx + 1);
    if (visible.length === 0) {
      outputEl.innerHTML = '<div class="output-line idle">暂无输出</div>';
      return;
    }
    outputEl.innerHTML = visible.map(o => `<div class="output-line">${this._escape_html(o.text)}</div>`).join('');
    // 滚动到底部
    const panel = document.getElementById('output-panel');
    if (panel) panel.scrollTop = panel.scrollHeight;
  }

  _escape_html(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  _render_call_stack() {
    this.callstackEl.replaceChildren();
    if (!this.callStack.length) return;
    this.callstackEl.textContent = '调用栈';
    this.callStack.forEach(f => {
      const el = document.createElement('span');
      el.className = 'callstack-item';
      el.textContent = f;
      this.callstackEl.append(el);
    });
    this.callstackEl.scrollLeft = this.callstackEl.scrollWidth;
  }

  // 快照按词法作用域独立保存。跳转、返回函数或回退时不沿用上次调用的局部值。
  _apply_step(step,changed) {
    if (changed) for(const [key,v] of Object.entries(step.vars)) {
      if(JSON.stringify(this.state[key])!==JSON.stringify(v)) changed.push(key);
    }
    this.state=step.vars;
    this.callStack=step.stack || [];
    this.executedLines.add(step.line-1);
  }

  go_to_step(idx) {
    if (idx===-1 && this.algo && !this.algo.recorded && this.currentStep>=0) return this.reset();
    if (!this.algo || idx<0 || idx>=this.algo.steps.length || idx===this.currentStep) return;
    const steps=this.algo.steps;
    const previous=this.currentStep;
    const backwards=idx<previous;
    if(backwards) this.executedLines.clear();
    for(let i=backwards?0:previous+1;i<idx;i++) this.executedLines.add(steps[i].line-1);
    const prevState=this._snapshot_state();
    const changed=[];
    const step=steps[idx];
    const skipped=this.playing && previous>=0 ? Math.max(0,idx-previous-1) : 0;
    const sampled=skipped && steps.slice(previous+1,idx+1).some(t=>t.gap);
    this.omitted=sampled?'中间过程已节选':skipped?'略过 '+skipped+' 步':'';
    const gap=document.getElementById('step-gap');
    gap.textContent=this.omitted||(step.gap?(step.loops?'省略 '+step.gap+' 轮':'中间过程已节选'):'');
    gap.hidden=!gap.textContent;
    this._apply_step(step,changed);
    this.currentStep=idx;
    this._highlight_line(step.line - 1);
    this._mark_executed();
    this._render_vars(changed,prevState);
    if (!this.varGrid.childElementCount) {
      const idle=document.createElement('span');
      idle.className='idle';
      idle.textContent=idx===0 && this.algo.recorded?'程序从 main 函数开始，变量会随执行过程显示。':'当前步骤暂无变量';
      this.varGrid.append(idle);
    }
    this._render_viz(step, steps[previous], prevState);
    this._render_call_stack();
    this._render_output(idx);
    this._sync_controls();
  }

  redraw() {
    if (!this.renderer || !this.canvas.clientWidth) return;
    this.renderer.stop_animation();
    this.renderer.resize();
    this._render_viz(this.algo.steps[this.currentStep] || {type:'preview'}, null, null);
  }

  step_forward() {
    if (this.currentStep >= this.algo.steps.length - 1) return this.stop_play();
    let next=this.currentStep+1;
    // 自动播放走教学关键帧。断点、单步及详细播放均使用全部已记录步骤。
    if(this.playing && this.algo.recorded && !this.breakpoints.size && document.getElementById('compact-play').checked) {
      while(next<this.algo.steps.length-1 && !this.algo.steps[next].auto) next++;
    }
    this.go_to_step(next);
    if (this.currentStep >= this.algo.steps.length - 1) this.stop_play();
  }

  step_backward() { this.go_to_step(this.currentStep - 1); }

  _rewind() {
    this.currentStep = -1;
    this.state = {};
    this.callStack = [];
    this.executedLines.clear();
    this.omitted=0;
    this.renderer?.stop_animation();
    this._init_renderer();
    if (this.renderer) {
      this.renderer.set_initial_data(this.algo.initial_data);
      this.renderer.clear();
    }
  }

  reset() {
    this.stop_play();
    this._rewind();
    if (this.algo.recorded) return this.go_to_step(0);
    // 理解动画的首帧可能已经做了比较或赋值。预览独立于轨迹，不占用第 1 步。
    this.codeBody.scrollTo(0,0);
    this.codeBody.querySelector('.active')?.classList.remove('active');
    this._mark_executed();
    document.getElementById('line-hint').hidden=true;
    document.getElementById('step-gap').hidden=true;
    this._render_call_stack();
    this._render_output(-1);
    this.varGrid.innerHTML='<span class="idle">开始演示后，这里会显示变量的变化。</span>';
    this._render_viz({type:'preview'},null,null);
    this._sync_controls();
  }

  get_speed() { return Math.max(30, 1500 - document.getElementById('speed-slider').value * 147); }

  _show_skip_toast(msg) {
    const toast=document.getElementById('notice');
    toast.textContent=msg;
    toast.hidden=false;
    clearTimeout(this._skipToastTimer);
    this._skipToastTimer=setTimeout(()=>toast.hidden=true,1800);
  }
  _update_play_button() {
    const btn = document.getElementById('btn-play');
    const end = this.algo && this.currentStep >= this.algo.steps.length - 1;
    btn.innerHTML = this.playing ? UI.icon('pause') + '暂停' :
      end ? UI.icon('reset') + '重放' : UI.icon('play') + '播放';
  }
  start_play() {
    // 已在末尾 → 重放 = 重置 + 播放
    if (this.currentStep >= this.algo.steps.length - 1) {
      this.reset();
    }
    this.playing = true;
    this._update_play_button();
    this._play_loop();
  }
  stop_play() {
    this.playing = false;
    if (this.playTimer) { clearTimeout(this.playTimer); this.playTimer = null; }
    this._sync_controls(false);
  }
  _play_loop() {
    if (!this.playing) return;
    this.step_forward();
    // 当前行有断点时自动暂停
    const cur = this.algo.steps[this.currentStep];
    if (cur && this.breakpoints.has((cur.line || 0) - 1)) {
      this.stop_play();
      return;
    }
    if (this.currentStep < this.algo.steps.length - 1)
      this.playTimer = setTimeout(() => this._play_loop(), this.get_speed());
    else
      this.stop_play();
  }
  play_to_bp() {
    // 在全部已记录步骤里找到下一个断点。
    for (let i = this.currentStep + 1; i < this.algo.steps.length; i++) {
      if (this.breakpoints.has((this.algo.steps[i].line || 0) - 1)) {
        this.go_to_step(i);
        return;
      }
    }
    this._show_skip_toast('后续步骤中没有可到达的断点');
  }

  _apply_font_size() {
    document.documentElement.style.setProperty('--code-font-size', this.codeFontSize+'px');
    document.documentElement.style.setProperty('--var-font-size', (this.codeFontSize-1)+'px');
    document.documentElement.style.setProperty('--output-font-size', (this.codeFontSize-2)+'px');
  }
  font_inc() { this.codeFontSize=Math.min(28,this.codeFontSize+1); this._apply_font_size(); DHLearning.put('dh3_font_size',this.codeFontSize); }
  font_dec() { this.codeFontSize=Math.max(11,this.codeFontSize-1); this._apply_font_size(); DHLearning.put('dh3_font_size',this.codeFontSize); }

  _sync_controls(emit = true) {
    const total = this.algo && Array.isArray(this.algo.steps) ? this.algo.steps.length : 0;
    const atStart = this.currentStep < (this.algo?.recorded ? 1 : 0);
    const atEnd = total > 0 && this.currentStep >= total - 1;
    const back = document.getElementById('btn-back');
    const step = document.getElementById('btn-step');
    const reset = document.getElementById('btn-reset');
    if (back) back.disabled = atStart;
    if (step) step.disabled = total === 0 || atEnd;
    if (reset) reset.disabled = total === 0 || this.currentStep < 0;
    this._update_play_button();
    if (!emit) return;
    document.dispatchEvent(new CustomEvent('dh:stepchange', {
      detail: {
        currentStep: this.currentStep,
        total,
        atStart,
        atEnd,
        playing: this.playing,
      },
    }));
  }
}
