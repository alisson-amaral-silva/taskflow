// Publicador: muda o estado via service e avisa pelo bus.
// Não importa nenhum assinante — só conhece o bus.
export class TaskManager {
  constructor(bus, service) {
    this.bus = bus;
    this.service = service;
  }

  async create(title) {
    const task = await this.service.addTask({ title });
    this.bus.publish("task:created", task);
    return task;
  }

  async complete(id) {
    const task = await this.service.updateTaskStatus(id, "done");
    this.bus.publish("task:completed", task);
    return task;
  }

  async reopen(id) {
    const task = await this.service.updateTaskStatus(id, "todo");
    this.bus.publish("task:reopened", task);
    return task;
  }

  async remove(id) {
    const task = await this.service.removeTask(id);
    this.bus.publish("task:deleted", task);
    return task;
  }
}
