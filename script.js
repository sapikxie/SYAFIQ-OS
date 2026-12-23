
/* =================================
   SYAFIQ OS - MAIN JAVASCRIPT
================================= */

// CLOCK

function updateClock() {
    const now = new Date();

    document.getElementById("clock").textContent =
        now.toLocaleTimeString("id-ID");

    document.getElementById("date").textContent =
        now.toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}

updateClock();
setInterval(updateClock, 1000);


// GREETING

function updateGreeting() {
    const hour = new Date().getHours();
    let greeting = "Good night, Syafiq.";

    if (hour >= 4 && hour < 11) greeting = "Good morning, Syafiq.";
    else if (hour >= 11 && hour < 15) greeting = "Good afternoon, Syafiq.";
    else if (hour >= 15 && hour < 18) greeting = "Good evening, Syafiq.";

    document.getElementById("greeting").textContent = greeting;
}

updateGreeting();


// NAVIGATION

const navigationItems = document.querySelectorAll(".nav-item");
const pageSections = document.querySelectorAll(".page-section");

const pageTitles = {
    dashboard: "Dashboard",
    finance: "Finance",
    tasks: "Tasks",
    projects: "Projects",
    journal: "Journal",
    reminders: "Reminders",
    settings: "Settings"
};

navigationItems.forEach(item => {
    item.addEventListener("click", event => {
        event.preventDefault();

        const page = item.dataset.page;

        navigationItems.forEach(nav => nav.classList.remove("active"));
        pageSections.forEach(section => section.classList.remove("active"));

        item.classList.add("active");
        document.getElementById("page-" + page).classList.add("active");

        document.getElementById("page-title").textContent = pageTitles[page];
        document.getElementById("breadcrumb").textContent =
            "WORKSPACE / " + page.toUpperCase();
    });
});


// STORAGE HELPERS

function loadStorage(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key) || "[]");
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Storage error:", error);
        return [];
    }
}

function saveStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        alert("Data could not be saved. Check your browser storage.");
        console.error(error);
    }
}

function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(amount);
}

function getLocalDateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}


// =================================
// FINANCE TRACKER
// =================================

let transactions = loadStorage("syafiqTransactions").filter(item =>
    item &&
    typeof item.name === "string" &&
    Number.isSafeInteger(item.amount) &&
    item.amount > 0 &&
    ["income", "expense"].includes(item.type)
);

function updateFinance() {
    let income = 0;
    let expense = 0;

    transactions.forEach(item => {
        if (item.type === "income") income += item.amount;
        else expense += item.amount;
    });

    const balance = income - expense;

    document.getElementById("finance-balance").textContent = formatRupiah(balance);
    document.getElementById("finance-income").textContent = formatRupiah(income);
    document.getElementById("finance-expense").textContent = formatRupiah(expense);
    document.getElementById("dashboard-balance").textContent = formatRupiah(balance);

    renderTransactions();
}

