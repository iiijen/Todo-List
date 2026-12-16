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

function getTodayDate() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getTodayTasks(tasks) {
    const today = getTodayDate();

    return tasks.filter(task => {
        return task.dueDate === today;
    });
}

function getUpcomingTasks(tasks) {
    const today = getTodayDate();

    return tasks.filter(task => {
        return task.dueDate > today;
    });
}


const testTasks = [
    { title: "Task A", dueDate: getTodayDate() },
    { title: "Task B", dueDate: "2027-01-10" },
    { title: "Task C", dueDate: getTodayDate() }
];

console.log(
    "Upcoming Tasks:",
    getUpcomingTasks(testTasks)
);


console.log("Today:", getTodayDate());
console.log("Today's Tasks:", getTodayTasks(testTasks));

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
    const taskModal = document.getElementById("task-modal");
    const openTaskModal = document.getElementById("open-task-modal");
    const openTaskModalAll = document.getElementById("open-task-modal-all");
    const closeTaskModal = document.getElementById("close-task-modal");
    const cancelTaskModal = document.getElementById("cancel-task-modal");
    const newTaskForm = document.getElementById("new-task-form");
    const todayCount = document.getElementById("today-count");
    const completedCount = document.getElementById("completed-count");
    const remainingCount = document.getElementById("remaining-count");
    const todayTaskList = document.getElementById("today-task-list");
    const upcomingTaskList = document.getElementById("upcoming-task-list");
    const modalTitle = document.getElementById("task-modal-title");
    const modalForm = document.getElementById("new-task-form");
    const modalTitleInput = document.getElementById("new-task-title");
    const modalDescriptionInput = document.getElementById("new-task-description");
    const modalCategoryInput = document.getElementById("new-task-category");
    const modalPriorityInput = document.getElementById("new-task-priority");
    const modalDueDateInput = document.getElementById("new-task-due-date");
    const taskSubmitButton = document.getElementById("task-submit-button");
    const deleteTaskModal = document.getElementById("delete-task-modal");
    const cancelDeleteTask = document.getElementById("cancel-delete-task");
    const confirmDeleteTask = document.getElementById("confirm-delete-task");
    const dashboardPage = document.getElementById("dashboard-page");
    const allTasksPage = document.getElementById("all-tasks-page");
    const navDashboard = document.getElementById("nav-dashboard");
    const navAllTasks = document.getElementById("nav-all-tasks");
    const allTasksList = document.getElementById("all-tasks-list");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const allTasksEmpty = document.getElementById("all-tasks-empty");
    const emptyStateTitle = document.getElementById("empty-state-title");
    const emptyStateDescription = document.getElementById("empty-state-description");
    const emptyStateAction = document.getElementById("empty-state-action");
    let currentFilter = "all";

    const taskSearchInput = document.getElementById("task-search-input");
    const taskSortSelect = document.getElementById("task-sort-select");
    let searchKeyword = "";

    let deletingTaskId = null;

    const STORAGE_KEY = 'tasks';
    let tasks = [];
    let storageReady = true;
    let editingTaskId = null;

    const toast = document.getElementById("toast");

    let toastTimer;
    function showToast(message) {
    clearTimeout(toastTimer);

    toast.textContent = message;
    toast.classList.add("show");

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
    }

    filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => {
        btn.classList.toggle("active", btn === button);
        });

        renderAllTasks();
    });
    });

    taskSearchInput.addEventListener("input", () => {
    searchKeyword = taskSearchInput.value.trim().toLowerCase();

    renderAllTasks();
    });

    taskSortSelect.addEventListener("change", () => {
        renderAllTasks();
    });

    navDashboard.addEventListener("click", () => {
        dashboardPage.hidden = false;
        allTasksPage.hidden = true;

        navDashboard.classList.add("active");
        navAllTasks.classList.remove("active");
    });

    navAllTasks.addEventListener("click", () => {
        dashboardPage.hidden = true;
        allTasksPage.hidden = false;

        navDashboard.classList.remove("active");
        navAllTasks.classList.add("active");
    });

    closeTaskModal.addEventListener("click", () => {
        taskModal.close();
    });

    cancelTaskModal.addEventListener("click", () => {
        taskModal.close();
    });


    cancelDeleteTask.addEventListener("click", () => {
        deleteTaskModal.close();
    });

    deleteTaskModal.addEventListener("close", () => {
        deletingTaskId = null;
    });

    confirmDeleteTask.addEventListener("click", () => {
        if (deletingTaskId === null) return;

        tasks = tasks.filter(task => task.id !== deletingTaskId);

        saveTasks();
        renderTasks();
        showToast("Task deleted successfully");

        deleteTaskModal.close();
    });



    function openCreateTaskModal() {
        editingTaskId = null;

        modalForm.reset();

        modalTitle.textContent = "New Task";
        taskSubmitButton.textContent = "Create Task";

        taskModal.showModal();
    }

    openTaskModal.addEventListener("click", openCreateTaskModal);

    openTaskModalAll.addEventListener("click", openCreateTaskModal);

    function createDashboardTaskItem(task) {
        const li = document.createElement("li");
        li.className = "dashboard-task-item";

        const checkbox = document.createElement("button");
        checkbox.type = "button";
        checkbox.className = "task-checkbox";
        checkbox.textContent = task.completed ? "✓" : "";
        checkbox.setAttribute(
            "aria-label",
            task.completed ? "Mark as incomplete" : "Mark as complete"
        );

        const content = document.createElement("div");
        content.className = "task-content";

        const title = document.createElement("strong");
        title.textContent = task.title;

        const details = document.createElement("span");
        details.textContent =
            `${task.category} · ${task.priority} priority`;

        content.append(title, details);

        const menuButton = document.createElement("button");
        menuButton.type = "button";
        menuButton.className = "task-menu-button";
        menuButton.textContent = "⋯";
        menuButton.setAttribute("aria-label", "Task options");

        const menuWrapper = document.createElement("div");
        menuWrapper.className = "task-menu-wrapper";

        const menu = document.createElement("div");
        menu.className = "task-dropdown";
        menu.hidden = true;

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit Task";

        editButton.addEventListener("click", () => {
            menu.hidden = true;
            menuButton.setAttribute("aria-expanded", "false");

            openEditTaskModal(task);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete Task";

        deleteButton.addEventListener("click", () => {
            deletingTaskId = task.id;

            menu.hidden = true;
            menuButton.setAttribute("aria-expanded", "false");

            deleteTaskModal.showModal();
        });

        menu.append(editButton, deleteButton);
        menuWrapper.append(menuButton, menu);

        li.append(checkbox, content, menuWrapper);

        menuButton.setAttribute("aria-expanded", "false");

        menuButton.addEventListener("click", () => {
            const shouldOpen = menu.hidden;

            document.querySelectorAll(".task-dropdown").forEach(dropdown => {
                dropdown.hidden = true;
            });

            document.querySelectorAll(".task-menu-button").forEach(button => {
                button.setAttribute("aria-expanded", "false");
            });

            menu.hidden = !shouldOpen;
            menuButton.setAttribute("aria-expanded", String(shouldOpen));
        });

        if (task.completed) {
            li.classList.add("completed");
        }

        checkbox.addEventListener("click", () => {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        });

        return li;
    }

    function sortTasks(taskList, sortOrder) {
    const sortedTasks = [...taskList];

    sortedTasks.sort((a, b) => {
        if (sortOrder === "dueDateDesc") {
        return b.dueDate.localeCompare(a.dueDate);
        }

        return a.dueDate.localeCompare(b.dueDate);
    });

    return sortedTasks;
    }

    function renderEmptyState(taskList) {
    if (taskList.length > 0) {
        allTasksEmpty.hidden = true;
        return;
    }

    allTasksEmpty.hidden = false;

    const searchKeyword = taskSearchInput.value.trim();

    if (tasks.length === 0) {
        emptyStateTitle.textContent = "No tasks yet";
        emptyStateDescription.textContent =
        "Start organizing your day by creating your first task.";
        emptyStateAction.textContent = "Create Your First Task";

    } else if (searchKeyword) {
        emptyStateTitle.textContent = "No search results";
        emptyStateDescription.textContent =
        "Try searching with a different keyword.";
        emptyStateAction.textContent = "Clear Search";

    } else if (currentFilter === "completed") {
        emptyStateTitle.textContent = "No completed tasks yet";
        emptyStateDescription.textContent =
        "Complete a task to see it here.";
        emptyStateAction.textContent = "View All Tasks";

    } else if (currentFilter === "active") {
        emptyStateTitle.textContent = "No active tasks";
        emptyStateDescription.textContent =
        "All your tasks are completed.";
        emptyStateAction.textContent = "View All Tasks";

    } else {
        allTasksEmpty.hidden = true;
    }
    }

    function renderAllTasks() {
        allTasksList.replaceChildren();

        const filteredTasks = tasks.filter(task => {
            // 第一關：狀態篩選
            if (currentFilter === "active" && task.completed) {
            return false;
            }

            if (currentFilter === "completed" && !task.completed) {
            return false;
            }

            // 第二關：關鍵字搜尋
            const title = (task.title ?? "").toLowerCase();
            const description = (task.description ?? "").toLowerCase();

            const matchesSearch =
            title.includes(searchKeyword) ||
            description.includes(searchKeyword);

            return matchesSearch;
        });

        const sortedTasks = sortTasks(
            filteredTasks,
            taskSortSelect.value
        );

        renderEmptyState(sortedTasks);

        sortedTasks.forEach(task => {
            const taskItem = createDashboardTaskItem(task);
            allTasksList.append(taskItem);
        });
    }

    function openEditTaskModal(task) {
        editingTaskId = task.id;

        modalTitle.textContent = "Edit Task";
        taskSubmitButton.textContent = "Save Changes";

        modalTitleInput.value = task.title;
        modalDescriptionInput.value = task.description ?? "";
        modalCategoryInput.value = task.category;
        modalPriorityInput.value = task.priority;
        modalDueDateInput.value = task.dueDate;

        taskModal.showModal();
    }


    function renderDashboardTasks() {
        const todayTasks = getTodayTasks(tasks);
        const upcomingTasks = getUpcomingTasks(tasks);

        todayTaskList.replaceChildren();
        upcomingTaskList.replaceChildren();

        todayTasks.forEach(task => {
            todayTaskList.append(createDashboardTaskItem(task));
        });

        upcomingTasks.forEach(task => {
            upcomingTaskList.append(createDashboardTaskItem(task));
        });
    }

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
        renderDashboardStats();
        renderDashboardTasks();
        renderAllTasks();
    }

    function renderDashboardStats() {
        const todayTasks = getTodayTasks(tasks);

        const completedTasks = tasks.filter(task => {
            return task.completed;
        });

        const remainingTasks = tasks.filter(task => {
            return !task.completed;
        });

        todayCount.textContent = String(todayTasks.length).padStart(2, "0");
        completedCount.textContent = String(completedTasks.length).padStart(2, "0");
        remainingCount.textContent = String(remainingTasks.length).padStart(2, "0");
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

    newTaskForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const title = modalTitleInput.value.trim();
        const description = modalDescriptionInput.value.trim();
        const category = modalCategoryInput.value;
        const priority = modalPriorityInput.value;
        const dueDate = modalDueDateInput.value;

        if (!title || !dueDate) return;

        if (editingTaskId === null) {
            // Create Mode：新增任務
            tasks.push(createTask({
                title,
                description,
                category,
                priority,
                dueDate
            }));
            showToast("Task created successfully");
        } else {
            // Edit Mode：修改原本的任務
            const task = tasks.find(task => task.id === editingTaskId);

            if (!task) {
                alert("Task not found.");
                return;
            }

            task.title = title;
            task.description = description;
            task.category = category;
            task.priority = priority;
            task.dueDate = dueDate;
            showToast("Task updated successfully");
        }

        saveTasks();
        renderTasks();

        taskModal.close();
        modalForm.reset();
        editingTaskId = null;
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