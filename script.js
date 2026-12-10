function createTask(title, completed = false) {
    return {
        id: crypto.randomUUID(),
        title: title.trim(),
        completed: Boolean(completed),
        createdAt: new Date().toISOString()
    };
}

document.addEventListener('DOMContentLoaded', () => {
    
    const taskInput = document.getElementById('task-input');
    const taskList = document.getElementById('task-list');
    const taskForm = document.querySelector('.input-area');
    const progressBar = document.getElementById('progress');
    const progressNumbers = document.getElementById('numbers');

    const STORAGE_KEY = 'tasks';
    let tasks = [];

    // 1. 儲存任務
    function saveTasks() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    // 2. 載入任務，並相容舊版資料
    function loadTasks() {
        let savedTasks;

        try {
            savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        } catch (error) {
            console.error('無法讀取任務資料：', error);
            savedTasks = [];
        }

        if (!Array.isArray(savedTasks)) {
            savedTasks = [];
        }

        tasks = savedTasks
            .filter(task => task && typeof task === 'object')
            .map(task => {
                const title = task.title ?? task.text;

                if (typeof title !== 'string' || !title.trim()) {
                    return null;
                }

                return {
                    id: typeof task.id === 'string' && task.id
                        ? task.id
                        : crypto.randomUUID(),
                    title: title.trim(),
                    completed: task.completed === true,
                    createdAt: task.createdAt || new Date().toISOString()
                };
            })
            .filter(Boolean);

        renderTasks();
    }

    // 3. 更新進度
    function updateProgress(celebrate = false) {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;

        progressNumbers.textContent = `${completed} / ${total}`;
        progressBar.style.width = total
            ? `${(completed / total) * 100}%`
            : '0%';

        if (celebrate && total > 0 && completed === total) {
            if (typeof confetti === 'function') {
                Confetti();
            }
        }
    }

    // 4. 根據 tasks 陣列重新建立畫面
    function renderTasks(celebrate = false) {
        taskList.replaceChildren();

        tasks.forEach(task => {
            const li = document.createElement('li');

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'checkbox';
            checkbox.checked = task.completed;
            checkbox.setAttribute('aria-label', `完成任務：${task.title}`);

            const title = document.createElement('span');
            title.textContent = task.title;

            const buttons = document.createElement('div');
            buttons.className = 'task-buttons';

            const editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'edit-btn';
            editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
            editBtn.setAttribute('aria-label', '編輯任務');
            editBtn.disabled = task.completed;

            const deleteBtn = document.createElement('button');
            deleteBtn.type = 'button';
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
            deleteBtn.setAttribute('aria-label', '刪除任務');

            if (task.completed) {
                li.classList.add('completed');
            }

            checkbox.addEventListener('change', () => {
                task.completed = checkbox.checked;
                saveTasks();
                renderTasks(task.completed);
            });

            editBtn.addEventListener('click', () => {
                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'edit-input';
                input.value = task.title;

                li.replaceChild(input, title);
                input.focus();

                let finished = false;

                function finishEdit(save) {
                    if (finished) return;
                    finished = true;

                    if (save) {
                        const newTitle = input.value.trim();

                        if (newTitle) {
                            task.title = newTitle;
                            saveTasks();
                        }
                    }

                    renderTasks();
                }

                input.addEventListener('keydown', event => {
                    if (event.key === 'Enter') {
                        finishEdit(true);
                    } else if (event.key === 'Escape') {
                        finishEdit(false);
                    }
                });

                input.addEventListener('blur', () => finishEdit(true));
            });

            deleteBtn.addEventListener('click', () => {
                tasks = tasks.filter(item => item.id !== task.id);
                saveTasks();
                renderTasks();
            });

            buttons.append(editBtn, deleteBtn);
            li.append(checkbox, title, buttons);
            taskList.appendChild(li);
        });

        updateProgress(celebrate);
    }

    // 5. 新增任務
    taskForm.addEventListener('submit', event => {
        event.preventDefault();

        const title = taskInput.value.trim();
        if (!title) return;

        tasks.push(createTask(title));

        saveTasks();
        renderTasks();

        taskInput.value = '';
        taskInput.focus();
    });

    // 6. 網頁載入時讀取資料
    loadTasks();
});

const Confetti = () => {
    const count = 200;
    const defaults = {
        origin: { y: 0.7 },
    };

    function fire(particleRatio, opts) {
        confetti(Object.assign({}, defaults, opts, {
            particleCount: Math.floor(count * particleRatio),
        }));
    }

    fire(0.25, {
        spread: 26,
        startVelocity: 55,
    });

    fire(0.2, {
        spread: 60,
    });

    fire(0.35, {
        spread: 100,
        decay: 0.91,
        scalar: 0.8,
    });

    fire(0.1, {
        spread: 120,
        startVelocity: 25,
        decay: 0.92,
        scalar: 1.2,
    });

    fire(0.1, {
        spread: 120,
        startVelocity: 45,
    });
};