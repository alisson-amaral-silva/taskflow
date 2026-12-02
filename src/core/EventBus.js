export class EventBus {
  constructor() {
    // Mapeia: nomeDoEvento (string) -> Set de funções handler (preserva ordem e evita duplicatas)
    this.listeners = new Map();
  }

  subscribe(eventName, handler) {
    if (typeof handler !== "function") {
      throw new TypeError("O handler deve ser uma função.");
    }

    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }

    const eventHandlers = this.listeners.get(eventName);
    eventHandlers.add(handler);

    // Retorna função de cleanup
    return () => this.unsubscribe(eventName, handler);
  }

  unsubscribe(eventName, handler) {
    const eventHandlers = this.listeners.get(eventName);
    if (!eventHandlers) return false;

    const deleted = eventHandlers.delete(handler);

    // Evita memory leak/acúmulo de chaves vazias no Map
    if (eventHandlers.size === 0) {
      this.listeners.delete(eventName);
    }

    return deleted;
  }

  publish(eventName, payload) {
    const eventHandlers = this.listeners.get(eventName);
    if (!eventHandlers || eventHandlers.size === 0) return;

    // Itera sobre um snapshot para evitar bugs quando um handler faz unsubscribe durante o publish
    for (const handler of [...eventHandlers]) {
      try {
        handler(payload);
      } catch (error) {
        console.error(
          `[EventBus] Erro no handler do evento "${eventName}":`,
          error,
        );
      }
    }
  }

  clear(eventName) {
    if (eventName) {
      this.listeners.delete(eventName);
    } else {
      this.listeners.clear();
    }
  }
}
