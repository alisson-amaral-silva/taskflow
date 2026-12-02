import { getTasks } from "../services/TaskService.js";
import { createTaskCard, dispatchTaskAction } from "./TaskCard.js";
import { log } from "../core/EventLoopMonitor.js";

let manager;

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

// Ponte: evento do DOM (bubbling) -> manager -> evento do bus (Observer)
async function handleBoardAction(event) {
  logEvent("board", event);

  const { action, taskId } = event.detail;

  try {
    switch (action) {
      case "complete":
        await manager.complete(taskId);
        break;
      case "reopen":
        await manager.reopen(taskId);
        break;
      case "delete":
        await manager.remove(taskId);
        break;
      case "edit":
        console.log(`[board] edit -> task ${taskId}`);
        return;
      default:
        return;
    }
    await renderBoard();
  } catch (error) {
    console.error(`[Board] action "${action}" failed`, error);
  }
}

async function handleNewTaskClick() {
  log("macro", 'click em "Nova tarefa" — handler executando');

  const title = prompt("Título da tarefa")?.trim();
  if (!title) return;

  await manager.create(title);
  log("micro", '"Nova tarefa" — adicionada antes de renderizar a mesma');
  await renderBoard();
}

export function initBoard(taskManager) {
  manager = taskManager;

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
