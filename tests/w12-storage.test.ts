import { afterEach, describe, expect, it, vi } from 'vitest';
import { legacyStorageKey, loadTodos, saveTodos, storageKey } from '../src/storage';

const seed = [{ id: 1, text: '测试任务', completed: false }];
function store(values: Record<string, string> = {}): Storage {
  const data = new Map(Object.entries(values));
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => {
      data.delete(key);
    },
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

afterEach(() => vi.unstubAllGlobals());
describe('W12 persistence boundaries', () => {
  it('uses the template key todos and prefers it over old data', () => {
    const storage = store({ todos: JSON.stringify(seed), [legacyStorageKey]: '[]' });
    expect(storageKey).toBe('todos');
    expect(loadTodos(storage).todos).toEqual(seed);
  });
  it('reads the old key without writing and migrates only on save', () => {
    const raw = JSON.stringify(seed);
    const storage = store({ [legacyStorageKey]: raw });
    const write = vi.spyOn(storage, 'setItem');
    const result = loadTodos(storage);
    expect(result.todos).toEqual(seed);
    expect(result.migrated).toBe(true);
    expect(write).not.toHaveBeenCalled();
    expect(saveTodos(storage, result.todos)).toBe(true);
    expect(storage.getItem(storageKey)).toBe(raw);
    expect(storage.getItem(legacyStorageKey)).toBe(raw);
  });
  it('does not resurrect old tasks when the new list is explicitly empty', () => {
    const storage = store({ todos: '[]', [legacyStorageKey]: JSON.stringify(seed) });
    expect(loadTodos(storage).todos).toEqual([]);
  });
  it('does not silently replace invalid current data with stale legacy data', () => {
    const storage = store({ todos: '{broken', [legacyStorageKey]: JSON.stringify(seed) });
    expect(loadTodos(storage).todos).toEqual([]);
    expect(loadTodos(storage).notice).not.toBe('');
  });
  it('contains a SecurityError thrown by the localStorage getter', () => {
    vi.stubGlobal('window', {
      get localStorage() {
        throw new DOMException('denied', 'SecurityError');
      },
    });
    expect(loadTodos().todos).toEqual([]);
    expect(loadTodos().notice).not.toBe('');
    expect(saveTodos(undefined, seed)).toBe(false);
  });
  it('allows repeated initialization without modifying stored data', () => {
    const storage = store({ todos: JSON.stringify(seed) });
    const write = vi.spyOn(storage, 'setItem');
    expect(loadTodos(storage)).toEqual(loadTodos(storage));
    expect(write).not.toHaveBeenCalled();
    expect(storage.getItem(storageKey)).toBe(JSON.stringify(seed));
  });
  it('repeatedly writing the same state preserves the same JSON', () => {
    const storage = store();
    expect(saveTodos(storage, seed)).toBe(true);
    expect(saveTodos(storage, seed)).toBe(true);
    expect(storage.getItem(storageKey)).toBe(JSON.stringify(seed));
  });
});
