import type { Todo } from './todo';

export const storageKey = 'todos';
export const legacyStorageKey = 'web-w07-todos';

type SavedItem = { id: number | string; text: string; completed: boolean };
type LoadResult = { todos: Todo[]; notice: string; migrated: boolean };

function isSavedId(id: unknown): id is number | string {
  if (typeof id === 'number') return Number.isSafeInteger(id) && id > 0;
  return typeof id === 'string' && id.trim() !== '';
}

function isSavedItem(value: unknown): value is SavedItem {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return (
    isSavedId(item.id) &&
    typeof item.text === 'string' &&
    item.text.trim() !== '' &&
    typeof item.completed === 'boolean'
  );
}

function restoreItems(valid: SavedItem[]) {
  // 先保留旧数据中的数字 ID，避免迁移 UUID 时与它们冲突。
  const reserved = new Set(
    valid.filter((item) => typeof item.id === 'number').map((item) => item.id),
  );
  const used = new Set<number>();
  const legacyIds = new Set<string>();
  const todos: Todo[] = [];
  let migrated = false;
  let duplicate = false;
  for (const item of valid) {
    let id: number;
    if (typeof item.id === 'number') {
      id = item.id;
    } else {
      if (legacyIds.has(item.id)) {
        duplicate = true;
        continue;
      }
      legacyIds.add(item.id);
      id = 1;
      while (reserved.has(id) || used.has(id)) id++;
      migrated = true;
    }
    if (used.has(id)) {
      duplicate = true;
      continue;
    }
    used.add(id);
    todos.push({ id, text: item.text, completed: item.completed });
  }
  return { todos, migrated, duplicate };
}

function readSaved(storage?: Storage) {
  // 此函数在 loadTodos 的 try 内调用，包含 localStorage getter 的异常。
  const target = storage ?? window.localStorage;
  const current = target.getItem(storageKey);
  return { raw: current ?? target.getItem(legacyStorageKey), fromLegacy: current === null };
}

export function loadTodos(storage?: Storage): LoadResult {
  try {
    const { raw, fromLegacy } = readSaved(storage);
    if (raw === null) return { todos: [], notice: '', migrated: false };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('Invalid list');
    const valid = parsed.filter(isSavedItem);
    const dirty = valid.length !== parsed.length;
    const { todos, migrated, duplicate } = restoreItems(valid);
    return {
      todos,
      notice: dirty || duplicate ? '本地数据含无效或重复项，已跳过这些项。' : '',
      migrated: (migrated || fromLegacy) && !dirty && !duplicate,
    };
  } catch {
    return { todos: [], notice: '本地数据无法恢复，本次从空列表开始。', migrated: false };
  }
}

export function saveTodos(storage: Storage | undefined, todos: readonly Todo[]): boolean {
  try {
    const target = storage ?? window.localStorage;
    target.setItem(storageKey, JSON.stringify(todos));
    return true;
  } catch {
    return false;
  }
}
