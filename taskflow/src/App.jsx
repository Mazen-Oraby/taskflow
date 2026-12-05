import "./App.css";

const tasks = [
  {
    id: 1,
    title: "Learn React Hooks",
    description:
      "Review useEffect cleanup patterns and build two custom hooks for local state.",
    date: "Dec 4, 2025",
    completed: false,
  },
  {
    id: 2,
    title: "Complete GitHub Actions tutorial",
    description: "Set up automated lint and build checks on pull requests.",
    date: "Dec 3, 2025",
    completed: true,
  },
  {
    id: 3,
    title: "Build TaskFlow dashboard",
    description:
      "Assemble a reusable task card, filter bar, and modal components.",
    date: "Dec 3, 2025",
    completed: false,
  },
  {
    id: 4,
    title: "Practice JavaScript",
    description:
      "Solve three array transformation exercises using map, filter, and reduce.",
    date: "Dec 2, 2025",
    completed: true,
  },
];

const navigation = [
  { label: "All Tasks", icon: "▦", active: true },
  { label: "Active Tasks", icon: "◷" },
  { label: "Completed Tasks", icon: "✓" },
];

function App() {
  const completedTasks = tasks.filter((task) => task.completed).length;
  const pendingTasks = tasks.length - completedTasks;
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="TaskFlow home">
          <span className="brand-mark" aria-hidden="true">
            ✓
          </span>
          <span>TaskFlow</span>
        </a>

        <nav className="navigation" aria-label="Task views">
          {navigation.map((item) => (
            <div
              className={`navigation-item${item.active ? " is-active" : ""}`}
              key={item.label}
              aria-current={item.active ? "page" : undefined}
            >
              <span className="navigation-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
            </div>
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
            <button className="add-task-button" type="button" disabled>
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
                disabled
              />
            </label>
            <div className="filter-tabs" aria-label="Filter tasks">
              <span className="filter-tab is-selected">All</span>
              <span className="filter-tab">Active</span>
              <span className="filter-tab">Completed</span>
            </div>
          </div>

          <ul className="task-list">
            {tasks.map((task) => (
              <li className="task-card" key={task.id}>
                <span
                  className={`task-checkbox${task.completed ? " is-checked" : ""}`}
                  aria-hidden="true"
                >
                  {task.completed ? "✓" : ""}
                </span>
                <div className="task-copy">
                  <h3 className={task.completed ? "is-completed" : ""}>
                    {task.title}
                  </h3>
                  <p>{task.description}</p>
                  <time>{task.date}</time>
                </div>
                <div className="task-actions" aria-hidden="true">
                  <span>✎</span>
                  <span>▤</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}

export default App;
