import type { Todo } from '../todo';
import { ensureMock } from './worker';

export type Filter = 'all' | 'active' | 'completed';
export type Stats = { total: number; completed: number };
const base = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export function messageOf(error: unknown) {
  return error instanceof Error ? error.message : '请求异常，请重试';
}

async function request(path: string, init: RequestInit): Promise<unknown> {
  await ensureMock();
  let response: Response;
  try {
    response = await fetch(base + path, init);
  } catch (error: unknown) {
    if (init.signal?.aborted) throw error;
    throw new Error('网络异常，请检查连接');
  }
  if (!response.ok) throw new Error(`HTTP ${response.status} · ${path.split('?')[0]}`);
  if (response.status === 204) return;
  try {
    return await response.json();
  } catch (error: unknown) {
    if (init.signal?.aborted) throw error;
    if (error instanceof SyntaxError) throw new Error('解析失败，响应不是合法的 JSON');
    throw new Error('网络异常，响应读取中断');
  }
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}
function isTodo(value: unknown): value is Todo {
  if (!value || typeof value !== 'object') return false;
  const todo = value as Record<string, unknown>;
  return (
    isCount(todo.id) &&
    todo.id > 0 &&
    typeof todo.text === 'string' &&
    todo.text.trim() !== '' &&
    typeof todo.completed === 'boolean'
  );
}

export async function fetchTodos(filter: Filter, signal: AbortSignal) {
  const path = '/api/todos' + (filter === 'all' ? '' : '?filter=' + filter);
  const data = await request(path, { signal });
  if (!Array.isArray(data) || !data.every(isTodo)) {
    throw new Error('业务数据异常，待办格式不正确');
  }
  if (new Set(data.map((t) => t.id)).size !== data.length) {
    throw new Error('业务数据异常，任务编号重复');
  }
  return data;
}

export async function fetchStats(signal: AbortSignal): Promise<Stats> {
  const data = await request('/api/stats', { signal });
  if (data && typeof data === 'object' && 'total' in data && 'completed' in data) {
    const { total, completed } = data;
    if (isCount(total) && isCount(completed) && total >= completed) return { total, completed };
  }
  throw new Error('业务数据异常，统计格式不正确');
}

export async function saveTodo(body: Todo | { text: string }, signal: AbortSignal, key?: string) {
  const update = 'id' in body;
  const data = await request(update ? '/api/todos/' + body.id : '/api/todos', {
    method: update ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json', ...(key ? { 'Idempotency-Key': key } : {}) },
    body: JSON.stringify(body),
    signal,
  });
  if (!isTodo(data) || (update && data.id !== body.id))
    throw new Error('业务数据异常，保存结果无效');
  return data;
}
export function deleteTodo(id: number, signal: AbortSignal) {
  return request('/api/todos/' + id, { method: 'DELETE', signal });
}
