import { useState } from "react";

const STEPS = ["Started", "In progress", "Completed"];
const PRIORITY_STYLES = {
  High: "border-danger text-danger",
  Medium: "border-accent text-accent",
  Low: "border-line text-muted",
};

const formatDue = (due) =>
  new Date(`${due}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function TaskItem({ task, late, onChange, onDelete, onNotes, onDone }) {
  const [draft, setDraft] = useState(null);
  const completed = task.step === 3;

  const saveEdit = (e) => {
    e.preventDefault();
    if (draft.trim()) onChange({ text: draft.trim() });
    setDraft(null);
  };

  return (
    <li className={`fade-in flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm sm:p-5 ${late ? "border-danger" : "border-line"}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className={`rounded-full border px-2.5 py-0.5 ${PRIORITY_STYLES[task.priority]}`}>{task.priority} priority</span>
            {task.due && (
              <span className={`rounded-full px-2.5 py-0.5 ${late ? "bg-danger text-card" : "bg-accent-soft text-ink"}`}>
                {late ? "Overdue · " : "Due "}{formatDue(task.due)}
              </span>
            )}
          </div>
          {draft === null ? (
            <p className={`text-lg leading-snug break-words text-pretty ${completed ? "text-muted line-through" : ""}`}>{task.text}</p>
          ) : (
            <form onSubmit={saveEdit} className="flex flex-col gap-2 sm:flex-row">
              <input className="field min-w-0 flex-1" value={draft} maxLength={100} aria-label="Edit task" autoFocus
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setDraft(null)} />
              <div className="flex gap-2">
                <button className="primary min-h-10 flex-1">Save</button>
                <button type="button" className="btn flex-1" onClick={() => setDraft(null)}>Cancel</button>
              </div>
            </form>
          )}
        </div>
        {draft === null && (
          <div className="flex gap-2">
            <button className="btn flex-1 sm:flex-none" onClick={() => setDraft(task.text)} aria-label={`Edit ${task.text}`}>Edit</button>
            <button className="btn flex-1 sm:flex-none" onClick={onNotes} aria-label={`Notes for ${task.text}`}>
              Notes <span className="count">{task.notes.length}</span>
            </button>
            <button className="btn btn-danger flex-1 sm:flex-none" onClick={onDelete} aria-label={`Delete ${task.text}`}>Delete</button>
          </div>
        )}
      </div>

      <fieldset className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <legend className="sr-only">Progress for {task.text}</legend>
        {STEPS.map((name, i) => {
          const checked = task.step > i;
          return (
            <label key={name}
              className={`flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-3 text-sm transition-colors ${checked ? "border-accent bg-accent-soft text-ink" : "border-line text-muted hover:text-ink"}`}>
              <input type="checkbox" className="size-4 accent-accent" checked={checked}
                onChange={(e) => {
                  const step = e.target.checked ? i + 1 : i;
                  onChange({ step });
                  if (step === 3) onDone();
                }} />
              {name}
            </label>
          );
        })}
      </fieldset>
    </li>
  );
}
