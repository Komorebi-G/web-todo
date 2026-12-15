// 同一份 Mock 合约用于 Vite HTTP 中间件和静态站点的 Service Worker。
export function initState(todos) {
  return { todos, nextId: Math.max(0, ...todos.map((t) => t.id)) + 1, receipts: [] };
}
export function stats(todos) {
  return { total: todos.length, completed: todos.filter((t) => t.completed).length };
}

const json = (data, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
const error = (status, message) => json({ message }, status);

function create(state, text, key) {
  const receipt = key && state.receipts.find((item) => item.key === key);
  if (receipt) {
    if (receipt.todo.text !== text) return error(409, '同一个请求键不能用于不同内容');
    return json(receipt.todo, 200);
  }
  const todo = { id: state.nextId++, text, completed: false };
  state.todos.push(todo);
  if (key) {
    state.receipts.push({ key, todo });
    if (state.receipts.length > 100) state.receipts.shift();
  }
  return json(todo, 201);
}

export async function respond(req, state) {
  const url = new URL(req.url);
  const path = url.pathname.split('/api/')[1]?.replace(/\/$/, '');
  const { method } = req;
  if (path === 'stats' && method === 'GET') return json(stats(state.todos));
  if (path === 'todos' && method === 'GET') {
    const filter = url.searchParams.get('filter') || 'all';
    if (filter === 'all') return json(state.todos);
    if (!['active', 'completed'].includes(filter)) return error(400, '筛选条件无效');
    return json(state.todos.filter((t) => t.completed === (filter === 'completed')));
  }
  const item = /^todos\/(\d+)$/.exec(path);
  if (!item && path !== 'todos') return error(404, '接口不存在');
  const index = item ? state.todos.findIndex((t) => t.id === Number(item[1])) : -1;
  if (item && index < 0) return error(404, '任务不存在');
  if (item && method === 'DELETE') {
    state.todos.splice(index, 1);
    return new Response(null, { status: 204 });
  }
  if (!(item ? method === 'PUT' : method === 'POST')) return error(405, '不支持该请求方法');
  const body = await req.json().catch(() => null);
  if (typeof body?.text !== 'string' || !body.text.trim() || body.text.length > 200)
    return error(400, '待办内容需为 1 至 200 字');
  const text = body.text.trim();
  if (!item) return create(state, text, req.headers.get('Idempotency-Key'));
  if (typeof body.completed !== 'boolean') return error(400, '完成状态无效');
  const updated = { ...state.todos[index], text, completed: body.completed };
  state.todos[index] = updated;
  return json(updated);
}
