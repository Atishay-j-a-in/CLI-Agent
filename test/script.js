document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('new-task');
  const addBtn = document.getElementById('add-btn');
  const list = document.getElementById('task-list');

  function addTask() {
    const text = input.value.trim();
    if (!text) return;
    const li = document.createElement('li');
    li.innerHTML = `<span>${text}</span><button class="delete">✖</button>`;
    li.querySelector('.delete').addEventListener('click', () => li.remove());
    li.querySelector('span').addEventListener('click', () => li.classList.toggle('completed'));
    list.appendChild(li);
    input.value = '';
  }

  addBtn.addEventListener('click', addTask);
  input.addEventListener('keypress', e => {
    if (e.key === 'Enter') addTask();
  });
});
