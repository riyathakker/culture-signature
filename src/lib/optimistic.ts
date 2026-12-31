interface Pending<T> {
  saved: T | undefined;
  version: number;
  queue: Promise<unknown>;
}

const pending = new Map<string, Pending<any>>();

interface OptimisticUpdate<T> {
  read: () => T | undefined;
  write: (value: T) => void;
  change: (value: T) => T;
  send: () => Promise<T>;
}

/** Shows a change at once and puts the last saved value back if it fails. Changes to the same key are sent in order. */
export async function optimisticUpdate<T>(key: string, { read, write, change, send }: OptimisticUpdate<T>): Promise<T> {
  const current = read();
  const entry: Pending<T> = pending.get(key) ?? { saved: current, version: 0, queue: Promise.resolve() };
  pending.set(key, entry);
  const version = ++entry.version;
  if (current !== undefined) write(change(current));

  const request = entry.queue.then(send);
  entry.queue = request.catch(() => {});
  try {
    const result = await request;
    entry.saved = result;
    if (version === entry.version) write(result);
    return result;
  } catch (error) {
    if (version === entry.version && entry.saved !== undefined) write(entry.saved);
    throw error;
  } finally {
    if (version === entry.version) pending.delete(key);
  }
}

/** Removes a row at once and puts it back in its place if the server refuses. */
export async function optimisticRemove<T extends { id: string }>(
  id: string,
  read: () => T[],
  write: (items: T[]) => void,
  send: () => Promise<unknown>
): Promise<void> {
  const index = read().findIndex((item) => item.id === id);
  const removed = read()[index];
  write(read().filter((item) => item.id !== id));
  try {
    await send();
  } catch (error) {
    if (removed && !read().some((item) => item.id === id)) write([...read().slice(0, index), removed, ...read().slice(index)]);
    throw error;
  }
}
