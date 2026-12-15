// 只有静态托管模式需要注册 Mock Worker。首个 GET 等待当前标签页受控。
async function connect() {
  if (import.meta.env.MODE !== 'pages' || import.meta.env.VITE_API_URL !== '/web-todo') return;
  const worker = navigator.serviceWorker;
  if (!worker) throw new Error('请使用支持 Service Worker 的 HTTPS 浏览器');
  await worker.register(import.meta.env.BASE_URL + 'mock-worker.js', { type: 'module' });
  if (worker.controller) return;
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Mock 服务启动超时')), 10000);
    worker.addEventListener(
      'controllerchange',
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true },
    );
  });
}

let ready: Promise<void> | undefined;
export function ensureMock() {
  return (ready ??= connect().catch((e: unknown) => {
    ready = undefined;
    throw e;
  }));
}
