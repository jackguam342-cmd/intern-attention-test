// ===================================================================
// 细心度测试 · 4 分钟 — 全部前端,无后端依赖
// ===================================================================

// ---------- 测试数据 ----------

// T1 找不同:每轮一对内容,标记 diffIndex 为不同行的索引(0-based)
const T1_ROUNDS = [
  {
    title: '产品规格',
    left:  ['Product: Wireless Mouse Pro', 'Model: WM-2024', 'DPI: 1600', 'Weight: 95g', 'Battery: 30 days', 'Color: Matte Black'],
    right: ['Product: Wireless Mouse Pro', 'Model: WM-2024', 'DPI: 1600', 'Weight: 95g', 'Battery: 30 days', 'Color: Matte Gray'],
    diffIndex: 5,
  },
  {
    title: '联系信息',
    left:  ['Name: Sarah Chen', 'Email: sarah.chen@acmecorp.com', 'Phone: +1 415-555-0142', 'Title: Marketing Lead', 'LinkedIn: /in/sarahchen2024'],
    right: ['Name: Sarah Chen', 'Email: sara.chen@acmecorp.com',  'Phone: +1 415-555-0142', 'Title: Marketing Lead', 'LinkedIn: /in/sarahchen2024'],
    diffIndex: 1,
  },
  {
    title: '收货地址',
    left:  ['Recipient: ABC Logistics', 'Street: 1247 Market Street', 'City: San Francisco', 'State: CA', 'ZIP: 94103', 'Country: USA'],
    right: ['Recipient: ABC Logistics', 'Street: 1247 Market Street', 'City: San Francisco', 'State: CA', 'ZIP: 94013', 'Country: USA'],
    diffIndex: 4,
  },
  {
    title: '功能列表',
    left:  ['✓ Auto-save every 30 seconds', '✓ Multi-user collaboration', '✓ Version history (last 30 days)', '✓ Export to PDF, DOCX, CSV',  '✓ Single sign-on (Google, GitHub)', '✓ 24/7 customer support'],
    right: ['✓ Auto-save every 30 seconds', '✓ Multi-user collaboration', '✓ Version history (last 30 days)', '✓ Export to PDF, DOCX, XLSX', '✓ Single sign-on (Google, GitHub)', '✓ 24/7 customer support'],
    diffIndex: 3,
  },
  {
    title: '物流追踪',
    left:  ['Carrier: FedEx Express', 'Tracking: 7849-2031-5567', 'Status: In transit', 'Origin: Shenzhen, CN', 'Destination: Los Angeles, US', 'ETA: 2026-05-28'],
    right: ['Carrier: FedEx Express', 'Tracking: 7849-2031-5576', 'Status: In transit', 'Origin: Shenzhen, CN', 'Destination: Los Angeles, US', 'ETA: 2026-05-28'],
    diffIndex: 1,
  },
  {
    title: '权限设置',
    left:  ['Role: Editor',  'Read: Yes', 'Write: Yes', 'Delete: No', 'Share: Yes', 'Export: Yes'],
    right: ['Role: Editor',  'Read: Yes', 'Write: Yes', 'Delete: No', 'Share: No',  'Export: Yes'],
    diffIndex: 4,
  },
];

// T3 订单表 — 12 行,埋 6 个错(rowIndex 从 0 开始,对应 dataRows)
const T3_HEADERS = ['订单 ID', '客户名称', '邮箱', '日期', '金额', '状态'];
const T3_DATA = [
  ['ORD-1001', '张伟',   'zhangwei@example.com',   '2026-05-12', '¥1,250.00', '已发货'],
  ['ORD-1002', '李娜',   'lina@example.com',       '2026-05-12', '¥3,400.00', '已发货'],
  ['ORD-1003', '王芳',   'wangfangexample.com',    '2026-05-13', '¥890.00',   '已发货'],   // err: email no @
  ['ORD-1004', '刘洋',   'liuyang@example.com',    '2026-05-13', '¥2,150.00', '已发货'],
  ['ORD-1005', '陈杰',   'chenjie@example.com',    '2026-05-14', '¥1,750.00', '已发货'],
  ['ORD-1006', '周敏',   'zhoumin@example.com',    '2026-05-14', '¥980.00',   '已发货'],
  ['ORD-1007', '吴强',   'wuqiang@example.com',    '2026/05/15', '¥1,420.00', '已发货'],   // err: date format
  ['ORD-1001', '黄丽',   'huangli@example.com',    '2026-05-15', '¥2,300.00', '已发货'],   // err: duplicate ID
  ['ORD-1009', '林涛',   'lintao@example.com',     '2026-05-16', '¥3,4500.00','已发货'],   // err: amount format
  ['ORD-1010', '何静',   'hejing@example.com',     '2026-05-16', '¥1,180.00', ''],          // err: empty status
  ['ORD-1011', '高峰',   'gaofeng@example.com',    '2026-05-17', '¥2,890.00', '已发货'],
  ['ORD-1012', '杨帆',   'yangfan@exmaple.com',    '2026-05-17', '¥1,560.00', '已发货'],   // err: exmaple typo
];
// 错误单元格集合 (rowIdx, colIdx)
const T3_ERRORS = new Set([
  '2,2',   // wangfangexample.com (邮箱缺 @)
  '6,3',   // 2026/05/15 (日期格式)
  '7,0',   // 重复 ORD-1001
  '8,4',   // 金额格式 ¥3,4500.00
  '9,5',   // 状态为空
  '11,2',  // exmaple.com 拼写
]);

