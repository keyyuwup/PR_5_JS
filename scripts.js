const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const filterButtons = document.querySelectorAll('.filter-btn');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

document.addEventListener('DOMContentLoaded', renderTasks);

taskInput.addEventListener('keydown', function(event) {
    if (event.key === 'Enter' && taskInput.value.trim() !== '') {
        addTask(taskInput.value.trim());
        taskInput.value = '';
    }
});

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelector('.filter-btn.active').classList.remove('active');
        btn.classList.add('active');

        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

function formatDate(dateString) {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${day}.${month}.${year}, ${hours}:${minutes}`;
}

function addTask(text) {
    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        date: new Date().toISOString()
    };
    tasks.unshift(newTask);
    saveToLocalStorage();
    renderTasks();
}

function renderTasks() {
    taskList.innerHTML = '';

    let filteredTasks = tasks;
    if (currentFilter === 'active') {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    }

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.dataset.id = task.id;
        if (task.completed) li.classList.add('completed');

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.onclick = () => toggleTask(task.id);

        const contentDiv = document.createElement('div');
        contentDiv.className = 'task-content';

        const spanText = document.createElement('span');
        spanText.className = 'task-text';
        spanText.textContent = task.text;

        spanText.ondblclick = () => editTask(task.id, spanText);

        const spanDate = document.createElement('span');
        spanDate.className = 'task-date';
        spanDate.textContent = formatDate(task.date);

        contentDiv.append(spanText, spanDate);

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = 'X';
        deleteBtn.onclick = () => deleteTask(task.id);

        li.append(checkbox, contentDiv, deleteBtn);
        taskList.appendChild(li);
    });
}

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, completed: !task.completed };
        }
        return task;
    });
    saveToLocalStorage();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveToLocalStorage();
    renderTasks();
}

function editTask(id, textElement) {
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit-input';
    input.value = textElement.textContent;

    textElement.replaceWith(input);
    input.focus();

    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            saveEdit(id, input.value);
        }
    });

    input.addEventListener('blur', function() {
        saveEdit(id, input.value);
    });
}

function saveEdit(id, newText) {
    if (newText.trim() === '') return;
    
    tasks = tasks.map(task => {
        if (task.id === id) {
            return { ...task, text: newText };
        }
        return task;
    });
    saveToLocalStorage();
    renderTasks();
}

function saveToLocalStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}