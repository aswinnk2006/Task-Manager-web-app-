import { useState } from "react";

export default function Notes({ task, onChange, onBack }) {
  const [text, setText] = useState("");
  const add = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onChange({ notes: [{ text: text.trim(), at: Date.now() }, ...task.notes] });
    setText("");
  };

  return (
    <main className="fade-in mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-6 sm:py-10">
      <button className="btn w-fit" onClick={onBack}>
        <span aria-hidden="true">←</span> Back to tasks
      </button>
      <header className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-muted">Notes</p>
        <h1 className="text-2xl font-bold break-words text-balance sm:text-3xl">{task.text}</h1>
      </header>
      <form onSubmit={add} className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4">
        <label htmlFor="note-text" className="sr-only">Write your note</label>
        <textarea id="note-text" className="field resize-y py-2 leading-relaxed" rows="5" placeholder="Write your note"
          value={text} onChange={(e) => setText(e.target.value)} />
        <button className="primary sm:w-fit sm:self-end" disabled={!text.trim()}>Save note</button>
      </form>

      {task.notes.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line p-6 text-center text-muted">No notes yet. Your first note will appear here.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {task.notes.map((note, i) => (
            <li key={`${note.at}-${i}`} className="rounded-2xl border border-line bg-card p-4">
              <p className="leading-relaxed whitespace-pre-wrap break-words">{note.text}</p>
              <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
                <time className="text-sm text-muted" dateTime={new Date(note.at).toISOString()}>
                  {new Date(note.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </time>
                <button className="btn btn-danger" onClick={() => onChange({ notes: task.notes.filter((n) => n !== note) })}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
