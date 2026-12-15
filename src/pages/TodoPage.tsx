import { useSearchParams } from 'react-router-dom';
import type { Filter } from '../api/todos';
import TodoForm from '../components/TodoForm';
import TodoList from '../components/TodoList';
import { useStats } from '../hooks/useStats';
import { useTodos } from '../hooks/useTodos';

const filters: { value: Filter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '未完成' },
  { value: 'completed', label: '已完成' },
];

function Progress({ stats }: { stats: ReturnType<typeof useStats> }) {
  if (stats.error)
    return (
      <div className="request-error" role="alert">
        统计暂不可用 · {stats.error}
        <button type="button" onClick={stats.retry}>
          重试统计
        </button>
      </div>
    );
  if (stats.loading || !stats.data)
    return (
      <span className="meta" role="status">
        正在读取统计…
      </span>
    );
  const { completed, total } = stats.data;
  return (
    <div className="stats">
      <progress value={completed} max={total || 1} aria-label="总体完成进度" />
      <span>
        已完成 {completed} / {total} 项
      </span>
    </div>
  );
}

export default function TodoPage() {
  const [params, setParams] = useSearchParams();
  const filter = filters.find((f) => f.value === params.get('filter')) ?? filters[0];
  const stats = useStats();
  const { list, todos, pending, errors, addTodo, toggleTodo, removeTodo, editTodo } = useTodos(
    filter.value,
    stats.retry,
  );

  return (
    <section className="todo-panel study" aria-labelledby="todo-title">
      <div className="todo-heading">
        <h1 id="todo-title">学习待办</h1>
        <Progress stats={stats} />
      </div>
      <TodoForm onAdd={addTodo} submitting={pending.has('add')} failure={errors.get('add')} />
      <div className="todo-summary">
        <div id="todo-filters" role="group" aria-label="筛选待办">
          {filters.map(({ value, label }) => (
            <button
              key={value}
              className="filter-button"
              type="button"
              aria-pressed={filter.value === value}
              onClick={() => setParams(value === 'all' ? {} : { filter: value })}
            >
              {label}
            </button>
          ))}
        </div>
        {!list.loading && !list.error && <span className="meta">共 {todos.length} 项</span>}
      </div>
      {list.loading ? (
        <p className="loading" role="status">
          正在加载{filter.label}任务…
        </p>
      ) : list.error ? (
        <div className="request-error" role="alert">
          列表加载失败 · {list.error}
          <button type="button" onClick={list.retry}>
            重试列表
          </button>
        </div>
      ) : todos.length ? (
        <TodoList
          todos={todos}
          onToggle={toggleTodo}
          onDelete={removeTodo}
          onEdit={editTodo}
          pending={pending}
          errors={errors}
        />
      ) : (
        <p id="empty-state" className="meta">
          当前筛选下没有任务。
        </p>
      )}
    </section>
  );
}