function renderTransactions() {
    const list = document.getElementById("transaction-list");
    const category = document.getElementById("filter-category").value;
    const date = document.getElementById("filter-date").value;

    let filtered = transactions.slice();

    if (category !== "all") {
        filtered = filtered.filter(item => (item.category || "Other") === category);
    }

    if (date) {
        filtered = filtered.filter(item => item.dateKey === date);
    }

    filtered.reverse();
    list.innerHTML = "";

    if (filtered.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">Rp</div>
                <strong>No matching transactions</strong>
                <p>Your transactions will appear here.</p>
            </div>`;
        return;
    }

    filtered.forEach(transaction => {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const name = document.createElement("strong");
        name.textContent = transaction.name;

        const dateText = document.createElement("small");
        dateText.textContent = transaction.date || "Previous transaction";

        const categoryText = document.createElement("small");
        categoryText.textContent = transaction.category || "Other";

        info.append(name, dateText, categoryText);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const amount = document.createElement("div");
        amount.className = "transaction-amount " +
            (transaction.type === "income" ? "income-text" : "expense-text");

        amount.textContent =
            (transaction.type === "income" ? "+ " : "- ") +
            formatRupiah(transaction.amount);

        const actions = document.createElement("div");
        actions.className = "transaction-actions";

        const edit = document.createElement("button");
        edit.className = "edit-transaction";
        edit.textContent = "Edit";
        edit.addEventListener("click", () => editTransaction(transaction.id));

        const remove = document.createElement("button");
        remove.className = "delete-transaction";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => deleteTransaction(transaction.id));

        actions.append(edit, remove);
        right.append(amount, actions);
        item.append(info, right);
        list.appendChild(item);
    });
}

document.getElementById("finance-form").addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("transaction-name").value.trim();
    const amount = Number(document.getElementById("transaction-amount").value);
    const type = document.getElementById("transaction-type").value;
    const category = document.getElementById("transaction-category").value;

    if (!name || !Number.isSafeInteger(amount) || amount <= 0) {
        alert("Please enter a valid description and amount.");
        return;
    }

    const now = new Date();

    transactions.push({
        id: Date.now() + Math.random(),
        name,
        amount,
        type,
        category,
        date: now.toLocaleString("id-ID"),
        dateKey: getLocalDateKey(now)
    });

    saveStorage("syafiqTransactions", transactions);
    updateFinance();
    event.target.reset();
});

function editTransaction(id) {
    const item = transactions.find(transaction => transaction.id === id);
    if (!item) return;

    const name = prompt("Edit description:", item.name);
    if (name === null) return;
    if (!name.trim()) return alert("Description cannot be empty.");

    const amount = Number(prompt("Edit amount:", item.amount));
    if (!Number.isSafeInteger(amount) || amount <= 0) {
        return alert("Invalid amount.");
    }

    const type = prompt("Type: income or expense", item.type);
    if (type === null) return;
    if (!["income", "expense"].includes(type.trim().toLowerCase())) {
        return alert("Invalid transaction type.");
    }

    const categories = ["Food", "Transport", "Education", "Savings", "Entertainment", "Other"];
    const category = prompt("Category: " + categories.join(", "), item.category || "Other");
    if (category === null) return;
    if (!categories.includes(category.trim())) return alert("Invalid category.");

    item.name = name.trim();
    item.amount = amount;
    item.type = type.trim().toLowerCase();
    item.category = category.trim();

    saveStorage("syafiqTransactions", transactions);
    updateFinance();
}

function deleteTransaction(id) {
    if (!confirm("Delete this transaction?")) return;

    transactions = transactions.filter(item => item.id !== id);
    saveStorage("syafiqTransactions", transactions);
    updateFinance();
}

document.getElementById("filter-category").addEventListener("change", renderTransactions);
document.getElementById("filter-date").addEventListener("change", renderTransactions);

document.getElementById("reset-filter").addEventListener("click", () => {
    document.getElementById("filter-category").value = "all";
    document.getElementById("filter-date").value = "";
    renderTransactions();
});


// =================================
// TASK MANAGER
// =================================

let tasks = loadStorage("syafiqTasks").filter(item =>
    item &&
    typeof item.title === "string" &&
    typeof item.completed === "boolean"
);

let currentTaskFilter = "all";

function updateTaskStats() {
    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    document.getElementById("task-total").textContent = tasks.length;
    document.getElementById("task-completed").textContent = completed;
    document.getElementById("task-pending").textContent = pending;

    document.getElementById("dashboard-completed").textContent = completed;
    document.getElementById("dashboard-pending").textContent = pending;
}

function renderTasks() {
    const list = document.getElementById("task-list");
    list.innerHTML = "";

    let filtered = tasks.slice();

    if (currentTaskFilter === "pending") {
        filtered = filtered.filter(task => !task.completed);
    } else if (currentTaskFilter === "completed") {
        filtered = filtered.filter(task => task.completed);
    }

    filtered.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;

        const priority = { high: 0, medium: 1, low: 2 };
        return priority[a.priority] - priority[b.priority];
    });

    if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const icon = document.createElement("div");
        icon.className = "empty-icon";
        icon.textContent = "✓";

        const title = document.createElement("strong");
        title.textContent = "No tasks found";

        const description = document.createElement("p");
        description.textContent = "Add a task to get started.";

        empty.append(icon, title, description);
        list.appendChild(empty);
        return;
    }

    filtered.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item" + (task.completed ? " completed" : "");

        const main = document.createElement("div");
        main.className = "task-main";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark task as completed");

        checkbox.addEventListener("change", () => {
            task.completed = checkbox.checked;
            saveStorage("syafiqTasks", tasks);
            renderTasks();
            updateTaskStats();
        });

        const details = document.createElement("div");
        details.className = "task-details";

        const title = document.createElement("strong");
        title.textContent = task.title;

        details.appendChild(title);

        if (task.description) {
            const description = document.createElement("p");
            description.textContent = task.description;
            details.appendChild(description);
        }

        const meta = document.createElement("div");
        meta.className = "task-meta";

        const priority = document.createElement("span");
        priority.className = "task-tag priority-" + task.priority;
        priority.textContent = task.priority.toUpperCase();
        meta.appendChild(priority);

        if (task.deadline) {
            const deadline = document.createElement("span");
            deadline.className = "task-tag";

            const overdue = !task.completed &&
                task.deadline < getLocalDateKey();

            if (overdue) deadline.classList.add("task-overdue");

            deadline.textContent = overdue
                ? "Overdue: " + task.deadline
                : "Due: " + task.deadline;

            meta.appendChild(deadline);
        }

        details.appendChild(meta);
        main.append(checkbox, details);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const edit = document.createElement("button");
        edit.className = "task-edit";
        edit.textContent = "Edit";
        edit.addEventListener("click", () => editTask(task.id));

        const remove = document.createElement("button");
        remove.className = "task-delete";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => deleteTask(task.id));

        actions.append(edit, remove);
        item.append(main, actions);
        list.appendChild(item);
    });
}

document.getElementById("task-form").addEventListener("submit", event => {
    event.preventDefault();

    const title = document.getElementById("task-title").value.trim();
    const description = document.getElementById("task-description").value.trim();
    const deadline = document.getElementById("task-deadline").value;
    const priority = document.getElementById("task-priority").value;

    if (!title) return alert("Please enter a task name.");

    tasks.push({
        id: Date.now() + Math.random(),
        title,
        description,
        deadline,
        priority,
        completed: false,
        createdAt: new Date().toISOString()
    });

    saveStorage("syafiqTasks", tasks);
    renderTasks();
    updateTaskStats();
    event.target.reset();

    document.getElementById("task-priority").value = "medium";
});

function editTask(id) {
    const task = tasks.find(item => item.id === id);
    if (!task) return;

    const title = prompt("Edit task name:", task.title);
    if (title === null) return;
    if (!title.trim()) return alert("Task name cannot be empty.");

    const description = prompt("Edit description:", task.description || "");
    if (description === null) return;

    const deadline = prompt("Edit deadline (YYYY-MM-DD), leave blank for none:", task.deadline || "");
    if (deadline === null) return;

    if (deadline && !/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
        return alert("Use the date format YYYY-MM-DD.");
    }

    const priority = prompt("Priority: low, medium, high", task.priority);
    if (priority === null) return;

    if (!["low", "medium", "high"].includes(priority.trim().toLowerCase())) {
        return alert("Priority must be low, medium, or high.");
    }

    task.title = title.trim();
    task.description = description.trim();
    task.deadline = deadline;
    task.priority = priority.trim().toLowerCase();

    saveStorage("syafiqTasks", tasks);
    renderTasks();
    updateTaskStats();
}

function deleteTask(id) {
    if (!confirm("Delete this task?")) return;

    tasks = tasks.filter(task => task.id !== id);
    saveStorage("syafiqTasks", tasks);
    renderTasks();
    updateTaskStats();
}

document.querySelectorAll(".task-filter").forEach(button => {
    button.addEventListener("click", () => {
        currentTaskFilter = button.dataset.filter;

        document.querySelectorAll(".task-filter").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        renderTasks();
    });
});


// =================================
// INITIALIZE
// =================================

updateFinance();
renderTasks();
updateTaskStats();

console.log("SYAFIQ OS ONLINE");
console.log("Finance Tracker: READY");
console.log("Task Manager: READY");
console.log("Local Storage: ACTIVE");


// =================================
// PROJECT MANAGER
// =================================

let projects = loadStorage("syafiqProjects").filter(project =>
    project &&
    typeof project.name === "string" &&
    ["planning", "in-progress", "on-hold", "completed"].includes(project.status)
);

let currentProjectFilter = "all";
let editingProjectId = null;

const projectForm = document.getElementById("project-form");

function updateProjectStats() {
    document.getElementById("project-total").textContent = projects.length;

    document.getElementById("project-active").textContent =
        projects.filter(project => project.status === "in-progress").length;

    document.getElementById("project-completed").textContent =
        projects.filter(project => project.status === "completed").length;
}

function renderProjects() {
    const list = document.getElementById("project-list");
    list.innerHTML = "";

    let filtered = projects.slice();

    if (currentProjectFilter !== "all") {
        filtered = filtered.filter(project =>
            project.status === currentProjectFilter
        );
    }

    if (filtered.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">▤</div>
                <strong>No projects found</strong>
                <p>Create your first project to get started.</p>
            </div>`;
        return;
    }

    filtered.reverse().forEach(project => {
        const item = document.createElement("div");
        item.className = "project-item";

        const top = document.createElement("div");
        top.className = "project-item-top";

        const details = document.createElement("div");

        const name = document.createElement("h4");
        name.textContent = project.name;

        const description = document.createElement("p");
        description.textContent = project.description || "No description";

        details.append(name, description);

        const status = document.createElement("span");
        status.className = "project-status-tag project-" + project.status;
        status.textContent = project.status.replace("-", " ").toUpperCase();

        top.append(details, status);

        const progressInfo = document.createElement("div");
        progressInfo.className = "project-progress-info";

        const progressLabel = document.createElement("span");
        progressLabel.textContent = "Project Progress";

        const progressValue = document.createElement("strong");
        progressValue.textContent = project.progress + "%";

        progressInfo.append(progressLabel, progressValue);

        const track = document.createElement("div");
        track.className = "project-progress-track";

        const bar = document.createElement("div");
        bar.className = "project-progress-bar";
        bar.style.width = project.progress + "%";

        track.appendChild(bar);

        item.append(top, progressInfo, track);

        if (project.deadline) {
            const deadline = document.createElement("p");
            deadline.textContent = "Deadline: " + project.deadline;
            item.appendChild(deadline);
        }

        const actions = document.createElement("div");
        actions.className = "project-actions";

        const edit = document.createElement("button");
        edit.className = "project-edit";
        edit.textContent = "Edit";
        edit.addEventListener("click", () => editProject(project.id));

        const remove = document.createElement("button");
        remove.className = "project-delete";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => deleteProject(project.id));

        actions.append(edit, remove);
        item.appendChild(actions);

        list.appendChild(item);
    });
}

