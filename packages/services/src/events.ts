import type { EventType, EventEmitter, DomainEvent } from '@rocketo/domain';

class InMemoryEventEmitter implements EventEmitter {
  private handlers = new Map<string, Array<(event: DomainEvent) => Promise<void>>>();

  async emit(event: EventType): Promise<void> {
    const handlers = this.handlers.get(event.type) || [];
    await Promise.all(handlers.map(handler => handler(event)));
  }

  subscribe(eventType: string, handler: (event: DomainEvent) => Promise<void>): void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    this.handlers.get(eventType)!.push(handler);
  }
}

export const eventEmitter = new InMemoryEventEmitter();