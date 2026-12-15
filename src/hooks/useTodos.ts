import { useCallback, useEffect, useRef, useState } from 'react';
import { deleteTodo, fetchTodos, messageOf, saveTodo } from '../api/todos';
import type { Filter } from '../api/todos';
import { useRequest } from './useRequest';

type Lock = number | 'add';

export function useTodos(filter: Filter, refreshStats: () => void) {
  const load = useCallback((signal: AbortSignal) => fetchTodos(filter, signal), [filter]);
  const list = useRequest(load);
  const todos = list.data ?? [];
  const locks = useRef(new Map<Lock, AbortController>());
  const [pending, setPending] = useState(new Set<Lock>());
  const [errors, setErrors] = useState(new Map<Lock, string>());
  const lastPost = useRef<{ text: string; key: string } | null>(null);

  useEffect(() => {
    const active = locks.current;
    return () => {
      for (const controller of active.values()) controller.abort();
      active.clear();
    };
  }, []);

  async function write(lock: Lock, send: (signal: AbortSignal) => Promise<unknown>) {
    if (locks.current.has(lock)) return false;
    const controller = new AbortController();
    const { signal } = controller;
    locks.current.set(lock, controller);
    setPending(new Set(locks.current.keys()));
    setErrors((prev) => {
      const next = new Map(prev);
      next.delete(lock);
      return next;
    });
    try {
      await send(signal);
      if (signal.aborted) return false;
      list.retry();
      refreshStats();
      return true;
    } catch (err: unknown) {
      if (!signal.aborted) setErrors((prev) => new Map(prev).set(lock, messageOf(err)));
      return false;
    } finally {
      if (!signal.aborted) {
        locks.current.delete(lock);
        setPending(new Set(locks.current.keys()));
      }
    }
  }

  function addTodo(text: string) {
    return write('add', async (signal) => {
      if (lastPost.current?.text !== text) lastPost.current = { text, key: crypto.randomUUID() };
      await saveTodo({ text }, signal, lastPost.current.key);
      lastPost.current = null;
    });
  }

  function update(id: number, text?: string) {
    const item = todos.find((t) => t.id === id);
    if (!item) return Promise.resolve(false);
    const next = text === undefined ? { ...item, completed: !item.completed } : { ...item, text };
    return write(id, (signal) => saveTodo(next, signal));
  }

  return {
    list,
    todos,
    pending,
    errors,
    addTodo,
    toggleTodo: (id: number) => update(id),
    editTodo: (id: number, text: string) => update(id, text),
    removeTodo: (id: number) => write(id, (signal) => deleteTodo(id, signal)),
  };
}