function resetProjectForm() {
    projectForm.reset();
    editingProjectId = null;

    document.getElementById("project-form-heading").textContent = "Create New Project";
    document.getElementById("project-submit").textContent = "+ Create Project";
    document.getElementById("project-cancel").classList.add("hidden");
    document.getElementById("project-progress").value = 0;
}

projectForm.addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("project-name").value.trim();
    const description = document.getElementById("project-description").value.trim();
    const deadline = document.getElementById("project-deadline").value;
    const status = document.getElementById("project-status").value;
    const progress = Number(document.getElementById("project-progress").value);

    if (!name) return alert("Project name is required.");

    if (!Number.isInteger(progress) || progress < 0 || progress > 100) {
        return alert("Progress must be between 0 and 100.");
    }

    if (editingProjectId !== null) {
        const project = projects.find(item => item.id === editingProjectId);
        if (!project) return;

        Object.assign(project, { name, description, deadline, status, progress });
    } else {
        projects.push({
            id: Date.now() + Math.random(),
            name,
            description,
            deadline,
            status,
            progress,
            createdAt: new Date().toISOString()
        });
    }

    saveStorage("syafiqProjects", projects);
    resetProjectForm();
    renderProjects();
    updateProjectStats();
});

function editProject(id) {
    const project = projects.find(item => item.id === id);
    if (!project) return;

    editingProjectId = id;

    document.getElementById("project-name").value = project.name;
    document.getElementById("project-description").value = project.description || "";
    document.getElementById("project-deadline").value = project.deadline || "";
    document.getElementById("project-status").value = project.status;
    document.getElementById("project-progress").value = project.progress;

    document.getElementById("project-form-heading").textContent = "Edit Project";
    document.getElementById("project-submit").textContent = "Save Changes";
    document.getElementById("project-cancel").classList.remove("hidden");

    projectForm.scrollIntoView({ behavior: "smooth" });
}

