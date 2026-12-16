function createTask({
    title,
    description = "",
    category = "Personal",
    priority = "Medium",
    dueDate,
    completed = false
}) {
    return {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        dueDate,
        completed: Boolean(completed),
        createdAt: new Date().toISOString()
    };
}

console.log(createTask({
    title: "Finish English homework",
    description: "Complete exercises 1–20",
    category: "Study",
    priority: "High",
    dueDate: "2026-12-20"
}));

document.addEventListener('DOMContentLoaded', () => {
    
    const taskInput = document.getElementById('task-input');
    const taskList = document.getElementById('task-list');
    const taskForm = document.querySelector('.input-area');
    const progressBar = document.getElementById('progress');
    const progressNumbers = document.getElementById('numbers');

    const STORAGE_KEY = 'tasks';
    let tasks = [];
    let storageReady = true;

    // 1. 儲存任務
    function saveTasks() {
        if (!storageReady) {
            alert('儲存資料異常，請先備份原始資料。');
            return false;
        }

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
            return true;
        } catch (error) {
            console.error('儲存失敗：', error);
            alert('任務儲存失敗，請檢查瀏覽器儲存空間。');
            return false;
        }
    }

    // 2. 載入任務，並相容舊版資料
    function loadTasks() {
        storageReady = false;
        const rawData = localStorage.getItem(STORAGE_KEY);

    // 第一次使用，沒有儲存資料
        if (rawData === null) {
            tasks = [];
            renderTasks();
            storageReady = true;
            return;
        }

        let savedTasks;

        try {
            savedTasks = JSON.parse(rawData);
        } catch (error) {
            console.error('任務資料格式錯誤：', error);
            alert('無法讀取已儲存的任務，原始資料已保留。');
            return;
        }

        if (!Array.isArray(savedTasks)) {
            console.error('任務資料不是陣列');
            alert('任務資料格式不正確，原始資料已保留。');
            return;
        }

        const validTasks = [];

        for (const task of savedTasks) {
            if (!task || typeof task !== 'object') {
                alert('部分任務資料格式錯誤，原始資料已保留。');
                return;
            }

            const title = task.title ?? task.text;

            if (typeof title !== 'string' || !title.trim()) {
                alert('部分任務缺少有效名稱，原始資料已保留。');
                return;
            }

            validTasks.push({
                id: typeof task.id === 'string' && task.id
                    ? task.id
                    : crypto.randomUUID(),

                title: title.trim(),

                description: typeof task.description === 'string'
                    ? task.description
                    : "",

                category: ["Work", "Study", "Personal"].includes(task.category)
                    ? task.category
                    : "Personal",

                priority: ["High", "Medium", "Low"].includes(task.priority)
                    ? task.priority
                    : "Medium",

                dueDate: typeof task.dueDate === 'string' &&
                        /^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)
                    ? task.dueDate
                    : "",

                completed: task.completed === true,

                createdAt: typeof task.createdAt === 'string'
                    ? task.createdAt
                    : new Date().toISOString()
            });
        }

        tasks = validTasks;
        storageReady = true;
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

        if (tasks.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.className = 'empty-message';
            emptyMessage.textContent = '目前沒有任務，新增一項今日計畫吧！';
            taskList.appendChild(emptyMessage);
        }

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

        tasks.push(createTask({
            title,
            dueDate: new Date().toLocaleDateString("en-CA")
        }));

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