let tasks = JSON.parse(localStorage.getItem('tasks') || '[]')
  .map(t => typeof t === 'string' ? { text: t, due: null, done: false } : { done: false, ...t });

const now0 = new Date();
let calYear = now0.getFullYear();
let calMonth = now0.getMonth();
let selectedDay = null;

function save() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function sortTasks() {
  tasks.sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (!a.due && !b.due) return 0;
    if (!a.due) return 1;
    if (!b.due) return -1;
    return new Date(a.due) - new Date(b.due);
  });
}

function remaining(due) {
  if (!due) return '';
  const diff = new Date(due) - new Date();
  if (diff <= 0) return '⏰ 마감 지남';
  const d = Math.floor(diff / 86400000);
  const h = Math.floor(diff % 86400000 / 3600000);
  const m = Math.floor(diff % 3600000 / 60000);
  const s = Math.floor(diff % 60000 / 1000);
  return `남은 시간 ${d}일 ${h}시간 ${m}분 ${s}초`;
}

function dateKey(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function renderCalendar() {
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const lastDate = new Date(calYear, calMonth + 1, 0).getDate();
  const t0 = new Date();
  const todayKey = dateKey(t0.getFullYear(), t0.getMonth(), t0.getDate());

  let html = `
    <div class="cal-head">
      <button onclick="moveMonth(-1)">◀</button>
      <strong>${calYear}년 ${calMonth + 1}월</strong>
      <button onclick="moveMonth(1)">▶</button>
    </div>
    <div class="cal-grid">`;

  ['일', '월', '화', '수', '목', '금', '토'].forEach(w => {
    html += `<div class="cal-week">${w}</div>`;
  });

  for (let i = 0; i < firstDay; i++) html += '<div class="day empty"></div>';

  for (let d = 1; d <= lastDate; d++) {
    const key = dateKey(calYear, calMonth, d);
    const items = tasks.filter(t => t.due && t.due.slice(0, 10) === key);
    const pending = items.filter(t => !t.done).length;
    const finished = items.length - pending;
    const cls = ['day'];
    if (key === todayKey) cls.push('today');
    if (key === selectedDay) cls.push('selected');
    html += `
      <div class="${cls.join(' ')}" onclick="selectDay('${key}')">
        <span>${d}</span>
        ${pending ? `<em class="badge">${pending}</em>` : ''}
        ${finished ? `<em class="badge ok">${finished}</em>` : ''}
      </div>`;
  }
  html += '</div>';
  document.getElementById('calendar').innerHTML = html;

  const box = document.getElementById('dayTasks');
  if (!selectedDay) {
    box.innerHTML = '<p class="hint">날짜를 누르면 그날의 할 일이 보입니다.</p>';
    return;
  }
  const dayItems = tasks
    .filter(t => t.due && t.due.slice(0, 10) === selectedDay)
    .sort((a, b) => new Date(a.due) - new Date(b.due));
  box.innerHTML = `<h3>${selectedDay}</h3>` + (dayItems.length
    ? '<ul class="day-list">' + dayItems.map(t => `
        <li class="${t.done ? 'done' : ''}">
          <span class="text">${t.due.slice(11, 16)} · ${t.text}</span>
          <span>${t.done ? '✅' : ''}</span>
        </li>`).join('') + '</ul>'
    : '<p class="hint">이 날은 마감이 없습니다.</p>');
}

function moveMonth(n) {
  calMonth += n;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
}

function selectDay(key) {
  selectedDay = key;
  renderCalendar();
}

function render() {
  sortTasks();
  list.innerHTML = tasks.map((t, i) => `
    <li class="${t.done ? 'done' : ''}">
      <input type="checkbox" class="check" ${t.done ? 'checked' : ''} onchange="toggle(${i})">
      <div class="info">
        <div class="text">${t.text}</div>
        <small class="timer" data-due="${t.done ? '' : (t.due || '')}">${t.done ? '✅ 완료' : remaining(t.due)}</small>
      </div>
      <button onclick="del(${i})">삭제</button>
    </li>`).join('');
  save();
  tick();
  renderCalendar();
}

function tick() {
  document.querySelectorAll('.timer').forEach(el => {
    if (el.dataset.due) el.textContent = remaining(el.dataset.due);
    el.classList.toggle('over', el.textContent.includes('지남'));
  });
}

function add() {
  if (!task.value.trim()) return;
  tasks.push({ text: task.value, due: due.value || null, done: false });
  task.value = '';
  due.value = '';
  render();
}

function toggle(i) {
  tasks[i].done = !tasks[i].done;
  render();
}

function del(i) {
  tasks.splice(i, 1);
  render();
}

render();
setInterval(tick, 1000);