function deleteProject(id) {
    if (!confirm("Delete this project?")) return;

    projects = projects.filter(project => project.id !== id);

    if (editingProjectId === id) resetProjectForm();

    saveStorage("syafiqProjects", projects);
    renderProjects();
    updateProjectStats();
}

document.getElementById("project-cancel").addEventListener("click", resetProjectForm);

document.querySelectorAll(".project-filter").forEach(button => {
    button.addEventListener("click", () => {
        currentProjectFilter = button.dataset.filter;

        document.querySelectorAll(".project-filter").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        renderProjects();
    });
});

renderProjects();
updateProjectStats();

console.log("Project Manager: READY");

// =================================
// JOURNAL SYSTEM
// =================================

let journalEntries = loadStorage("syafiqJournal");

if (!Array.isArray(journalEntries)) {
    journalEntries = [];
}

journalEntries = journalEntries.filter(entry =>
    entry &&
    typeof entry.title === "string" &&
    typeof entry.content === "string"
);

let editingJournalId = null;

const journalForm = document.getElementById("journal-form");
const journalList = document.getElementById("journal-list");
const journalSearch = document.getElementById("journal-search");

function updateJournalCount() {
    const count = journalEntries.length;

    document.getElementById("journal-count").textContent =
        count + (count === 1 ? " note saved" : " notes saved");
}