// ---------- 全局状态 ----------
const state = {
  startTime: 0,
  t1: { roundIdx: 0, results: [] },  // {round, correct, ms, timedOut}
  t2: null,
  t3: { marked: new Set(), startMs: 0, endMs: 0 },
  candidateName: '',
  tabSwitches: 0,
  tracking: false,
};

let timerId = null;
let roundStartMs = 0;

// 切出标签/最小化窗口监控:仅在测试进行中计数
document.addEventListener('visibilitychange', () => {
  if (state.tracking && document.visibilityState === 'hidden') {
    state.tabSwitches++;
  }
});

// ---------- 工具 ----------
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function fmtSec(s) {
  const m = Math.floor(s / 60), r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}
function setProgress(pct) {
  document.getElementById('progress-fill').style.width = pct + '%';
}
function startTimer(seconds, onTick, onZero) {
  clearInterval(timerId);
  let remaining = seconds;
  const el = document.getElementById('timer');
  const update = () => {
    el.textContent = fmtSec(Math.max(0, remaining));
    el.classList.toggle('warn', remaining <= 5);
    if (onTick) onTick(remaining);
    if (remaining <= 0) {
      clearInterval(timerId);
      if (onZero) onZero();
    }
    remaining--;
  };
  update();
  timerId = setInterval(update, 1000);
}
function stopTimer() { clearInterval(timerId); }

// ---------- 启动 ----------
function startTest() {
  state.candidateName = document.getElementById('candidate-name').value.trim();
  state.startTime = Date.now();
  state.tracking = true;
  document.getElementById('topbar').classList.remove('hidden');
  startT1();
}

// ---------- Test 1: 找不同 ----------
function startT1() {
  state.t1.roundIdx = 0;
  show('t1');
  setProgress(10);
  renderT1Round();
}
function renderT1Round() {
  const idx = state.t1.roundIdx;
  const r = T1_ROUNDS[idx];
  document.getElementById('t1-title').textContent = `环节 1 · 找不同  (${idx+1}/${T1_ROUNDS.length}) — ${r.title}`;
  document.getElementById('t1-feedback').textContent = '';
  document.getElementById('t1-feedback').className = 'feedback';
  setProgress(10 + 15 * idx);

  const board = document.getElementById('t1-board');
  board.innerHTML = '';
  const colL = document.createElement('div'); colL.className = 'diff-col';
  colL.innerHTML = '<h4>版本 A</h4>';
  const colR = document.createElement('div'); colR.className = 'diff-col';
  colR.innerHTML = '<h4>版本 B</h4>';

  for (let i = 0; i < r.left.length; i++) {
    const a = makeDiffRow(r.left[i],  i, 'left');
    const b = makeDiffRow(r.right[i], i, 'right');
    colL.appendChild(a);
    colR.appendChild(b);
  }
  board.appendChild(colL);
  board.appendChild(colR);

  roundStartMs = performance.now();
  startTimer(15, null, () => onT1Answer(-1, true));
}
function makeDiffRow(text, rowIdx, side) {
  const div = document.createElement('div');
  div.className = 'diff-row';
  div.textContent = text;
  div.dataset.idx = rowIdx;
  div.dataset.side = side;
  div.addEventListener('click', () => onT1Answer(rowIdx, false));
  return div;
}
function onT1Answer(pickedIdx, timedOut) {
  stopTimer();
  const r = T1_ROUNDS[state.t1.roundIdx];
  const ms = Math.round(performance.now() - roundStartMs);
  const correct = !timedOut && pickedIdx === r.diffIndex;
  state.t1.results.push({ round: state.t1.roundIdx, correct, ms, timedOut });

  // 反馈与高亮
  document.querySelectorAll('.diff-row').forEach(el => {
    el.classList.add('disabled');
    if (Number(el.dataset.idx) === r.diffIndex) el.classList.add('correct');
    else if (Number(el.dataset.idx) === pickedIdx && !correct) el.classList.add('wrong');
  });
  const fb = document.getElementById('t1-feedback');
  if (timedOut) { fb.textContent = '超时'; fb.className = 'feedback bad'; }
  else if (correct) { fb.textContent = `正确 · ${(ms/1000).toFixed(2)}s`; fb.className = 'feedback ok'; }
  else { fb.textContent = '错误,正确答案已高亮'; fb.className = 'feedback bad'; }

  setTimeout(() => {
    state.t1.roundIdx++;
    if (state.t1.roundIdx >= T1_ROUNDS.length) {
      setProgress(33);
      show('bridge1');
    } else {
      renderT1Round();
    }
  }, 1100);
}

