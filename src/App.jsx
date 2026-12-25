import { useEffect, useState } from "react";
import TaskItem from "./TaskItem.jsx";
import Notes from "./Notes.jsx";
import Login from "./Login.jsx";

const THEMES = { light: "#2f5bea", dark: "#6b8cff", nature: "#1f7a3d", sunset: "#c2410c" };
const FILTERS = ["All", "Pending", "Completed"];

// Fill missing fields and migrate tasks saved by older TaskFlow versions.
const fix = (t, i) => {
  const rawPriority = String(t.priority ?? "Medium");
  const priority = ["High", "Medium", "Low"].includes(rawPriority)
    ? rawPriority
    : `${rawPriority.charAt(0).toUpperCase()}${rawPriority.slice(1)}`;
  return {
    ...t,
    id: t.id ?? `${Date.now()}-${i}`,
    text: (t.text ?? t.title ?? "").toString(),
    step: t.step ?? (t.completed || t.done ? 3 : 0),
    notes: Array.isArray(t.notes) ? t.notes : [],
    priority: ["High", "Medium", "Low"].includes(priority) ? priority : "Medium",
    due: t.due ?? t.dueDate ?? "",
  };
};

function useStored(key, fallback) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ }
  }, [key, value]);
  return [value, setValue];
}