function renderJournal() {
    journalList.innerHTML = "";

    const keyword = journalSearch.value.trim().toLowerCase();

    const filtered = journalEntries.filter(entry =>
        entry.title.toLowerCase().includes(keyword) ||
        entry.content.toLowerCase().includes(keyword)
    );

    if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const message = document.createElement("strong");
        message.textContent = keyword ? "No notes found" : "No notes yet";

        const description = document.createElement("p");
        description.textContent = keyword
            ? "Try another search keyword."
            : "Create your first journal entry.";

        empty.append(message, description);
        journalList.appendChild(empty);
        updateJournalCount();
        return;
    }

    filtered.slice().reverse().forEach(entry => {
        const item = document.createElement("article");
        item.className = "journal-item";

        const title = document.createElement("h4");
        title.textContent = entry.title;

        const date = document.createElement("span");
        date.className = "journal-date";

        const parsedDate = new Date(entry.createdAt);
        date.textContent = Number.isNaN(parsedDate.getTime())
            ? "Date unavailable"
            : parsedDate.toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short"
            });

        const content = document.createElement("p");
        content.textContent = entry.content;

        const actions = document.createElement("div");
        actions.className = "journal-actions";

        const edit = document.createElement("button");
        edit.className = "journal-edit";
        edit.textContent = "Edit";
        edit.addEventListener("click", () => editJournal(entry.id));

        const remove = document.createElement("button");
        remove.className = "journal-delete";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => deleteJournal(entry.id));

        actions.append(edit, remove);
        item.append(title, date, content, actions);
        journalList.appendChild(item);
    });

    updateJournalCount();
}

function resetJournalForm() {
    journalForm.reset();
    editingJournalId = null;

    document.getElementById("journal-form-heading").textContent =
        "Create New Note";

    document.getElementById("journal-submit").textContent =
        "+ Save Note";

    document.getElementById("journal-cancel").classList.add("hidden");
}

journalForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = document.getElementById("journal-title").value.trim();
    const content = document.getElementById("journal-content").value.trim();

    if (!title || !content) {
        return alert("Please fill in the title and note.");
    }

    if (editingJournalId !== null) {
        const entry = journalEntries.find(item =>
            item.id === editingJournalId
        );

        if (!entry) return;

        entry.title = title;
        entry.content = content;
    } else {
        journalEntries.push({
            id: Date.now() + Math.random(),
            title,
            content,
            createdAt: new Date().toISOString()
        });
    }

    saveStorage("syafiqJournal", journalEntries);

    resetJournalForm();
    renderJournal();
});

function editJournal(id) {
    const entry = journalEntries.find(item => item.id === id);
    if (!entry) return;

    editingJournalId = id;

    document.getElementById("journal-title").value = entry.title;
    document.getElementById("journal-content").value = entry.content;

    document.getElementById("journal-form-heading").textContent =
        "Edit Journal Entry";

    document.getElementById("journal-submit").textContent =
        "Save Changes";

    document.getElementById("journal-cancel").classList.remove("hidden");

    journalForm.scrollIntoView({ behavior: "smooth" });
}

function deleteJournal(id) {
    if (!confirm("Are you sure you want to delete this note?")) return;

    journalEntries = journalEntries.filter(entry => entry.id !== id);

    if (editingJournalId === id) {
        resetJournalForm();
    }

    saveStorage("syafiqJournal", journalEntries);
    renderJournal();
}

