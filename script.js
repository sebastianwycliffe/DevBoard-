
// ===================================
// DEVBOARD - PROJECT MANAGEMENT
// ===================================

// LOAD DATA

let projects = JSON.parse(localStorage.getItem("devboard_projects")) || [];

let tasks = JSON.parse(localStorage.getItem("devboard_tasks")) || [];

function saveData() {
    localStorage.setItem("devboard_projects", JSON.stringify(projects));
    localStorage.setItem("devboard_tasks", JSON.stringify(tasks));
}

// PROJECT FUNCTIONS

function openProjectModal() {
    document.getElementById("projectModal").classList.add("show");
}

function openTaskModal() {
    if (projects.length === 0) {
        alert("Please create a project first.");
        return;
    }

    updateProjectOptions();
    document.getElementById("taskModal").classList.add("show");
}

function closeModals() {
    document.querySelectorAll(".modal-overlay").forEach(modal => {
        modal.classList.remove("show");
    });
}

// CREATE PROJECT

document.getElementById("projectForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("projectName").value.trim();
    const description = document.getElementById("projectDescription").value.trim();

    if (!name) return;

    const project = {
        id: Date.now(),
        name: name,
        description: description || "No description provided."
    };

    projects.push(project);

    saveData();
    renderAll();

    this.reset();
    closeModals();
});

// DELETE PROJECT

function deleteProject(id) {
    const confirmed = confirm("Delete this project and all its tasks?");

    if (!confirmed) return;

    projects = projects.filter(project => project.id !== id);
    tasks = tasks.filter(task => task.projectId !== id);

    saveData();
    renderAll();
}

// CREATE TASK

document.getElementById("taskForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("taskName").value.trim();
    const projectId = Number(document.getElementById("taskProject").value);
    const priority = document.getElementById("taskPriority").value;
    const status = document.getElementById("taskStatus").value;

    if (!name || !projects.some(project => project.id === projectId)) return;

    tasks.push({
        id: Date.now(),
        name: name,
        projectId: projectId,
        priority: priority,
        status: status
    });

    saveData();
    renderAll();

    this.reset();
    closeModals();
});

// DELETE TASK

function deleteTask(id) {
    if (!confirm("Delete this task?")) return;

    tasks = tasks.filter(task => task.id !== id);

    saveData();
    renderAll();
}

// UPDATE TASK STATUS

function updateTaskStatus(id, newStatus) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    task.status = newStatus;

    saveData();
    renderAll();
}

// PROJECT OPTIONS

function updateProjectOptions() {
    const select = document.getElementById("taskProject");

    select.innerHTML = projects.map(project => `
        <option value="${project.id}">
            ${escapeHTML(project.name)}
        </option>
    `).join("");
}

// DASHBOARD STATISTICS

function renderStats() {
    document.getElementById("totalProjects").textContent = projects.length;

    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("activeTasks").textContent =
        tasks.filter(task => task.status === "In Progress").length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.status === "Completed").length;
}

// PROJECT DISPLAY

function renderProjects() {
    const grid = document.getElementById("projectGrid");

    if (projects.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                No projects yet. Create your first project!
            </div>
        `;
        return;
    }

    grid.innerHTML = projects.map(project => {

        const projectTasks = tasks.filter(task => task.projectId === project.id);

        const completed = projectTasks.filter(
            task => task.status === "Completed"
        ).length;

        const progress = projectTasks.length
            ? Math.round((completed / projectTasks.length) * 100)
            : 0;

        return `
            <div class="project-card">

                <div class="project-card-top">
                    <div class="project-icon">▤</div>

                    <button class="delete-btn"
                        onclick="deleteProject(${project.id})"
                        title="Delete project">×</button>
                </div>

                <h4>${escapeHTML(project.name)}</h4>

                <p>${escapeHTML(project.description)}</p>

                <div class="progress-info">
                    <span>${projectTasks.length} Tasks</span>
                    <span>${progress}%</span>
                </div>

                <div class="progress-bar">
                    <div class="progress-fill"
                        style="width:${progress}%"></div>
                </div>

            </div>
        `;
    }).join("");
}

// TASK DISPLAY

function renderTasks() {
    const table = document.getElementById("taskTable");

    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    const filter = document.getElementById("filterStatus").value;

    const filteredTasks = tasks.filter(task => {
        const project = projects.find(p => p.id === task.projectId);

        const matchesSearch =
            task.name.toLowerCase().includes(search) ||
            (project && project.name.toLowerCase().includes(search));

        const matchesStatus =
            filter === "All" || task.status === filter;

        return matchesSearch && matchesStatus;
    });

    if (filteredTasks.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    No tasks found.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = filteredTasks.map(task => {

        const project = projects.find(p => p.id === task.projectId);

        const statusClass = "status-" + task.status.replaceAll(" ", "-");

        return `
            <tr>
                <td>
                    <span class="task-name">
                        ${escapeHTML(task.name)}
                    </span>
                </td>

                <td>
                    <span class="task-project">
                        ${escapeHTML(project ? project.name : "Unknown")}
                    </span>
                </td>

                <td>
                    <span class="priority ${task.priority}">
                        ${task.priority}
                    </span>
                </td>

                <td>
                    <select class="status-select ${statusClass}"
                        onchange="updateTaskStatus(${task.id}, this.value)">

                        <option ${task.status === "To Do" ? "selected" : ""}>
                            To Do
                        </option>

                        <option ${task.status === "In Progress" ? "selected" : ""}>
                            In Progress
                        </option>

                        <option ${task.status === "Completed" ? "selected" : ""}>
                            Completed
                        </option>

                    </select>
                </td>

                <td>
                    <button class="delete-task"
                        onclick="deleteTask(${task.id})"
                        title="Delete task">×</button>
                </td>
            </tr>
        `;
    }).join("");
}

// BASIC HTML ESCAPING

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// RENDER EVERYTHING

function renderAll() {
    renderStats();
    renderProjects();
    renderTasks();
    updateProjectOptions();
}

// INITIALIZE APPLICATION

renderAll();

// CLOSE MODALS WHEN CLICKING OUTSIDE

document.querySelectorAll(".modal-overlay").forEach(modal => {
    modal.addEventListener("click", function(e) {
        if (e.target === modal) {
            closeModals();
        }
    });
});
