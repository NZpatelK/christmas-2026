/** A tiny typed event bus, so far-apart components can talk without re-rendering the tree. */
type Events = {
  toast: { title: string; body?: string };
};

type Handler<T> = (payload: T) => void;
const handlers = new Map<keyof Events, Set<Handler<unknown>>>();

export const bus = {
  on<K extends keyof Events>(event: K, fn: Handler<Events[K]>) {
    if (!handlers.has(event)) handlers.set(event, new Set());
    handlers.get(event)!.add(fn as Handler<unknown>);
    return () => {
      handlers.get(event)?.delete(fn as Handler<unknown>);
    };
  },
  emit<K extends keyof Events>(event: K, payload: Events[K]) {
    handlers.get(event)?.forEach((fn) => fn(payload));
  },
};