document.getElementById("journal-cancel").addEventListener(
    "click",
    resetJournalForm
);

journalSearch.addEventListener("input", renderJournal);

renderJournal();
updateJournalCount();

console.log("Journal System: READY");


// =================================
// SETTINGS, BACKUP, SEARCH & PWA
// =================================

const APP_DATA_KEYS = [
    "syafiqTransactions",
    "syafiqTasks",
    "syafiqProjects",
    "syafiqJournal",
    "syafiqSettings",
    "syafiqReminders"
];

function readObjectStorage(key, fallback = {}) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || "null");
        return value && typeof value === "object" && !Array.isArray(value)
            ? value : fallback;
    } catch {
        return fallback;
    }
}

let appSettings = readObjectStorage("syafiqSettings", {
    name: "Syafiq",
    role: "Administrator",
    greeting: "auto",
    theme: "light"
});

let reminders = loadStorage("syafiqReminders").filter(item =>
    item && typeof item.title === "string" &&
    typeof item.datetime === "string"
);

function saveSettings() {
    localStorage.setItem("syafiqSettings", JSON.stringify(appSettings));
}

function applySettings() {
    const name = appSettings.name || "Syafiq";
    const role = appSettings.role || "User";
    const greetingMode = appSettings.greeting || "auto";
    const hour = new Date().getHours();

    let greetingText;
    if (greetingMode === "morning") greetingText = "Good morning";
    else if (greetingMode === "afternoon") greetingText = "Good afternoon";
    else if (greetingMode === "evening") greetingText = "Good evening";
    else if (hour >= 4 && hour < 11) greetingText = "Good morning";
    else if (hour >= 11 && hour < 15) greetingText = "Good afternoon";
    else if (hour >= 15 && hour < 18) greetingText = "Good evening";
    else greetingText = "Good night";

    document.getElementById("greeting").textContent =
        greetingText + ", " + name + ".";
    document.getElementById("profile-name").textContent = name;
    document.getElementById("profile-role").textContent = role;
    document.getElementById("profile-avatar").textContent =
        name.trim().charAt(0).toUpperCase() || "S";

    document.body.classList.toggle("dark-mode", appSettings.theme === "dark");
    document.getElementById("theme-color-meta").setAttribute(
        "content", appSettings.theme === "dark" ? "#101421" : "#171b2e"
    );

    document.getElementById("settings-name").value = name;
    document.getElementById("settings-role").value = appSettings.role || "";
    document.getElementById("settings-greeting").value = greetingMode;
    document.getElementById("settings-theme").value = appSettings.theme || "light";
}

document.getElementById("settings-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.getElementById("settings-name").value.trim();
    if (!name) return alert("Display name cannot be empty.");

    appSettings = {
        name,
        role: document.getElementById("settings-role").value.trim() || "User",
        greeting: document.getElementById("settings-greeting").value,
        theme: document.getElementById("settings-theme").value
    };
    saveSettings();
    applySettings();
    alert("Settings saved.");
});

applySettings();

// Update greeting as the day changes while the page remains open.
setInterval(applySettings, 60000);


// BACKUP & RESTORE
function downloadBackup() {
    const backup = {
        app: "SYAFIQ OS",
        version: 1,
        exportedAt: new Date().toISOString(),
        data: {}
    };

    APP_DATA_KEYS.forEach(key => {
        const raw = localStorage.getItem(key);
        if (raw === null) {
            backup.data[key] = key === "syafiqSettings" ? appSettings : [];
        } else {
            try {
                backup.data[key] = JSON.parse(raw);
            } catch {
                backup.data[key] = key === "syafiqSettings" ? appSettings : [];
            }
        }
    });

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "syafiq-os-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    document.getElementById("backup-info").textContent =
        "Backup exported successfully. Keep the JSON file somewhere safe.";
}

document.getElementById("export-backup").addEventListener("click", downloadBackup);