// ---------- Test 2: 指令陷阱 ----------
function startT2() {
  show('t2');
  setProgress(40);
  state.t2 = { startMs: performance.now() };
  startTimer(75, null, () => {
    // 超时自动提交
    submitT2(new Event('timeout'));
  });
}
function submitT2(ev) {
  if (ev && ev.preventDefault) ev.preventDefault();
  stopTimer();
  const form = document.getElementById('t2-form');
  const fd = new FormData(form);
  const ms = Math.round(performance.now() - state.t2.startMs);
  const name  = (fd.get('name')  || '').toString();
  const email = (fd.get('email') || '').toString();
  const phone = (fd.get('phone') || '').toString();
  const dob   = (fd.get('dob')   || '').toString();
  const dept  = (fd.get('dept')  || '').toString();
  const yearsRaw = (fd.get('years') || '').toString();
  const years = yearsRaw === '' ? null : Number(yearsRaw);
  const skills = fd.getAll('skill').map(s => s.toString());
  const notes = (fd.get('notes') || '').toString();

  const checks = [
    { id: 'fill', label: '所有必填字段已填写', pass:
        name.trim() && email.trim() && phone.trim() && dob.trim() && dept.trim() && years !== null },
    { id: 'lowercase', label: '全名全小写', pass: name === name.toLowerCase() && /[a-z]/.test(name) },
    { id: 'email', label: '邮箱符合 firstname.lastname@example.com 格式', pass:
        /^[a-z0-9]+\.[a-z0-9]+@example\.com$/.test(email) },
    { id: 'phone', label: '手机号以 + 开头', pass: phone.trim().startsWith('+') && phone.replace(/[^\d]/g,'').length >= 8 },
    { id: 'date', label: '出生日期 YYYY-MM-DD 格式', pass: /^\d{4}-\d{2}-\d{2}$/.test(dob) },
    { id: 'dept', label: '部门 = 运营', pass: dept === '运营' },
    { id: 'skill', label: '"AI Tools" 仅当工龄 ≥ 2 时勾选', pass:
        years !== null && ((years >= 2) === skills.includes('AI Tools')) },
    { id: 'notes', label: '备注留空', pass: notes.trim() === '' },
  ];
  state.t2.checks = checks;
  state.t2.ms = ms;
  state.t2.raw = { name, email, phone, dob, dept, years, skills, notes };
  setProgress(66);
  show('bridge2');
}

