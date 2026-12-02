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
  button.dataset.action = action;
  button.setAttribute("aria-label", label);
  button.textContent = icon;
  return button;
}

export function createTaskCard(task) {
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

// bubbles: card -> .card-list -> .column -> .board
export function dispatchTaskAction(card, action, taskId) {
  const cardEvent = new CustomEvent("task:action", {
    detail: { action, taskId },
    bubbles: true,
    cancelable: true,
  });
  card.dispatchEvent(cardEvent);
}