document.getElementById("import-backup").addEventListener("change", async event => {
    const file = event.target.files[0];
    if (!file) return;

    try {
        const parsed = JSON.parse(await file.text());
        if (parsed.app !== "SYAFIQ OS" || !parsed.data || typeof parsed.data !== "object") {
            throw new Error("This file is not a valid SYAFIQ OS backup.");
        }

        const requiredArrayKeys = [
            "syafiqTransactions", "syafiqTasks", "syafiqProjects",
            "syafiqJournal", "syafiqReminders"
        ];
        for (const key of requiredArrayKeys) {
            if (!Array.isArray(parsed.data[key])) {
                throw new Error("Backup data is incomplete: " + key);
            }
        }
        if (!parsed.data.syafiqSettings ||
            typeof parsed.data.syafiqSettings !== "object" ||
            Array.isArray(parsed.data.syafiqSettings)) {
            throw new Error("Backup settings are invalid.");
        }

        const confirmed = confirm(
            "Restore this backup? Existing workspace data in this browser will be replaced."
        );
        if (!confirmed) return;

        APP_DATA_KEYS.forEach(key => {
            localStorage.setItem(key, JSON.stringify(parsed.data[key]));
        });

        alert("Backup restored. SYAFIQ OS will reload now.");
        location.reload();
    } catch (error) {
        alert("Restore failed: " + error.message);
    } finally {
        event.target.value = "";
    }
});


// GLOBAL SEARCH
const globalSearchInput = document.getElementById("global-search");
const globalSearchResults = document.getElementById("global-search-results");

function navigateToPage(page) {
    const target = document.querySelector('.nav-item[data-page="' + page + '"]');
    if (target) target.click();
}

function runGlobalSearch() {
    const query = globalSearchInput.value.trim().toLowerCase();
    globalSearchResults.innerHTML = "";

    if (query.length < 2) {
        globalSearchResults.classList.add("hidden");
        return;
    }

    const matches = [];
    const addMatches = (items, page, titleGetter, detailGetter) => {
        items.forEach(item => {
            const title = String(titleGetter(item) || "");
            const detail = String(detailGetter(item) || "");
            if ((title + " " + detail).toLowerCase().includes(query)) {
                matches.push({ page, title, detail });
            }
        });
    };

    addMatches(transactions, "finance",
        item => item.name, item => (item.category || "Other") + " • " + formatRupiah(item.amount));
    addMatches(tasks, "tasks",
        item => item.title, item => item.description || "Task");
    addMatches(projects, "projects",
        item => item.name, item => item.description || item.status || "Project");
    addMatches(journalEntries, "journal",
        item => item.title, item => item.content);

    if (!matches.length) {
        const empty = document.createElement("div");
        empty.className = "search-empty";
        empty.textContent = "No results found.";
        globalSearchResults.appendChild(empty);
    } else {
        matches.slice(0, 15).forEach(match => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "search-result";

            const title = document.createElement("strong");
            title.textContent = match.title;

            const detail = document.createElement("small");
            detail.textContent = match.page.toUpperCase() + " • " + match.detail.slice(0, 90);

            button.append(title, detail);
            button.addEventListener("click", () => {
                navigateToPage(match.page);
                globalSearchResults.classList.add("hidden");
                globalSearchInput.value = "";
            });
            globalSearchResults.appendChild(button);
        });
    }
    globalSearchResults.classList.remove("hidden");
}

globalSearchInput.addEventListener("input", runGlobalSearch);
globalSearchInput.addEventListener("keydown", event => {
    if (event.key === "Escape") globalSearchResults.classList.add("hidden");
});
document.addEventListener("click", event => {
    if (!event.target.closest(".global-search-wrap")) {
        globalSearchResults.classList.add("hidden");
    }
});


// REMINDERS & DEADLINES
function renderReminders() {
    const list = document.getElementById("reminder-list");
    list.innerHTML = "";
    document.getElementById("reminder-count").textContent =
        reminders.length + (reminders.length === 1 ? " reminder" : " reminders");

    if (!reminders.length) {
        const empty = document.createElement("div");
        empty.className = "deadline-empty";
        empty.textContent = "No personal reminders yet.";
        list.appendChild(empty);
    }

    reminders.slice().sort((a, b) => a.datetime.localeCompare(b.datetime)).forEach(reminder => {
        const item = document.createElement("div");
        item.className = "reminder-item" + (reminder.done ? " is-done" : "");

        const title = document.createElement("strong");
        title.textContent = reminder.title;
        const date = document.createElement("small");
        const parsed = new Date(reminder.datetime);
        date.textContent = Number.isNaN(parsed.getTime())
            ? "Invalid date"
            : parsed.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

        const actions = document.createElement("div");
        actions.className = "reminder-actions";

        const done = document.createElement("button");
        done.textContent = reminder.done ? "Undo" : "Complete";
        done.addEventListener("click", () => {
            reminder.done = !reminder.done;
            saveStorage("syafiqReminders", reminders);
            renderReminders();
        });

        const remove = document.createElement("button");
        remove.className = "reminder-delete";
        remove.textContent = "Delete";
        remove.addEventListener("click", () => {
            if (!confirm("Delete this reminder?")) return;
            reminders = reminders.filter(item => item.id !== reminder.id);
            saveStorage("syafiqReminders", reminders);
            renderReminders();
        });

        actions.append(done, remove);
        item.append(title, date, actions);
        list.appendChild(item);
    });

    renderUpcomingDeadlines();
}