// ---------- Test 3: 数据校对 ----------
function startT3() {
  show('t3');
  setProgress(70);
  state.t3.marked = new Set();
  state.t3.startMs = performance.now();
  renderT3Table();
  updateT3Counter();
  startTimer(90, null, () => submitT3());
}
function renderT3Table() {
  const wrap = document.getElementById('t3-wrap');
  let html = '<table class="t3-table"><thead><tr>';
  for (const h of T3_HEADERS) html += `<th>${h}</th>`;
  html += '</tr></thead><tbody>';
  for (let r = 0; r < T3_DATA.length; r++) {
    html += '<tr>';
    for (let c = 0; c < T3_DATA[r].length; c++) {
      const cell = T3_DATA[r][c];
      html += `<td data-r="${r}" data-c="${c}">${cell || '<span style="color:#999">(空)</span>'}</td>`;
    }
    html += '</tr>';
  }
  html += '</tbody></table>';
  wrap.innerHTML = html;
  wrap.querySelectorAll('td[data-r]').forEach(td => {
    td.addEventListener('click', () => toggleT3Cell(td));
  });
}
function toggleT3Cell(td) {
  const key = `${td.dataset.r},${td.dataset.c}`;
  if (state.t3.marked.has(key)) {
    state.t3.marked.delete(key);
    td.classList.remove('marked');
  } else {
    state.t3.marked.add(key);
    td.classList.add('marked');
  }
  updateT3Counter();
}
function updateT3Counter() {
  document.querySelector('#t3-counter b').textContent = state.t3.marked.size;
}
function submitT3() {
  stopTimer();
  state.t3.endMs = performance.now();
  // 计算 P/R
  const marked = state.t3.marked;
  const trueErrors = T3_ERRORS;
  let tp = 0, fp = 0, fn = 0;
  for (const m of marked) (trueErrors.has(m) ? tp++ : fp++);
  for (const e of trueErrors) if (!marked.has(e)) fn++;
  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall    = tp + fn === 0 ? 0 : tp / (tp + fn);
  const f1 = precision + recall === 0 ? 0 : 2 * precision * recall / (precision + recall);
  state.t3.metrics = { tp, fp, fn, precision, recall, f1 };
  setProgress(100);
  renderResult();
}

// ---------- 结果计算 ----------
function calcScores() {
  // T1: 每轮 25 分(答对 15 + 速度 10),最后缩放到 100 分制
  let t1Raw = 0;
  for (const r of state.t1.results) {
    if (r.correct) {
      t1Raw += 15;
      const speedFactor = Math.max(0, 1 - r.ms / 15000);
      t1Raw += Math.round(10 * speedFactor);
    }
  }
  const t1 = Math.round(t1Raw / (T1_ROUNDS.length * 25) * 100);
  // T2: 8 项,每项 12.5 分(满分 100)
  const passes = state.t2.checks.filter(c => c.pass).length;
  const t2 = Math.round((passes / state.t2.checks.length) * 100);
  // T3: F1 × 100
  const t3 = Math.round(state.t3.metrics.f1 * 100);
  // 加权: T1 25% · T2 40% · T3 35%
  const base = Math.round(t1 * 0.25 + t2 * 0.40 + t3 * 0.35);
  // 切出标签扣分:每次 -15,最多扣 30
  const penalty = Math.min(state.tabSwitches * 15, 30);
  const total = Math.max(0, base - penalty);
  return { t1, t2, t3, base, penalty, total };
}
function makeProfile(scores) {
  const { t1, t2, t3 } = scores;
  if (t2 < 50) return ['⚠ 不读指令', '指令依从度极低 — 实习生岗位上这是高风险信号(本地化/Strapi/上传错文件夹常见原因)。'];
  if (t3 < 40) return ['⚠ 长篇阅读盲区', '能听懂指令但长内容里识别错误的能力弱 — 校对/审稿/数据核对类任务慎用。'];
  if (t1 < 50 && t2 >= 70 && t3 >= 70) return ['慢但准', '反应不快,但指令和校对都很好。适合需要深度的内容/数据工作。'];
  if (t1 >= 70 && t2 >= 70 && t3 >= 70) return ['全能型 ★', '速度、指令、校对三项都过线。优先考虑发 offer。'];
  if (t1 >= 70 && (t2 < 60 || t3 < 60)) return ['快但糙', '反应快但容易漏细节 — 适合执行类工作,关键交付前需要 review 把关。'];
  return ['中等', '没有明显短板也没有突出亮点。看面试其他维度综合判断。'];
}
function renderResult() {
  show('result');
  state.tracking = false;
  const s = calcScores();

  const candidate = state.candidateName ? `<div style="margin-bottom:8px"><b>候选人:</b> ${escapeHtml(state.candidateName)}</div>` : '';
  document.getElementById('result-summary').innerHTML = `
    ${candidate}
    <div><span class="big">${s.total}</span><span class="label">/ 100</span></div>
  `;
}
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// ---------- 导出 ----------
function exportJSON() {
  const s = calcScores();
  const payload = {
    candidate: state.candidateName || null,
    completed_at: new Date().toISOString(),
    duration_sec: Math.round((Date.now() - state.startTime) / 1000),
    scores: s,
    t1_rounds: state.t1.results,
    t2_checks: state.t2.checks,
    t2_raw_inputs: state.t2.raw,
    t3_metrics: state.t3.metrics,
    t3_marked_cells: [...state.t3.marked],
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (state.candidateName || 'anonymous').replace(/[^a-zA-Z0-9一-龥]/g, '_');
  a.href = url;
  a.download = `attention_test_${safeName}_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
