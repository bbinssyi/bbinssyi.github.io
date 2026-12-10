let tasks = JSON.parse(localStorage.getItem('tasks') || '[]')
  .map(t => typeof t === 'string' ? { text: t, due: null, done: false } : { done: false, ...t });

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
