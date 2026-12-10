let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
function render() {
  list.innerHTML = tasks.map((t, i) =>
    `<li>${t} <button onclick="del(${i})">삭제</button></li>`).join('');
  localStorage.setItem('tasks', JSON.stringify(tasks));
}
function add() { tasks.push(task.value); task.value=''; render(); }
function del(i) { tasks.splice(i,1); render(); }
render();
