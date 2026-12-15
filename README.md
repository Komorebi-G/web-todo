# Web Todo V5.0 · W15

[打开学习待办](https://komorebi-g.github.io/web-todo/todos/)

在 V4.0 的页面和组件上增加 Fetch 请求、取消、独立重试与防重复提交。首页、明暗主题和独立的归档演示仍保留。归档页用内存，离开页面即清空。

## 运行与检查

使用 Node.js 22 或 24。在项目根目录执行以下命令。

```sh
npm ci
npm run dev
```

在终端提示的地址后加上 `/todos`。本地开发与生产预览使用同源 HTTP Mock，数据保存在当前 Vite 服务进程中。重新启动服务恢复初始三条任务。

```sh
npm run lint
npm run typecheck
npm run format:check
npm test
npm run build
npm run preview
```

## 接口

| 请求 | 结果 |
| --- | --- |
| GET /api/todos | 任务数组，可加 ?filter=active 或 ?filter=completed |
| GET /api/stats | 全部任务的 total 和 completed |
| POST /api/todos | 提交 text 后返回 201 和新任务。同一个 Idempotency-Key 与相同文本重试，返回原结果 |
| PUT /api/todos/:id | 提交 text 和 completed 后返回完整任务 |
| DELETE /api/todos/:id | 成功返回 204，无响应体 |

`src/api/todos.ts` 区分网络、HTTP、解析和业务错误。两个 Hook 各自调用 useRequest，清理时取消旧请求。新增操作以 add 加锁，修改和删除按任务 ID 互斥。提交失败后保留输入，同一次操作以相同内容重试会复用请求键。Mock 只保存最近 100 个键，切页会丢弃表单里的重试键。

## 部署

`npm run build:pages` 生成发布到 GitHub Pages 的 dist 目录，发布分支为 gh-pages。Vite 的 base 和 BrowserRouter 的 basename 对应 /web-todo/。构建脚本给 todos、archive 生成入口副本，404.html 为未知前端路由提供 SPA 入口。

开发时 VITE_API_URL 为空，Vite 在页面回退之前接管 /api/。Pages 构建从 .env.pages 读取 /web-todo，所以完整接口路径为 /web-todo/api/todos 和 /web-todo/api/stats。它是公开的构建变量。更换真实后端时，指定对应的 API 站点基址并重新构建。

GitHub Pages 提供静态托管。用支持 Service Worker 的浏览器通过 HTTPS 打开待办页，首次加载会注册同目录的 mock-worker.js。它和本地 HTTP 服务使用相同的 public/mock-api.js，按浏览器在 Cache Storage 保存演示数据。首次直接访问未受 Worker 控制的静态 API 目录只能读取种子快照。独立 HTTP 客户端测试写入请使用本地服务。
