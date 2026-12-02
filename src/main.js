import { initBoard, renderBoard } from "./components/Board.js";
import { log } from "./core/EventLoopMonitor.js";
import { EventBus } from "./core/EventBus.js";
import { TaskManager } from "./core/TaskManager.js";
import * as taskService from "./services/TaskService.js";
import { initActivityLog } from "./components/ActivityLog.js";
import { initStatsPanel } from "./components/StatsPanel.js";
import { initNotificationCenter } from "./components/NotificationCenter.js";

/*
 *   1. sync   experimento: início
 *   2. sync   experimento: fim
 *   3. sync   getTasks() chamada ← manager.load() roda síncrono até o primeiro await
 *   --- call stack vazia: drena TODA a fila de microtasks ---
 *   4. micro  Promise.resolve().then()
 *   --- só então pega a próxima macrotask ---
 *   5. macro  setTimeout(fn, 0)
 *   --- ~800ms depois ---
 *   6. macro  getTasks() setTimeout disparou
 *   7. micro  renderBoard() via .then() ← load() retomado publica "tasks:loaded" e o .then() é microtask
 */

log("sync", "experimento: início");

setTimeout(() => {
  log("macro", "setTimeout(fn, 0)");
}, 0);

void Promise.resolve().then(() => {
  log("micro", "Promise.resolve().then()");
});

log("sync", "experimento: fim");

// composition root: único lugar que conhece todas as peças
const bus = new EventBus();
const manager = new TaskManager(bus, taskService);

// assinantes antes de qualquer clique possível
initActivityLog(bus);
initStatsPanel(bus);
initNotificationCenter(bus);
initBoard(manager);

// carga inicial: publica "tasks:loaded" e reaproveita as tarefas no board
void manager.load().then((tasks) => renderBoard(tasks));