function renderUpcomingDeadlines() {
    const list = document.getElementById("deadline-list");
    list.innerHTML = "";
    const today = getLocalDateKey();
    const upcoming = [
        ...tasks.filter(item => !item.completed && item.deadline)
            .map(item => ({ title: item.title, date: item.deadline, type: "Task" })),
        ...projects.filter(item => item.deadline && item.status !== "completed")
            .map(item => ({ title: item.name, date: item.deadline, type: "Project" }))
    ].filter(item => item.date >= today)
     .sort((a, b) => a.date.localeCompare(b.date))
     .slice(0, 12);

    if (!upcoming.length) {
        const empty = document.createElement("div");
        empty.className = "deadline-empty";
        empty.textContent = "No upcoming task or project deadlines.";
        list.appendChild(empty);
        return;
    }

    upcoming.forEach(deadline => {
        const row = document.createElement("div");
        row.className = "deadline-row";
        const title = document.createElement("strong");
        title.textContent = deadline.title;
        const meta = document.createElement("small");
        meta.textContent = deadline.type + " • " + deadline.date;
        row.append(title, meta);
        list.appendChild(row);
    });
}

document.getElementById("reminder-form").addEventListener("submit", event => {
    event.preventDefault();
    const title = document.getElementById("reminder-title").value.trim();
    const datetime = document.getElementById("reminder-date").value;
    if (!title || !datetime) return alert("Please complete the reminder details.");
    if (new Date(datetime).getTime() <= Date.now()) {
        return alert("Choose a future date and time.");
    }

    reminders.push({
        id: Date.now() + Math.random(),
        title,
        datetime: new Date(datetime).toISOString(),
        done: false,
        notified: false
    });
    saveStorage("syafiqReminders", reminders);
    event.target.reset();
    renderReminders();
});

document.getElementById("enable-notifications").addEventListener("click", async () => {
    if (!("Notification" in window)) {
        document.getElementById("notification-status").textContent =
            "This browser does not support notifications.";
        return;
    }
    const permission = await Notification.requestPermission();
    document.getElementById("notification-status").textContent =
        permission === "granted" ? "Browser notifications enabled."
        : "Notifications were not allowed. You can change this in browser settings.";
});

function checkReminders() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const now = Date.now();
    let changed = false;

    reminders.forEach(reminder => {
        if (!reminder.done && !reminder.notified &&
            new Date(reminder.datetime).getTime() <= now) {
            new Notification("SYAFIQ OS Reminder", {
                body: reminder.title,
                icon: "./icon.svg"
            });
            reminder.notified = true;
            changed = true;
        }
    });

    if (changed) saveStorage("syafiqReminders", reminders);
}
if ("Notification" in window) {
    document.getElementById("notification-status").textContent =
        Notification.permission === "granted"
            ? "Browser notifications enabled."
            : "Enable browser notifications to receive alerts while SYAFIQ OS is open.";
}
renderReminders();
checkReminders();
setInterval(checkReminders, 30000);

navigationItems.forEach(item => {
    item.addEventListener("click", () => {
        if (item.dataset.page === "reminders") renderReminders();
    });
});


// PWA INSTALL & SERVICE WORKER
let deferredInstallPrompt = null;
const installButton = document.getElementById("pwa-install-button");

window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installButton.classList.remove("hidden");
});

installButton.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.classList.add("hidden");
});

window.addEventListener("appinstalled", () => {
    installButton.classList.add("hidden");
});

if ("serviceWorker" in navigator &&
    (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .then(() => console.log("PWA Service Worker: READY"))
            .catch(error => console.error("Service Worker registration failed:", error));
    });
}

console.log("Settings: READY");
console.log("Backup & Restore: READY");
console.log("Global Search: READY");
console.log("Reminders: READY");
console.log("PWA: READY");
