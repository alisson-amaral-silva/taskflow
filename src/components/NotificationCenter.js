import { TOPICS } from "../core/topics.js";
import { log } from "../core/EventLoopMonitor.js";

const MESSAGES = {
  created: "criada",
  completed: "concluída",
  reopened: "reaberta",
  deleted: "excluída",
};

const TOAST_MS = 3000;

// Assinante: mostra um toast por evento e o remove depois de ~3s.
export function initNotificationCenter(bus) {
  const region = document.querySelector(".toast-region");

  function show(topic, task) {
    const type = topic.split(":")[1];

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.dataset.type = type;
    toast.textContent = `Tarefa "${task.title}" ${MESSAGES[type]}`;
    region.append(toast);

    // macrotask: roda ~3s depois, quando a call stack estiver vazia
    setTimeout(() => {
      toast.remove();
      log("macro", `toast removido: ${type} "${task.title}"`);
    }, TOAST_MS);
  }

  const unsubscribers = TOPICS.map((topic) =>
    bus.subscribe(topic, (task) => show(topic, task)),
  );

  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
}
