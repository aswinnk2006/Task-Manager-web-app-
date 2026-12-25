const $ = (id) => document.getElementById(id);
const STEPS = ["Started", "In progress", "Completed"];

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { alert("Could not save in this browser"); }
}
// Create an element with text (safe from HTML injection)
function make(tag, text = "", className = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = className;
  return el;
}
function button(text, onClick) {
  const el = make("button", text);
  el.addEventListener("click", onClick);
  return el;
}

// Older saved tasks used "done", so convert them to steps
let tasks = load("taskflow-tasks", []).map((t) => ({ ...t, step: t.step ?? (t.done ? 3 : 0), notes: t.notes ?? [] }));
let current = null; // task open in the notes page

function update() {
  save("taskflow-tasks", tasks);
  render();
}

function render() {
  $("taskList").replaceChildren(...tasks.map((task) => {
    const li = make("li", "", task.step === 3 ? "done" : "");
    const top = make("div", "", "top");
    top.append(
      make("span", task.text, "title"),
      button(`Notes (${task.notes.length})`, () => openNotes(task)),
      button("Delete", () => { tasks = tasks.filter((t) => t !== task); update(); })
    );

    const steps = make("div", "", "steps");
    STEPS.forEach((name, i) => {
      const label = make("label");
      const box = make("input");
      box.type = "checkbox";
      box.checked = task.step > i;
      box.addEventListener("change", () => {
        task.step = box.checked ? i + 1 : i;
        update();
      });
      label.append(box, name);
      if (i > 0) steps.append(make("span", "→", "muted"));
      steps.append(label);
    });

    li.append(top, steps);
    return li;
  }));

  const done = tasks.filter((t) => t.step === 3).length;
  $("total").textContent = tasks.length;
  $("completed").textContent = done;
  $("pending").textContent = tasks.length - done;
  $("bar").style.width = tasks.length ? (done / tasks.length) * 100 + "%" : "0";
}

// ---- Notes page ----
function openNotes(task) {
  current = task;
  $("noteTitle").textContent = task.text;
  $("noteInput").value = "";
  $("dashboard").hidden = true;
  $("notesPage").hidden = false;
  renderNotes();
}
function renderNotes() {
  $("noteList").replaceChildren(...current.notes.map((note) => {
    const li = make("li");
    const top = make("div", "", "top");
    top.append(
      make("small", new Date(note.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }), "title"),
      button("Delete", () => {
        current.notes = current.notes.filter((n) => n !== note);
        update();
        renderNotes();
      })
    );
    li.append(make("p", note.text), top);
    return li;
  }));
}
$("noteForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = $("noteInput").value.trim();
  if (!text) return;
  current.notes.unshift({ text, at: Date.now() });
  $("noteInput").value = "";
  update();
  renderNotes();
});
$("backBtn").addEventListener("click", () => {
  $("notesPage").hidden = true;
  $("dashboard").hidden = false;
});

$("taskForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = $("taskInput").value.trim();
  if (!text) return;
  tasks.push({ id: Date.now(), text, step: 0, notes: [] });
  $("taskInput").value = "";
  update();
});

// ---- Themes ----
function applyTheme(theme) {
  document.body.dataset.theme = theme;
  document.querySelectorAll(".themes button").forEach((b) => b.classList.toggle("active", b.dataset.theme === theme));
  save("taskflow-theme", theme);
}
document.querySelectorAll(".themes button").forEach((b) => b.addEventListener("click", () => applyTheme(b.dataset.theme)));

// ---- Panda ----
let pandaX = 0;
function say(message) {
  $("bubble").textContent = message;
  $("bubble").classList.toggle("flip", pandaX > $("panda").parentElement.clientWidth / 2);
  $("bubble").hidden = false;
}

// Demo login: no real check, nothing is saved
$("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  event.target.reset();
  $("loginPage").hidden = true;
  $("appPage").hidden = false;
  say("Hai! 👋");
  setTimeout(() => say("💭 What are you going to do today?"), 2000);
  setTimeout(() => ($("bubble").hidden = true), 7000);
});

const looks = { ArrowLeft: [-7, 0], ArrowRight: [7, 0], ArrowUp: [0, -6], ArrowDown: [0, 5] };
document.addEventListener("keydown", (event) => {
  const look = looks[event.key];
  const el = document.activeElement;
  const typing = el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && el.type !== "checkbox" && el.value);
  if (!look || typing || $("appPage").hidden || $("dashboard").hidden) return;
  event.preventDefault();
  const max = $("panda").parentElement.clientWidth - $("panda").offsetWidth;
  pandaX = Math.min(max, Math.max(0, pandaX + look[0] * 3));
  $("panda").style.left = pandaX + "px";
  $("face").style.transform = `translate(${look[0]}px, ${look[1]}px)`;
});
document.addEventListener("keyup", (event) => {
  if (looks[event.key]) $("face").style.transform = "";
});

$("today").textContent = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
applyTheme(load("taskflow-theme", "light"));
render();