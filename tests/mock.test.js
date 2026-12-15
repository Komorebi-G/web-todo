import { expect, it } from 'vitest';
import { initState, respond } from '../public/mock-api.js';
it('同一键重放返回同一条，换内容冲突，换键仍可有意新建', async () => {
  const state = initState([]);
  const post = (key, text) =>
    respond(
      new Request('http://localhost/api/todos', {
        method: 'POST',
        headers: { 'Idempotency-Key': key },
        body: JSON.stringify({ text }),
      }),
      state,
    );
  const a = await post('a', '测试');
  const b = await post('a', '测试');
  expect(a.status).toBe(201);
  expect(b.status).toBe(200);
  expect(await b.json()).toEqual(await a.json());
  expect((await post('a', '修改')).status).toBe(409);
  expect(state.todos).toHaveLength(1);
  await post('b', '测试');
  expect(state.todos).toHaveLength(2);
});
