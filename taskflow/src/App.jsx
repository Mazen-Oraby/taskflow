import { useState } from "react";
import "./App.css";

const STORAGE_KEY = "taskflow.tasks";

const initialTasks = [
  {
    id: "1",
    title: "Learn React Hooks",
    description:
      "Review useEffect cleanup patterns and build two custom hooks for local state.",
    date: "Dec 4, 2025",
    completed: false,
  },
  {
    id: "2",
    title: "Complete GitHub Actions tutorial",
    description: "Set up automated lint and build checks on pull requests.",
    date: "Dec 3, 2025",
    completed: true,
  },
  {
    id: "3",
    title: "Build TaskFlow dashboard",
    description:
      "Assemble a reusable task card, filter bar, and modal components.",
    date: "Dec 3, 2025",
    completed: false,
  },
  {
    id: "4",
    title: "Practice JavaScript",
    description:
      "Solve three array transformation exercises using map, filter, and reduce.",
    date: "Dec 2, 2025",
    completed: true,
  },
];

const navigation = [
  { label: "All Tasks", icon: "▦", filter: "all" },
  { label: "Active Tasks", icon: "◷", filter: "active" },
  { label: "Completed Tasks", icon: "✓", filter: "completed" },
];

const filters = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
];

function isTask(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    (typeof value.id === "string" || typeof value.id === "number") &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    typeof value.date === "string" &&
    typeof value.completed === "boolean"
  );
}

function loadTaskData() {
  try {
    const savedTasks = window.localStorage.getItem(STORAGE_KEY);
    if (savedTasks === null) {
      return { tasks: initialTasks, error: "" };
    }

    const parsedTasks = JSON.parse(savedTasks);
    if (!Array.isArray(parsedTasks) || !parsedTasks.every(isTask)) {
      return {
        tasks: initialTasks,
        error: "Saved tasks are invalid. Showing the example tasks instead.",
      };
    }

    return { tasks: parsedTasks, error: "" };
  } catch (error) {
    return {
      tasks: initialTasks,
      error:
        error instanceof SyntaxError
          ? "Saved tasks could not be read. Showing the example tasks instead."
          : "Browser storage is unavailable. Changes may not persist after reload.",
    };
  }
}

function saveTaskData(tasks, setTaskData) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    setTaskData({ tasks, error: "" });
  } catch {
    setTaskData({
      tasks,
      error: "Changes could not be saved to browser storage.",
    });
  }
}

