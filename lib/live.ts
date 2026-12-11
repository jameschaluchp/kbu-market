type Listener = () => void;

const liveGlobal = globalThis as typeof globalThis & { kbuListeners?: Map<string, Set<Listener>> };
const listeners = liveGlobal.kbuListeners ??= new Map<string, Set<Listener>>();

export function onListingUpdate(id: string, listener: Listener) {
  let room = listeners.get(id);
  if (!room) listeners.set(id, room = new Set());
  room.add(listener);
  return () => {
    room.delete(listener);
    if (!room.size) listeners.delete(id);
  };
}

export function notifyListing(id: string) {
  listeners.get(id)?.forEach(listener => listener());
}
