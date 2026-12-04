// just to use the elements from html
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const filterToggleBtn = document.getElementById('filterToggleBtn');
const filterMenu = document.getElementById('filterMenu');
const removeFilterBtn = document.getElementById('removeFilterBtn');
const clearCompletedBtn = document.getElementById('clearCompletedBtn');
const filterButtons = document.querySelectorAll('.filter-option');
const taskCounter = document.getElementById('taskCounter');

// Variable to keep track of the current filter state, initialized to 'all' to show all tasks by default
let currentFilter = 'all';

// Function to save tasks to localStorage, create array of tasks, and store them as a JSON string
function saveTasks() {
    const taskItems = taskList.querySelectorAll('li');
    const tasks = Array.from(taskItems).map(li => ({
        text: li.querySelector('span').textContent,
        done: li.classList.contains('done'),
        skipped: li.classList.contains('skipped')
    }));
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function updateCounter() {
    const allItems = taskList.querySelectorAll('li');
    const completedCount = taskList.querySelectorAll('li.done').length;
    const remainingCount = allItems.length - completedCount;

    const taskWord = remainingCount === 1 ? 'task' : 'tasks';
    taskCounter.textContent = completedCount > 0
        ? `${remainingCount} ${taskWord} left · ${completedCount} completed`
        : `${remainingCount} ${taskWord} left`;
}

function updateEmptyState() {
    const allItems = Array.from(taskList.querySelectorAll('li'));
    const totalCount = allItems.length;
    const visibleCount = allItems.filter(li => li.style.display !== 'none').length;

    if (totalCount === 0) {
        emptyState.textContent = 'No tasks yet. Add one above to get started.';
        emptyState.classList.remove('hidden');
        return;
    }

    if (visibleCount === 0) {
        const messages = {
            active: 'No active tasks right now.',
            completed: 'No completed tasks yet.',
            skipped: 'No skipped tasks right now.'
        };
        emptyState.textContent = messages[currentFilter] || 'No matching tasks.';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');
}

function applyFilter() {
    const taskItems = taskList.querySelectorAll('li');

    taskItems.forEach(li => {
        const isDone = li.classList.contains('done');
        const isSkipped = li.classList.contains('skipped');

        let shouldShow = true;
        if (currentFilter === 'active') {
            shouldShow = !isDone && !isSkipped;
        } else if (currentFilter === 'completed') {
            shouldShow = isDone;
        } else if (currentFilter === 'skipped') {
            shouldShow = isSkipped;
        }

        li.style.display = shouldShow ? '' : 'none';
    });

    // Update filter button states whenever currentFilter changes
    removeFilterBtn.classList.toggle('hidden', currentFilter === 'all');

    filterButtons.forEach(button => {
        button.classList.toggle('active-filter', button.dataset.filter === currentFilter);
    });

    updateEmptyState();
}

// Function to render a task in the task list , create a list item, add a span for the task text, and a delete button
function renderTask(task) {
    const li = document.createElement('li');
    if (task.done) li.classList.add('done');
    if (task.skipped) li.classList.add('skipped');

    const span = document.createElement('span');
    span.textContent = task.text;

    const skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.textContent = 'Skip';
    skipBtn.classList.add('skip-btn');

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.textContent = 'Delete';
    deleteBtn.classList.add('delete-btn');

    li.addEventListener('click', () => {
        li.classList.toggle('done');
        if (li.classList.contains('done')) {
            li.classList.remove('skipped');
        }
        saveTasks();
        applyFilter();
        updateCounter();
    });

    skipBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        li.classList.toggle('skipped');
        if (li.classList.contains('skipped')) {
            li.classList.remove('done');
        }
        saveTasks();
        applyFilter();
        updateCounter();
    });

    deleteBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        li.remove();
        saveTasks();
        applyFilter();
        updateCounter();
    });

    li.appendChild(span);
    li.appendChild(skipBtn);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);
}

function addTask() {
    const taskText = taskInput.value.trim();
    if (!taskText) return;

    renderTask({ text: taskText, done: false, skipped: false });
    saveTasks();
    applyFilter();
    updateCounter();
    taskInput.value = '';
}

// Function to load tasks from localStorage and render them in the task list , parse the JSON string back into an array of tasks, and call renderTask for each task
function loadTasks() {
    const saved = localStorage.getItem('tasks');
    const tasks = saved ? JSON.parse(saved) : [];
    tasks.forEach(task => renderTask(task));
    applyFilter();
    updateCounter();
}

// Toggle the collapsible filter menu
filterToggleBtn.addEventListener('click', () => {
    filterMenu.classList.toggle('hidden');
});

// Select a filter option
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        currentFilter = btn.dataset.filter;
        applyFilter();
    });
});

// Reset filter back to "all"
removeFilterBtn.addEventListener('click', () => {
    currentFilter = 'all';
    applyFilter();
});

clearCompletedBtn.addEventListener('click', () => {
    const completedItems = taskList.querySelectorAll('li.done');
    completedItems.forEach(li => li.remove());
    saveTasks();
    applyFilter();
    updateCounter();
});

// Event listeners for adding tasks when the button is clicked or when the Enter key is pressed
addTaskBtn.addEventListener('click', addTask);

taskInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        addTask();
    }
});

// Load tasks from localStorage when the page is loaded , call the loadTasks function to retrieve and render any saved tasks
loadTasks();