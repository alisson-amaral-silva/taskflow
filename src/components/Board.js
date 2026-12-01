import { getTasks } from "../services/TaskService.js";

const ACTIONS = {
  complete: { icon: "✓", label: "Completar tarefa" },
  reopen: { icon: "↺", label: "Reabrir tarefa" },
  edit: { icon: "✎", label: "Editar tarefa" },
  delete: { icon: "✕", label: "Excluir tarefa" },
};

let isBound = false;

function createActionButton(action) {
  const { icon, label } = ACTIONS[action];

  const button = document.createElement("button");
  button.type = "button";
  button.dataset.action = action;
  button.setAttribute("aria-label", label);
  button.textContent = icon;
  return button;
}

function createTaskCard(task) {
  const isDone = task.status === "done";

  const card = document.createElement("article");
  card.className = "task-card";
  card.classList.toggle("is-done", isDone);
  card.dataset.taskId = task.id;

  const title = document.createElement("p");
  title.className = "task-title";
  title.textContent = task.title;

  const meta = document.createElement("p");
  meta.className = "task-meta";
  meta.textContent = task.meta;

  const actions = document.createElement("div");
  actions.className = "task-actions";
  const actionNames = isDone
    ? ["reopen", "delete"]
    : ["complete", "edit", "delete"];
  actions.append(...actionNames.map(createActionButton));

  card.append(title, meta, actions);
  return card;
}

function handleActionClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const card = button.closest(".task-card");
  if (!card) return;

  const { action } = button.dataset;
  const taskId = Number(card.dataset.taskId);

  console.log(`${action} -> task ${taskId}`);
}

function bindColumnEvents(columns) {
  if (isBound) return;
  columns.forEach((column) =>
    column.addEventListener("click", handleActionClick),
  );
  isBound = true;
}

function renderColumn(column, tasks) {
  const columnTasks = tasks.filter(
    (task) => task.status === column.dataset.status,
  );

  column
    .querySelector(".card-list")
    .replaceChildren(...columnTasks.map(createTaskCard));
  column.querySelector(".count-badge").textContent = columnTasks.length;
}

export async function renderBoard() {
  const columns = document.querySelectorAll(".column[data-status]");
  bindColumnEvents(columns);

  try {
    const tasks = await getTasks();
    columns.forEach((column) => renderColumn(column, tasks));
  } catch (error) {
    console.error("[Board] renderBoard() failed", error);
  }
}