export default function App() {
  const [saved, setTasks] = useStored("taskflow-tasks", []);
  const [theme, setTheme] = useStored("taskflow-theme", "light");
  const [logged, setLogged] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const tasks = Array.isArray(saved) ? saved.map(fix) : [];
  const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
  const isLate = (t) => t.due && t.due < today && t.step < 3;
  const done = tasks.filter((t) => t.step === 3).length;
  const lateCount = tasks.filter(isLate).length;
  const progress = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const change = (id, patch) => setTasks(tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const open = tasks.find((t) => t.id === openId);

  useEffect(() => {
    document.body.dataset.theme = THEMES[theme] ? theme : "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEMES[theme] ?? THEMES.light);
  }, [theme]);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  const login = (e) => {
    e.preventDefault();
    setLogged(true);
    setMessage(lateCount ? `${lateCount} task${lateCount === 1 ? "" : "s"} overdue` : "What are you going to do today?");
  };

  const addTask = (e) => {
    e.preventDefault();
    const form = e.target;
    const text = form.text.value.trim();
    if (!text) return;
    setTasks([...tasks, fix({ text, due: form.due.value, priority: form.priority.value }, 0)]);
    form.reset();
    form.text.focus();
  };

  const exportTasks = () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(tasks)], { type: "application/json" }));
    link.download = "taskflow-tasks.json";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const importTasks = async (e) => {
    const input = e.target;
    try {
      const data = JSON.parse(await input.files[0].text());
      if (!Array.isArray(data) || !data.every((t) => typeof t?.text === "string")) throw new Error();
      if (confirm("Replace your current tasks?")) setTasks(data.map(fix));
    } catch {
      alert("This is not a TaskFlow file");
    }
    input.value = "";
  };

  if (!logged) return <Login onLogin={login} />;

  if (open) return <Notes task={open} onChange={(p) => change(open.id, p)} onBack={() => setOpenId(null)} />;

  const counts = { All: tasks.length, Pending: tasks.length - done, Completed: done };
  const shown = tasks.filter((t) =>
    t.text.toLowerCase().includes(search.toLowerCase()) &&
    (filter === "All" || (filter === "Completed") === (t.step === 3)));

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-4xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">TaskFlow</h1>
              <p className="text-sm text-muted">Plan your day. Finish what matters.</p>
            </div>
            <button className="btn relative sm:hidden" onClick={() => setMessage(lateCount ? `${lateCount} overdue` : "Nothing overdue")}
              aria-label={`${lateCount} overdue tasks`}>
              Overdue <span className={`count ${lateCount ? "bg-danger text-card" : ""}`}>{lateCount}</span>
            </button>
          </div>
          <div className="flex items-center gap-3">
            <nav aria-label="Choose theme" className="flex flex-1 gap-1 rounded-full border border-line p-1">
              {Object.entries(THEMES).map(([name, color]) => (
                <button key={name} onClick={() => setTheme(name)} aria-pressed={theme === name}
                  className={`flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-sm capitalize transition-colors ${theme === name ? "bg-accent text-accent-ink" : "text-muted hover:text-ink"}`}>
                  <span aria-hidden="true" className="size-3 rounded-full border border-card" style={{ background: color }} />
                  {name}
                </button>
              ))}
            </nav>
            <button className="btn hidden sm:inline-flex" onClick={() => setMessage(lateCount ? `${lateCount} overdue` : "Nothing overdue")}
              aria-label={`${lateCount} overdue tasks`}>
              Overdue <span className={`count ${lateCount ? "bg-danger text-card" : ""}`}>{lateCount}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-6 sm:py-8">
        <div aria-live="polite" className="min-h-0">
          {message && (
            <p role="status" className="fade-in mx-auto w-fit rounded-full border border-line bg-card px-4 py-2 text-sm shadow-sm">{message}</p>
          )}
        </div>

        <section aria-label="Progress summary" className="flex flex-col gap-4 rounded-2xl border border-line bg-card p-5 shadow-sm">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm text-muted">Today&apos;s progress</p>
              <p className="text-3xl font-bold">{progress}%</p>
            </div>
            <dl className="flex gap-5 text-right sm:gap-8">
              {[["Total", tasks.length], ["Done", done], ["Pending", tasks.length - done]].map(([label, n]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-xs text-muted sm:text-sm">{label}</dt>
                  <dd className="text-xl font-semibold">{n}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-accent-soft" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="Tasks completed">
            <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </section>

        <form onSubmit={addTask} className="grid grid-cols-2 gap-3 rounded-2xl border border-line bg-card p-4 shadow-sm md:grid-cols-[1fr_auto_auto_auto]">
          <label className="col-span-2 md:col-span-1">
            <span className="sr-only">Task name</span>
            <input name="text" className="field" placeholder="What do you need to do?" maxLength="100" required />
          </label>
          <label>
            <span className="sr-only">Due date</span>
            <input name="due" type="date" className="field" />
          </label>
          <label>
            <span className="sr-only">Priority</span>
            <select name="priority" className="field cursor-pointer" defaultValue="Medium">
              <option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option>
            </select>
          </label>
          <button className="primary col-span-2 md:col-span-1">
            <span aria-hidden="true">+</span> Add task
          </button>
        </form>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Filter tasks">
            {FILTERS.map((f) => (
              <button key={f} className="chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f}<span className="count">{counts[f]}</span>
              </button>
            ))}
          </div>
          <label className="sm:w-72">
            <span className="sr-only">Search tasks</span>
            <input type="search" className="field" placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
        </div>

        {shown.length ? (
          <ul className="flex flex-col gap-3">
            {shown.map((t) => (
              <TaskItem key={t.id} task={t} late={isLate(t)}
                onChange={(p) => change(t.id, p)}
                onDelete={() => setTasks(tasks.filter((x) => x.id !== t.id))}
                onNotes={() => setOpenId(t.id)}
                onDone={() => setMessage("Task completed! Great work.")} />
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-line p-8 text-center text-muted text-pretty">
            {tasks.length ? "No tasks match this filter or search." : "No tasks yet. Add your first task above to get started."}
          </p>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-sm text-muted">Saved in this browser. Back up with export.</p>
          <div className="flex gap-2">
            <button className="btn" onClick={exportTasks}>Export</button>
            <label className="btn focus-within:outline-2 focus-within:outline-accent">
              Import<input type="file" accept=".json,application/json" className="sr-only" onChange={importTasks} />
            </label>
          </div>
        </footer>
      </main>
    </div>
  );
}
