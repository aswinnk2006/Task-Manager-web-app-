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

// ---- Teddy ----
const teddy = document.getElementById("teddy");
const face = document.getElementById("face");
const mouth = document.getElementById("mouth");
const bubble = document.getElementById("bubble");
let teddyX = 0;

function say(message) {
  bubble.textContent = message;
  bubble.classList.toggle("flip", teddyX > teddy.parentElement.clientWidth / 2);
  bubble.hidden = false;
}

// Greet once after login
document.getElementById("loginForm").addEventListener("submit", () => {
  say("Hai! 👋");
  setTimeout(() => say("💭 What are you going to do today?"), 2000);
  setTimeout(() => (bubble.hidden = true), 7000);
});

// Where the face looks for each arrow key
const looks = {
  ArrowLeft: [-7, 0],
  ArrowRight: [7, 0],
  ArrowUp: [0, -6],
  ArrowDown: [0, 5]
};

document.addEventListener("keydown", (event) => {
  const look = looks[event.key];
  const typing = document.activeElement === input && input.value !== "";
  if (!look || typing || document.getElementById("appPage").hidden) return;
  event.preventDefault();

  const max = teddy.parentElement.clientWidth - teddy.offsetWidth;
  teddyX = Math.min(max, Math.max(0, teddyX + look[0] * 3));
  teddy.style.left = teddyX + "px";
  face.style.transform = `translate(${look[0]}px, ${look[1]}px)`;
  mouth.setAttribute("d", "M53 72h14");
  teddy.querySelector(".body").style.rotate = look[0] + "deg"; // lean that side
});

// Key released: look at us and smile
document.addEventListener("keyup", (event) => {
  if (!looks[event.key]) return;
  face.style.transform = "";
  mouth.setAttribute("d", "M48 69q12 12 24 0");
  teddy.querySelector(".body").style.rotate = "0deg";
});