
/* =================================
   STUDYFLOW - JAVASCRIPT
================================= */


/* =================================
   1. LOCAL STORAGE
================================= */

const STORAGE_KEY = "studyflow_tasks";

let tasks = [];

function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);
        tasks = savedTasks ? JSON.parse(savedTasks) : [];

        if (!Array.isArray(tasks)) {
            tasks = [];
        }
    } catch (error) {
        console.error("Gagal membaca data:", error);
        tasks = [];
    }
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}


/* =================================
   2. ELEMENT SELECTORS
================================= */

const taskList = document.getElementById("taskList");
const addTaskBtn = document.getElementById("addTaskBtn");

const totalTasks = document.getElementById("totalTasks");
const productivity = document.getElementById("productivity");

const currentDate = document.getElementById("currentDate");

const searchInput = document.querySelector(".search-box input");


/* =================================
   3. DATE
================================= */

function updateDate() {
    const today = new Date();

    currentDate.textContent = today.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    }).toUpperCase();
}


/* =================================
   4. RENDER TASKS
================================= */

function renderTasks(keyword = "") {

    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(keyword.toLowerCase())
    );

    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <p>No tasks found.</p>
                <small>Add a new task to get started!</small>
            </div>
        `;
    }

    filteredTasks.forEach(task => {

        const taskElement = document.createElement("div");
        taskElement.className = "task-item";

        const priorityClass = task.priority.toLowerCase();

        taskElement.innerHTML = `
            <button
                class="task-check ${task.completed ? "completed" : ""}"
                data-action="toggle"
                data-id="${task.id}"
                aria-label="Toggle task completion"
            >
                ${task.completed ? "✓" : ""}
            </button>

            <div class="task-info ${task.completed ? "completed-task" : ""}">
                <h4>${escapeHTML(task.title)}</h4>
                <p>${escapeHTML(task.due)}</p>
            </div>

            <span class="priority ${priorityClass}">
                ${escapeHTML(task.priority)}
            </span>

            <button
                class="task-action"
                data-action="edit"
                data-id="${task.id}"
                aria-label="Edit task"
                title="Edit task"
            >✎</button>

            <button
                class="task-action delete-action"
                data-action="delete"
                data-id="${task.id}"
                aria-label="Delete task"
                title="Delete task"
            >×</button>
        `;

        taskList.appendChild(taskElement);
    });

    updateStatistics();
}


/* =================================
   5. HTML SECURITY
================================= */

function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}


/* =================================
   6. ADD TASK
================================= */

function addTask() {

    const title = prompt("Masukkan nama tugas:");

    if (!title || !title.trim()) {
        return;
    }

    const due = prompt(
        "Masukkan deadline tugas:",
        "Today"
    );

    const priorityInput = prompt(
        "Pilih prioritas: High, Medium, Low",
        "Medium"
    );

    const priority = ["high", "medium", "low"].includes(
        (priorityInput || "").trim().toLowerCase()
    )
        ? priorityInput.trim().toLowerCase()
        : "medium";

    const newTask = {
        id: Date.now().toString(),
        title: title.trim(),
        due: due?.trim() || "No deadline",
        priority: priority,
        completed: false
    };

    tasks.unshift(newTask);

    saveTasks();
    renderTasks(searchInput.value);
}


/* =================================
   7. UPDATE TASK
================================= */

function toggleTask(id) {

    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks(searchInput.value);
}


/* =================================
   8. EDIT TASK
================================= */

function editTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const newTitle = prompt(
        "Edit nama tugas:",
        task.title
    );

    if (newTitle === null || !newTitle.trim()) {
        return;
    }

    const newDue = prompt(
        "Edit deadline:",
        task.due
    );

    if (newDue === null) return;

    tasks = tasks.map(item => {

        if (item.id === id) {
            return {
                ...item,
                title: newTitle.trim(),
                due: newDue.trim() || "No deadline"
            };
        }

        return item;
    });

    saveTasks();
    renderTasks(searchInput.value);
}


/* =================================
   9. DELETE TASK
================================= */

function deleteTask(id) {

    const confirmation = confirm(
        "Apakah kamu yakin ingin menghapus tugas ini?"
    );

    if (!confirmation) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks(searchInput.value);
}


/* =================================
   10. TASK EVENT LISTENER
================================= */

taskList.addEventListener("click", function(event) {

    const button = event.target.closest("[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "toggle") {
        toggleTask(id);
    }

    if (action === "edit") {
        editTask(id);
    }

    if (action === "delete") {
        deleteTask(id);
    }

});


/* =================================
   11. SEARCH TASK
================================= */

searchInput.addEventListener("input", function() {
    renderTasks(this.value);
});


/* =================================
   12. STATISTICS
================================= */

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.innerHTML = `
        ${completed} <span>/ ${total}</span>
    `;

    productivity.textContent = percentage + "%";
}


/* =================================
   13. POMODORO TIMER
================================= */

let timerSeconds = 25 * 60;
let timerInterval = null;
let isRunning = false;

const timerDisplay = document.getElementById("timerDisplay");
const timerButton = document.getElementById("timerButton");
const timerStatus = document.getElementById("timerStatus");

const focusSessions = document.getElementById("focusSessions");

let sessionCount = Number(
    localStorage.getItem("studyflow_sessions") || 0
);

focusSessions.textContent = sessionCount;


function updateTimerDisplay() {

    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}


function startTimer() {

    if (isRunning) return;

    isRunning = true;

    timerButton.textContent = "Ⅱ Pause Focus";
    timerStatus.textContent = "Stay Focused!";

    timerInterval = setInterval(() => {

        if (timerSeconds > 0) {

            timerSeconds--;
            updateTimerDisplay();

        } else {

            clearInterval(timerInterval);

            isRunning = false;
            sessionCount++;

            localStorage.setItem(
                "studyflow_sessions",
                sessionCount
            );

            focusSessions.textContent = sessionCount;

            timerButton.textContent = "↻ Start Again";
            timerStatus.textContent = "Session Completed!";

            alert("Great job! Focus session completed.");

            timerSeconds = 25 * 60;
            updateTimerDisplay();
        }

    }, 1000);
}


function pauseTimer() {

    clearInterval(timerInterval);

    isRunning = false;

    timerButton.textContent = "▶ Resume Focus";
    timerStatus.textContent = "Paused";
}


function resetTimer() {

    clearInterval(timerInterval);

    isRunning = false;
    timerSeconds = 25 * 60;

    updateTimerDisplay();

    timerButton.textContent = "▶ Start Focus";
    timerStatus.textContent = "Focus Time";
}


timerButton.addEventListener("click", () => {

    if (isRunning) {
        pauseTimer();
    } else {
        startTimer();
    }

});


/* =================================
   14. INITIALIZATION
================================= */

function initializeApp() {

    loadTasks();

    updateDate();

    renderTasks();

    updateTimerDisplay();

    focusSessions.textContent = sessionCount;

    addTaskBtn.addEventListener("click", addTask);

}

initializeApp();
