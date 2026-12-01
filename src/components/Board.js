import { getTasks, addTask } from "../services/TaskService.js";
import { createTaskCard, dispatchTaskAction } from "./TaskCard.js";
import { log } from "../core/EventLoopMonitor.js";

function logEvent(tag, event) {
  console.log(`[${tag}]`, event.type, {
    target: event.target,
    currentTarget: event.currentTarget,
  });
}

function handleBoardClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const card = button.closest(".task-card");
  if (!card) return;

  dispatchTaskAction(card, button.dataset.action, Number(card.dataset.taskId));
}

function handleCardListAction(event) {
  logEvent("card-list", event);
}

function handleBoardAction(event) {
  logEvent("board", event);

  const { action, taskId } = event.detail;
  console.log(`[board] ${action} -> task ${taskId}`);
}

async function handleNewTaskClick() {
  log("macro", 'click em "Nova tarefa" — handler executando');

  const title = prompt("Título da tarefa")?.trim();
  if (!title) return;

  await addTask({ title });
  await renderBoard();
}

export function initBoard() {
  document
    .querySelectorAll(".card-list")
    .forEach((list) =>
      list.addEventListener("task:action", handleCardListAction),
    );

  const board = document.querySelector(".board");
  board.addEventListener("click", handleBoardClick);
  board.addEventListener("task:action", handleBoardAction);

  document
    .querySelector("[data-role='new-task']")
    .addEventListener("click", handleNewTaskClick);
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

  try {
    const tasks = await getTasks();
    log("micro", `renderBoard() retomado após await — ${tasks.length} tasks`);
    columns.forEach((column) => renderColumn(column, tasks));
  } catch (error) {
    console.error("[Board] renderBoard() failed", error);
  }
}
