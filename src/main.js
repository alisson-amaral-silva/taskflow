import { initBoard, renderBoard } from "./components/Board.js";
import { log } from "./core/EventLoopMonitor.js";

/*
 *   1. sync   experimento: início
 *   2. sync   experimento: fim
 *   3. sync   getTasks() chamada ← renderBoard() roda síncrono até o primeiro await
 *   --- call stack vazia: drena TODA a fila de microtasks ---
 *   4. micro  Promise.resolve().then()
 *   --- só então pega a próxima macrotask ---
 *   5. macro  setTimeout(fn, 0)
 *   --- ~800ms depois ---
 *   6. macro  getTasks() setTimeout disparou
 *   7. micro  renderBoard() retomado após await ← continuação do await é microtask
 */

log("sync", "experimento: início");

setTimeout(() => {
  log("macro", "setTimeout(fn, 0)");
}, 0);

void Promise.resolve().then(() => {
  log("micro", "Promise.resolve().then()");
});

log("sync", "experimento: fim");

initBoard();
void renderBoard();
