const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const filterButtons = document.querySelectorAll(".filter-btn");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";

// Save tasks to LocalStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {
        if (currentFilter === "active") return !task.completed;
        if (currentFilter === "completed") return task.completed;
        return true;
    });

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";
        if (task.completed) li.classList.add("completed");

        li.innerHTML = `
            <input type="checkbox" data-action="toggle"
                data-id="${task.id}" ${task.completed ? "checked" : ""}>
            <span>${escapeHTML(task.text)}</span>
            <button data-action="edit" data-id="${task.id}">Edit</button>
            <button class="delete-btn" data-action="delete"
                data-id="${task.id}">Delete</button>
        `;

        taskList.appendChild(li);
    });

    taskCount.textContent = `${tasks.length} tasks (${tasks.filter(t => !t.completed).length} active)`;
}

// Add a task
function addTask() {
    const text = taskInput.value.trim();

    if (text === "") {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        id: Date.now().toString(),
        text: text,
        completed: false
    });

    taskInput.value = "";
    saveTasks();
    displayTasks();
}

// Safely display user-entered text
function escapeHTML(text) {
    return text.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Handle task actions using event delegation
taskList.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "delete") {
        tasks = tasks.filter(task => task.id !== id);
    }

    if (action === "edit") {
        const task = tasks.find(task => task.id === id);
        const updatedText = prompt("Edit your task:", task.text);

        if (updatedText === null) return;

        if (updatedText.trim() === "") {
            alert("Task cannot be empty!");
            return;
        }

        task.text = updatedText.trim();
    }

    saveTasks();
    displayTasks();
});

// Handle checkbox changes
taskList.addEventListener("change", function(event) {
    if (event.target.dataset.action !== "toggle") return;

    const id = event.target.dataset.id;
    const task = tasks.find(task => task.id === id);

    task.completed = event.target.checked;

    saveTasks();
    displayTasks();
});

// Filter tasks
filterButtons.forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        displayTasks();
    });
});

// Add button click
addTaskBtn.addEventListener("click", addTask);

// Add task using Enter key
taskInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addTask();
    }
});

// Show saved tasks when page loads
displayTasks();