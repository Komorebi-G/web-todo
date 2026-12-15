import { afterEach, expect, it, vi } from 'vitest';
import { fetchTodos, fetchStats, deleteTodo, messageOf, saveTodo } from '../src/api/todos';

const signal = new AbortController().signal;
const task = { id: 1, text: '复习', completed: false };
const mockFetch = (res: Response) => vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res));
afterEach(() => {
  vi.unstubAllGlobals();
});

it('GET 携带筛选条件和 signal', async () => {
  mockFetch(Response.json([task]));
  await expect(fetchTodos('active', signal)).resolves.toEqual([task]);
  expect(fetch).toHaveBeenCalledWith('/api/todos?filter=active', { signal });
});
it('网络失败和未知异常分别提示', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
  await expect(fetchTodos('all', signal)).rejects.toThrow('网络异常');
  expect(messageOf('oops')).toBe('请求异常，请重试');
});
it.each([404, 500])('HTTP %s 在解析错误页之前处理', async (status) => {
  mockFetch(new Response('<html>error</html>', { status }));
  await expect(fetchTodos('all', signal)).rejects.toThrow('HTTP ' + status);
});
it('200 HTML 属于解析错误', async () => {
  mockFetch(new Response('<html>app</html>'));
  await expect(fetchTodos('all', signal)).rejects.toThrow('解析失败');
});
it.each([
  { data: { message: 'fail' } },
  { data: [null] },
  { data: [{ ...task, completed: 'false' }] },
  { data: [task, task] },
  { data: [{ ...task, id: 0 }] },
])('拒绝业务数据 $data', async ({ data }) => {
  mockFetch(Response.json(data));
  await expect(fetchTodos('all', signal)).rejects.toThrow('业务数据异常');
});
it('统计完成数不能超过总数', async () => {
  mockFetch(Response.json({ total: 1, completed: 2 }));
  await expect(fetchStats(signal)).rejects.toThrow('统计格式');
});
it('取消保留原始 AbortError', async () => {
  const ctrl = new AbortController();
  ctrl.abort();
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(ctrl.signal.reason));
  await expect(fetchTodos('all', ctrl.signal)).rejects.toBe(ctrl.signal.reason);
});
it('DELETE 204 跳过解析', async () => {
  mockFetch(new Response(null, { status: 204 }));
  await expect(deleteTodo(1, signal)).resolves.toBeUndefined();
});
it('POST 发送幂等键，PUT 校验返回编号', async () => {
  mockFetch(Response.json(task, { status: 201 }));
  await saveTodo({ text: task.text }, signal, 'k1');
  expect(fetch).toHaveBeenCalledWith(
    '/api/todos',
    expect.objectContaining({
      method: 'POST',
      headers: expect.objectContaining({ 'Idempotency-Key': 'k1' }),
    }),
  );
  mockFetch(Response.json({ ...task, id: 2 }));
  await expect(saveTodo(task, signal)).rejects.toThrow('保存结果无效');
});
