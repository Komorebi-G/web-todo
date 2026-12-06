# Web Todo V4.0 RC · W13

基于 W12 的 React + TypeScript 工程。首页保留个人简历，学习待办移到独立地址。使用 Node.js 22 或 24 和 npm。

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
| `/lab/missing` 等未知地址 | NotFoundPage | 显示当前路径，可返回首页 |

路由、主导航和公共布局在 `src/App.tsx`。入口沿用 W12 的 ThemeProvider，主题跨页保留，整页刷新回到浅色。TodoPage 挂载时读取 `todos`，复用 W12 的更新函数、表单、列表与单项组件。筛选、输入和编辑草稿留在页面内。单页应用部署到静态服务器时，页面地址需要回退到 `index.html`。

`tests/` 保留 27 项业务和存储测试。`review/` 保留 W12 的独立持久化审查示例。
