import { TOPICS } from "../core/topics.js";

// Assinante: mantém contadores próprios a partir dos eventos do bus.
// Não conta cards no DOM nem pergunta ao TaskManager — cada evento é +1.
// O ponto de partida vem do evento "tasks:loaded" (tarefas que já existiam).
export function initStatsPanel(bus) {
  const counts = { created: 0, completed: 0, reopened: 0, deleted: 0 };

  const els = {};
  document.querySelectorAll("[data-stat]").forEach((el) => {
    els[el.dataset.stat] = el;
  });

  function render() {
    for (const [key, value] of Object.entries(counts)) {
      if (els[key]) els[key].textContent = String(value);
    }
  }

  function setBaseline(tasks) {
    counts.created = tasks.length;
    counts.completed = tasks.filter((task) => task.status === "done").length;
    render();
  }

  function increment(topic) {
    const key = topic.split(":")[1]; // "task:completed" -> "completed"
    counts[key] += 1;
    render();
  }

  const unsubscribers = [
    bus.subscribe("tasks:loaded", setBaseline),
    ...TOPICS.map((topic) => bus.subscribe(topic, () => increment(topic))),
  ];

  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
}
