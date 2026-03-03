document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    lucide.createIcons();

    // Elements
    const taskInput = document.getElementById('task-input');
    const priorityInput = document.getElementById('priority-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const searchInput = document.getElementById('search-input');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const emptyState = document.getElementById('empty-state');

    // Stats Elements
    const totalTasksEl = document.getElementById('total-tasks');
    const pendingTasksEl = document.getElementById('pending-tasks');
    const completionRateEl = document.getElementById('completion-rate');

    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';
    let searchQuery = '';

    // Initialize
    renderTasks();

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderTasks();
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    clearCompletedBtn.addEventListener('click', () => {
        tasks = tasks.filter(t => !t.completed);
        saveAndRender();
    });

    // Functions
    function addTask() {
        const text = taskInput.value.trim();
        if (!text) return;

        const newTask = {
            id: Date.now().toString(),
            text: text,
            priority: priorityInput.value,
            completed: false,
            createdAt: new Date()
        };

        tasks.unshift(newTask);
        taskInput.value = '';
        saveAndRender();
    }

    function toggleTask(id) {
        tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
        saveAndRender();
    }

    function deleteTask(id) {
        tasks = tasks.filter(t => t.id !== id);
        saveAndRender();
    }

    function saveAndRender() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        renderTasks();
    }

    function updateStats() {
        const total = tasks.length;
        const pending = tasks.filter(t => !t.completed).length;
        const rate = total === 0 ? 0 : Math.round(((total - pending) / total) * 100);

        totalTasksEl.textContent = total;
        pendingTasksEl.textContent = pending;
        completionRateEl.textContent = `${rate}%`;
    }

    function renderTasks() {
        updateStats();

        let filteredTasks = tasks.filter(task => {
            const matchesFilter =
                currentFilter === 'all' ||
                (currentFilter === 'active' && !task.completed) ||
                (currentFilter === 'completed' && task.completed);

            const matchesSearch = task.text.toLowerCase().includes(searchQuery);

            return matchesFilter && matchesSearch;
        });

        taskList.innerHTML = '';

        if (filteredTasks.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');

            filteredTasks.forEach(task => {
                const li = document.createElement('li');
                li.className = `task-item ${task.completed ? 'completed' : ''}`;

                li.innerHTML = `
                    <div class="task-checkbox ${task.completed ? 'checked' : ''}" onclick="window.toggleTask('${task.id}')">
                        <i data-lucide="check"></i>
                    </div>
                    <div class="task-content">
                        <span class="task-text">${escapeHtml(task.text)}</span>
                    </div>
                    <span class="priority-badge priority-${task.priority}">${task.priority}</span>
                    <div class="task-actions">
                        <button class="action-btn delete-btn" onclick="window.deleteTask('${task.id}')" title="Delete Task">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                `;

                taskList.appendChild(li);
            });

            lucide.createIcons();
        }
    }

    // Expose functions to window for onclick handlers
    window.toggleTask = toggleTask;
    window.deleteTask = deleteTask;

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});
