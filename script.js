const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const taskCount = document.querySelector("#task-count");
const emptyState = document.querySelector("#empty-state");
const clearCompletedButton = document.querySelector("#clear-completed");
const filterButtons = document.querySelectorAll(".filter-button");
const themeToggle = document.querySelector("#theme-toggle");

let tasks = [];
let activeFilter = "all";
const THEME_STORAGE_KEY = "taskManagerTheme";

const formatCount = (count) => `${count} task${count === 1 ? "" : "s"}`;

const updateCounts = () => {
  const remaining = tasks.filter((task) => !task.completed).length;
  taskCount.textContent = formatCount(remaining);
  clearCompletedButton.disabled = !tasks.some((task) => task.completed);
};

const getFilteredTasks = () => {
  if (activeFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }

  if (activeFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }

  return tasks;
};

const createTaskItem = (task) => {
  const item = document.createElement("li");
  item.className = "task-item";
  item.dataset.taskId = task.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Mark ${task.title} as completed`);

  const label = document.createElement("div");
  label.className = "task-label";

  const title = document.createElement("span");
  title.className = "task-title";
  title.textContent = task.title;

  const meta = document.createElement("span");
  meta.className = "task-meta";
  meta.textContent = task.completed ? "Completed" : "Active";

  label.append(title, meta);

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "icon-button";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", `Delete ${task.title}`);

  if (task.completed) {
    item.classList.add("completed");
  }

  checkbox.addEventListener("change", () => toggleTask(task.id));
  deleteButton.addEventListener("click", () => removeTask(task.id));

  item.append(checkbox, label, deleteButton);
  return item;
};

const renderTasks = () => {
  taskList.innerHTML = "";
  const filteredTasks = getFilteredTasks();

  filteredTasks.forEach((task) => taskList.appendChild(createTaskItem(task)));
  emptyState.hidden = filteredTasks.length > 0;

  if (tasks.length === 0) {
    emptyState.textContent = "You are all caught up. Add your first task above.";
  } else if (filteredTasks.length === 0) {
    emptyState.textContent = "No tasks match this filter.";
  }

  updateCounts();
};

const setFilter = (filter) => {
  activeFilter = filter;
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  renderTasks();
};

const updateThemeToggle = (theme) => {
  const isDark = theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Disable dark mode" : "Enable dark mode"
  );
  themeToggle.textContent = isDark ? "Light mode" : "Dark mode";
};

const applyTheme = (theme) => {
  if (theme === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  updateThemeToggle(theme);
};

const getPreferredTheme = () => {
  const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (storedTheme) {
    return storedTheme;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const addTask = (title) => {
  const trimmed = title.trim();
  if (!trimmed) {
    taskInput.focus();
    return;
  }

  const newTask = {
    id: crypto.randomUUID(),
    title: trimmed,
    completed: false,
  };

  tasks = [newTask, ...tasks];
  renderTasks();
  taskInput.value = "";
  taskInput.focus();
};

const toggleTask = (id) => {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  renderTasks();
};

const removeTask = (id) => {
  tasks = tasks.filter((task) => task.id !== id);
  renderTasks();
};

const clearCompleted = () => {
  tasks = tasks.filter((task) => !task.completed);
  renderTasks();
};

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const trimmed = taskInput.value.trim();
    if (!trimmed) {
        taskInput.focus();
        return;
    }
    addTask(trimmed);
});

clearCompletedButton.addEventListener("click", clearCompleted);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.hasAttribute("data-theme")
    ? "light"
    : "dark";
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
  applyTheme(nextTheme);
});

applyTheme(getPreferredTheme());
renderTasks();
