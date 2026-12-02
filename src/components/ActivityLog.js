const TOPICS = [
  "task:created",
  "task:completed",
  "task:reopened",
  "task:deleted",
];

// Assinante: escuta os 4 tópicos do bus e registra no .activity-list.
export function initActivityLog(bus) {
  const list = document.querySelector(".activity-list");

  function append(topic, task) {
    const item = document.createElement("li");

    const time = document.createElement("span");
    time.className = "activity-time";
    time.textContent = new Date().toLocaleTimeString("pt-BR");

    const msg = document.createElement("span");
    msg.className = "activity-msg";
    msg.textContent = `${topic} → tarefa ${task.id}`;

    item.append(time, msg);
    list.append(item);
  }

  const unsubscribers = TOPICS.map((topic) =>
    bus.subscribe(topic, (task) => append(topic, task)),
  );

  return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
}
