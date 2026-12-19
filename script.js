
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentDate = new Date();
let selectedCalendarDate = null;

// Save tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Check overdue tasks
function isOverdue(task) {
    if (!task.date || task.completed) return false;

    const today = new Date();
    const todayString =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    return task.date < todayString;
}

// Display tasks
function displayTasks() {
    renderTasks(tasks);
    updateSummary();
    renderCalendar();
}

// Render task list
function renderTasks(taskItems) {
    taskList.innerHTML = "";

    taskItems.forEach(function(task) {
        const index = tasks.indexOf(task);

        const li = document.createElement("li");
        li.className = "task-item";

        const span = document.createElement("span");

        span.textContent = task.date
            ? `${task.text} (Due: ${task.date})`
            : task.text;

        if (task.completed) {
            span.classList.add("completed");
        }

        if (isOverdue(task)) {
            span.classList.add("overdue");
        }

        // Edit button
        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.onclick = function() {
            const updatedTask = prompt("Edit your task:", task.text);

            if (updatedTask !== null && updatedTask.trim() !== "") {
                tasks[index].text = updatedTask.trim();
                saveTasks();
                displayTasks();
            }
        };

        // Complete button
        const completeBtn = document.createElement("button");
        completeBtn.textContent = task.completed ? "Undo" : "Complete";
        completeBtn.className = "complete-btn";

        completeBtn.onclick = function() {
            tasks[index].completed = !tasks[index].completed;
            saveTasks();
            displayTasks();
        };

        // Delete button
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.onclick = function() {
            tasks.splice(index, 1);
            saveTasks();
            displayTasks();
        };

        li.appendChild(span);
        li.appendChild(editBtn);
        li.appendChild(completeBtn);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);
    });
}

// Update task counters
function updateSummary() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
}

// Add task
function addTask() {
    const taskText = taskInput.value.trim();
    const selectedDate = taskDate.value;

    if (taskText === "") {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        text: taskText,
        date: selectedDate,
        completed: false
    });

    saveTasks();
    displayTasks();

    taskInput.value = "";
    taskDate.value = "";
}

addBtn.addEventListener("click", addTask);

// Filter tasks
function filterTasks(status) {
    selectedCalendarDate = null;
    updateSelectedDateText();

    let filteredTasks = tasks;

    if (status === "pending") {
        filteredTasks = tasks.filter(task => !task.completed);
    } else if (status === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    renderTasks(filteredTasks);
}

// Filter tasks by date input
function filterByDate() {
    const selectedDate = document.getElementById("filterDate").value;

    if (!selectedDate) {
        alert("Please select a date!");
        return;
    }

    selectedCalendarDate = selectedDate;
    updateSelectedDateText();

    const filteredTasks = tasks.filter(
        task => task.date === selectedDate
    );

    renderTasks(filteredTasks);
}

// Calendar
function renderCalendar() {
    const calendarGrid = document.getElementById("calendarGrid");
    const monthYear = document.getElementById("monthYear");

    if (!calendarGrid || !monthYear) return;

    calendarGrid.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    monthYear.textContent = currentDate.toLocaleString("default", {
        month: "long",
        year: "numeric"
    });

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    weekdays.forEach(day => {
        const div = document.createElement("div");
        div.className = "calendar-weekday";
        div.textContent = day;
        calendarGrid.appendChild(div);
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Empty spaces
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-day empty";
        calendarGrid.appendChild(empty);
    }

    // Calendar dates
    for (let day = 1; day <= daysInMonth; day++) {
        const dateString =
            year + "-" +
            String(month + 1).padStart(2, "0") + "-" +
            String(day).padStart(2, "0");

        const div = document.createElement("div");
        div.className = "calendar-day";
        div.textContent = day;

        const today = new Date();

        if (
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
        ) {
            div.classList.add("today");
        }

        if (dateString === selectedCalendarDate) {
            div.style.border = "2px solid #764ba2";
        }

        const dayTasks = tasks.filter(task => task.date === dateString);

        if (dayTasks.length > 0) {
            div.classList.add("has-task");

            const count = document.createElement("span");
            count.className = "calendar-task-count";
            count.textContent = dayTasks.length + " task(s)";

            div.appendChild(count);
        }

        // Click calendar date
        div.style.cursor = "pointer";

        div.addEventListener("click", function() {
            showTasksForDate(dateString);
        });

        calendarGrid.appendChild(div);
    }
}

// Show tasks for clicked calendar date
function showTasksForDate(dateString) {
    selectedCalendarDate = dateString;

    const filteredTasks = tasks.filter(
        task => task.date === dateString
    );

    renderTasks(filteredTasks);
    updateSelectedDateText();
    renderCalendar();
}

// Update selected date heading
function updateSelectedDateText() {
    const heading = document.getElementById("selectedDateText");

    if (!heading) return;

    if (selectedCalendarDate) {
        heading.textContent = "Tasks for: " + selectedCalendarDate;
    } else {
        heading.textContent = "All Tasks";
    }
}

// Change calendar month
function changeMonth(amount) {
    currentDate.setMonth(currentDate.getMonth() + amount);
    renderCalendar();
}

// Show all tasks
function showAllTasks() {
    selectedCalendarDate = null;
    displayTasks();
    updateSelectedDateText();
}


// Initial display
displayTasks();
updateSelectedDateText();
