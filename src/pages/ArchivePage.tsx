import TodoForm from '../components/TodoForm';
import TodoList from '../components/TodoList';
import { useTodos } from '../hooks/useTodos';

export default function ArchivePage() {
  const { todos, addTodo, toggleTodo, removeTodo, editTodo } = useTodos();

  return (
    <section className="todo-panel" aria-labelledby="archive-title">
      <div className="todo-heading">
        <h1 id="archive-title">归档演示</h1>
      </div>
      <p className="meta">此页的任务保存在内存，离开页面后清空。</p>
      <TodoForm onAdd={addTodo} />
      <TodoList todos={todos} onToggle={toggleTodo} onDelete={removeTodo} onEdit={editTodo} />
      {todos.length === 0 && <p className="meta">还没有演示任务。</p>}
    </section>
  );
}
