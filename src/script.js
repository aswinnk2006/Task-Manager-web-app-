const form = document.getElementById("taskForm");
const input = document.getElementById("taskInput");
const list = document.getElementById("taskList");
const themeButtons = document.querySelectorAll(".themes button");

// Read from LocalStorage (returns the fallback if nothing is saved)
function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

// Write to LocalStorage
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.warn("Could not save to LocalStorage");
  }
}

let tasks = load("taskflow-tasks", []);
let theme = load("taskflow-theme", "light");

// Draw the task list and update the counts
function render() {
  list.innerHTML = "";

  tasks.forEach((task) => {
    const li = document.createElement("li");
    if (task.done) li.classList.add("done");

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = task.done;
    check.setAttribute("aria-label", "Mark as completed: " + task.text);
    check.addEventListener("change", () => {
      task.done = check.checked;
      update();
    });

    const text = document.createElement("span");
    text.textContent = task.text; // textContent is safe from HTML injection

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      update();
    });

    li.append(check, text, del);
    list.appendChild(li);
  });

  const done = tasks.filter((t) => t.done).length;
  document.getElementById("total").textContent = tasks.length;
  document.getElementById("completed").textContent = done;
  document.getElementById("pending").textContent = tasks.length - done;
  document.getElementById("bar").style.width = tasks.length ? (done / tasks.length) * 100 + "%" : "0";
  document.getElementById("empty").hidden = tasks.length > 0;
}

function update() {
  save("taskflow-tasks", tasks);
  render();
}

function applyTheme() {
  document.body.dataset.theme = theme;
  themeButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.theme === theme);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ id: Date.now(), text: text, done: false });
  input.value = "";
  update();
});

themeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    theme = btn.dataset.theme;
    save("taskflow-theme", theme);
    applyTheme();
  });
});

document.getElementById("today").textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "long", day: "numeric", month: "long"
});

applyTheme();
render();

// Demo login: no real check, nothing is saved
document.getElementById("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  event.target.reset();
  document.getElementById("loginPage").hidden = true;
  document.getElementById("appPage").hidden = false;
});