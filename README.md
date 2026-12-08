# Web Todo V4.0 · W14

在 W13 的 React + TypeScript 版本上抽出 `useTodos`，加入归档演示页，并优化待办项的重渲染。使用 Node.js 22 或 24 和 npm。

```sh
npm ci
npx tsc --noEmit
npm test
npm run build
npm run preview
```

按终端给出的地址打开生产预览。修改源码后重新构建，再刷新预览页。开发时可用 `npm run dev`，格式与静态检查分别用 `npm run format:check` 和 `npm run lint`。

| 地址 | 页面 | 核对方法 |
| --- | --- | --- |
| `/` | HomePage | 简历中的课程项目链接进入待办页 |
| `/todos` | TodoPage | 添加两项、勾选一项，切页再返回或刷新，检查文本与勾选状态 |
| `/archive` | ArchivePage | 待办页添加任务 A，归档页添加任务 B，检查两页列表各自独立 |
| `/lab/missing` 等未知地址 | NotFoundPage | 显示当前路径，可返回首页 |

两个页面各自调用 `useTodos`，复用操作函数、表单、列表和单项组件。TodoPage 负责 `todos` 的本地存储，切页返回或整页刷新后会恢复任务。ArchivePage 使用内存列表，离开该路由后清空。主题仍由入口的 ThemeProvider 管理，能跨路由切换。

用 `VITE_TRACE_TODO_RENDER=1 npm run dev` 打开待办项渲染日志。在列表已有任务时，输入草稿、改变筛选、勾选和提交，再查看控制台的 `[TodoItem render]` 行。开发环境的 StrictMode 会重复调用渲染函数，日志用于比较同一条件下的调用次数。

单页应用部署到静态服务器时，页面地址需要回退到 `index.html`。

`tests/` 保留 27 项业务和存储测试。`review/` 保留 W12 的独立持久化审查示例。