function TaskDialog({ task, onClose, onSave }) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [titleError, setTitleError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setTitleError("Enter a title for this task.");
      return;
    }

    setTitleError("");
    onSave({ title: cleanTitle, description: description.trim() });
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="task-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-dialog-title"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            onClose();
          }
        }}
      >
        <form onSubmit={handleSubmit}>
          <div className="dialog-heading">
            <h2 id="task-dialog-title">
              {task ? "Edit task" : "Add a task"}
            </h2>
            <button
              className="icon-button dialog-close"
              type="button"
              aria-label="Close dialog"
              onClick={onClose}
            >
              ×
            </button>
          </div>
          <div className="dialog-field">
            <label htmlFor="task-title">Title</label>
            <input
              id="task-title"
              autoFocus
              maxLength={100}
              required
              value={title}
              aria-invalid={Boolean(titleError)}
              aria-describedby={titleError ? "task-title-error" : undefined}
              onChange={(event) => {
                setTitle(event.target.value);
                setTitleError("");
              }}
              placeholder="What needs to get done?"
            />
            {titleError && (
            <span className="field-error" id="task-title-error" role="alert">
              {titleError}
            </span>
            )}
          </div>
          <label className="dialog-field">
            <span>Description</span>
            <textarea
            maxLength={500}
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add a few details..."
            />
          </label>
          <div className="dialog-actions">
            <button
              className="secondary-button"
              type="button"
              onClick={onClose}
            >
              Cancel
            </button>
            <button className="primary-button" type="submit">
              {task ? "Save changes" : "Add task"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function App() {
  const [taskData, setTaskData] = useState(loadTaskData);
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const { tasks, error: storageError } = taskData;

  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = tasks.length - completedTasks;
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const visibleTasks = tasks.filter((task) => {
    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "active" && !task.completed) ||
      (activeFilter === "completed" && task.completed);
    const matchesSearch =
      normalizedSearch.length === 0 ||
      `${task.title} ${task.description}`
        .toLocaleLowerCase()
        .includes(normalizedSearch);
    return matchesFilter && matchesSearch;
  });

  function handleSaveTask(values) {
    const nextTasks = editingTask
      ? tasks.map((task) =>
          task.id === editingTask.id ? { ...task, ...values } : task,
        )
      : [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            ...values,
            date: new Intl.DateTimeFormat("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }).format(new Date()),
            completed: false,
          },
          ...tasks,
        ];

    saveTaskData(nextTasks, setTaskData);
    setEditingTask(null);
    setIsAddingTask(false);
  }

  function handleToggleTask(taskId) {
    saveTaskData(
      tasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task,
      ),
      setTaskData,
    );
  }

  function handleDeleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) {
      return;
    }

    saveTaskData(
      tasks.filter((item) => item.id !== task.id),
      setTaskData,
    );
  }

  function selectFilter(filter) {
    setActiveFilter(filter);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          aria-label="TaskFlow home"
          onClick={(event) => {
            event.preventDefault();
            selectFilter("all");
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            ✓
          </span>
          <span>TaskFlow</span>
        </a>

        <nav className="navigation" aria-label="Task views">
          {navigation.map((item) => (
            <button
              className={`navigation-item${activeFilter === item.filter ? " is-active" : ""}`}
              key={item.filter}
              type="button"
              aria-current={activeFilter === item.filter ? "page" : undefined}
              onClick={() => selectFilter(item.filter)}
            >
              <span className="navigation-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header className="page-header">
          <div>
            <h1>Good morning!</h1>
            <p>Here&apos;s what&apos;s happening with your tasks today.</p>
          </div>
          <time className="today-date">{today}</time>
        </header>

        <section className="stats-grid" aria-label="Task summary">
          <article className="stat-card">
            <div>
              <p className="stat-label">Total Tasks</p>
              <p className="stat-value">{tasks.length}</p>
            </div>
            <span className="stat-icon stat-icon-purple" aria-hidden="true">
              ▣
            </span>
          </article>
          <article className="stat-card">
            <div>
              <p className="stat-label">Completed Tasks</p>
              <p className="stat-value">{completedTasks}</p>
            </div>
            <span className="stat-icon stat-icon-green" aria-hidden="true">
              ✓
            </span>
          </article>
          <article className="stat-card">
            <div>
              <p className="stat-label">Pending Tasks</p>
              <p className="stat-value">{pendingTasks}</p>
            </div>
            <span className="stat-icon stat-icon-blue" aria-hidden="true">
              ◷
            </span>
          </article>
        </section>

        <section className="tasks-section" aria-labelledby="tasks-heading">
          <div className="tasks-heading-row">
            <h2 id="tasks-heading">My Tasks</h2>
            <button
              className="add-task-button"
              type="button"
              onClick={() => setIsAddingTask(true)}
            >
              <span aria-hidden="true">+</span>
              Add Task
            </button>
          </div>

          <div className="task-tools">
            <label className="search-field">
              <span className="search-icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="search"
                placeholder="Search tasks..."
                aria-label="Search tasks"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <div className="filter-tabs" aria-label="Filter tasks">
              {filters.map((filter) => (
                <button
                  className={`filter-tab${activeFilter === filter.value ? " is-selected" : ""}`}
                  key={filter.value}
                  type="button"
                  aria-pressed={activeFilter === filter.value}
                  onClick={() => selectFilter(filter.value)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {storageError && (
            <p className="storage-message" role="status">
              {storageError}
            </p>
          )}

          <ul className="task-list">
            {visibleTasks.map((task) => (
              <li className="task-card" key={task.id}>
                <button
                  className={`task-checkbox${task.completed ? " is-checked" : ""}`}
                  type="button"
                  aria-label={
                    task.completed
                      ? `Mark ${task.title} as active`
                      : `Mark ${task.title} as completed`
                  }
                  aria-pressed={task.completed}
                  onClick={() => handleToggleTask(task.id)}
                >
                  {task.completed ? "✓" : ""}
                </button>
                <div className="task-copy">
                  <h3 className={task.completed ? "is-completed" : ""}>
                    {task.title}
                  </h3>
                  {task.description && <p>{task.description}</p>}
                  <time>{task.date}</time>
                </div>
                <div className="task-actions">
                  <button
                    className="icon-button"
                    type="button"
                    aria-label={`Edit task: ${task.title}`}
                    onClick={() => setEditingTask(task)}
                  >
                    ✎
                  </button>
                  <button
                    className="icon-button"
                    type="button"
                    aria-label={`Delete task: ${task.title}`}
                    onClick={() => handleDeleteTask(task)}
                  >
                    ▤
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {visibleTasks.length === 0 && (
            <p className="empty-state">
              {tasks.length === 0
                ? "No tasks yet. Add one to get started."
                : "No tasks match your search or filter."}
            </p>
          )}
        </section>
      </main>

      {(isAddingTask || editingTask) && (
        <TaskDialog
          task={editingTask}
          onClose={() => {
            setIsAddingTask(false);
            setEditingTask(null);
          }}
          onSave={handleSaveTask}
        />
      )}
    </div>
  );
}

export default App;
