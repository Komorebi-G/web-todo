# Web Todo V4.0 · W12

在 W11 的 React 工程上完成 Context 明暗主题与安全持久化。保留个人简历和任务增删改、完成往返、筛选、空白拦截、取消编辑及旧 UUID 迁移。

## 运行

```sh
npm ci
npm run dev
npm run lint
npm run format:check
npm run test
npm run build
```

生产构建保持 `tsc --noEmit && vite build`，TypeScript strict；测试入口为 `vitest run`。运行 Vite 后打开终端显示的地址。

## 本周实现

- `src/context/ThemeContext.tsx`：Provider 管理 `light | dark` 和 `setTheme`，`useTheme` 通过 `useContext` 消费，缺 Provider 时明确报错。
- `AppShell`、`ThemeToggle`、`TodoItem` 均消费主题。简历内容由原 HTML 移至 AppShell，整页共用 CSS 变量；切换不改任务、不触发任务存储写入。主题默认 light，本周仅持久化任务。
- `TodoApp` 使用惰性初始化取得恢复结果，再以 `loaded.todos` 初始化任务 State；只用一个依赖 `[todos]` 的 Effect 写入。
- `storage.ts` 在 try 内读取及解析，以 `Array.isArray` 和原有字段检查恢复有效任务；写入失败提示“本次更改未保存”，内存操作仍可进行。
- 主键为本周模板要求的 `todos`。仅在它不存在时读取 `web-w07-todos`，由正常写入 Effect 保存到新键，不删除旧键。新键明确为 `[]` 时不会复活旧任务。非法 JSON、非数组或读取失败时回退空列表并提示，随后尝试保存当前状态。

## 验证与审查

保留 W11 的 20 项用例，新增 7 项覆盖新旧键优先级、只读初始化、重复写入、迁移及 localStorage getter 异常，共 27 项通过；lint、格式、类型检查和构建通过。实际 Windows Edge 验证了明暗切换、增删改、筛选、刷新恢复、非法数据、存储写入异常和旧键迁移。390px 是浏览器窄视口检查。

`review/persistence-original.txt` 保留教师原始靶子，`review/persistence-prompt.txt` 是本轮生成与核对约束。`review/original.html` 是独立复现入口，正式应用不导入它；它会覆盖本地测试数据，请仅用于临时测试来源。

在运行中的 Vite 地址下，访问 `/review/original.html` 可复现 StrictMode 下的双 Effect 问题；加 `?mode=plain` 可对照普通挂载。预置 `todos` 为 `[{"id":1,"text":"测试任务","completed":false}]` 后再打开。普通挂载曾短暂写入空数组后恢复；本次 StrictMode 开发模式最终变成空数组。修复版 `/` 的初始化器只读，首次 Effect 即写入恢复后的任务，重复执行也不丢失该任务。同步 getItem/setItem 没有需要清理的订阅或定时器。
