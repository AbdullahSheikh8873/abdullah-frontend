const list = document.getElementById("list");
const statusLine = document.getElementById("status");
const form = document.getElementById("form");
const input = document.getElementById("title");

async function api(path, options) {
  const res = await fetch("/api" + path, options);
  if (!res.ok) throw new Error("Request failed: " + res.status);
  return res.status === 204 ? null : res.json();
}

async function load() {
  const health = await api("/health");
  statusLine.textContent = "Database connected | served by: " + health.served_by;
  const tasks = await api("/tasks");
  list.replaceChildren(...tasks.map(render));
}

function render(task) {
  const item = document.createElement("li");
  if (task.done) item.className = "done";

  const text = document.createElement("span");
  text.textContent = task.title;
  text.onclick = () => run(() => api("/tasks/" + task.id, { method: "PATCH" }));

  const remove = document.createElement("button");
  remove.textContent = "Delete";
  remove.onclick = () => run(() => api("/tasks/" + task.id, { method: "DELETE" }));

  item.append(text, remove);
  return item;
}

async function run(action) {
  try {
    if (action) await action();
    await load();
  } catch (error) {
    statusLine.textContent = "Error: " + error.message;
  }
}

form.onsubmit = (event) => {
  event.preventDefault();
  run(async () => {
    await api("/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: input.value }),
    });
    input.value = "";
  });
};

run();
