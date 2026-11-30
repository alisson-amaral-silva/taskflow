import { getTasks } from "../services/TaskService.js";

const ACTIONS = {
  complete: { icon: "✓", label: "Completar tarefa" },
  reopen: { icon: "↺", label: "Reabrir tarefa" },
  edit: { icon: "✎", label: "Editar tarefa" },
  delete: { icon: "✕", label: "Excluir tarefa" },
};

function createActionButton(action) {
  const { icon, label } = ACTIONS[action];

  const button = document.createElement("button");
  button.type = "button";
  button.dataset.action = action === "reopen" ? "complete" : action;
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

export async function renderBoard() {
  const columns = document.querySelectorAll(".column[data-status]");

  try {
    const tasks = await getTasks();

    columns.forEach((column) => {
      const columnTasks = tasks.filter(
        (task) => task.status === column.dataset.status,
      );
      column
        .querySelector(".card-list")
        .replaceChildren(...columnTasks.map(createTaskCard));
      column.querySelector(".count-badge").textContent = columnTasks.length;
    });
  } catch (error) {
    console.error("[Board] renderBoard() failed", error);
  }
}
