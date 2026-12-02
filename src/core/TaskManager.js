// Publicador: muda o estado via service e avisa pelo bus.
// Não importa nenhum assinante — só conhece o bus.
//
// Regra: só publica quando há uma transição real de estado.
// Ações repetidas (ex.: duplo clique enquanto o board re-renderiza)
// viram no-op e retornam null, sem publicar nada.
export class TaskManager {
  #pending = new Set(); // ids com uma ação em andamento

  constructor(bus, service) {
    this.bus = bus;
    this.service = service;
  }

  // Carga inicial: avisa os assinantes sobre as tarefas que já existiam.
  async load() {
    const tasks = await this.service.getTasks();
    this.bus.publish("tasks:loaded", tasks);
    return tasks;
  }

  async create(title) {
    const task = await this.service.addTask({ title });
    this.bus.publish("task:created", task);
    return task;
  }

  complete(id) {
    return this.#transition(id, "done", "task:completed");
  }

  reopen(id) {
    return this.#transition(id, "todo", "task:reopened");
  }

  remove(id) {
    return this.#guard(id, async () => {
      const current = await this.service.getTask(id);
      if (!current) return null; // já removida

      const task = await this.service.removeTask(id);
      this.bus.publish("task:deleted", task);
      return task;
    });
  }

  #transition(id, status, topic) {
    return this.#guard(id, async () => {
      const current = await this.service.getTask(id);
      if (!current || current.status === status) return null; // nada mudou

      const task = await this.service.updateTaskStatus(id, status);
      this.bus.publish(topic, task);
      return task;
    });
  }

  // Ignora uma segunda ação para o mesmo id enquanto a primeira não terminou.
  async #guard(id, action) {
    if (this.#pending.has(id)) return null;
    this.#pending.add(id);
    try {
      return await action();
    } finally {
      this.#pending.delete(id);
    }
  }
}
