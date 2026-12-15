import type { Todo } from '../todo';
import TodoItem from './TodoItem';

export interface TodoListProps {
  todos: readonly Todo[];
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (id: number, text: string) => void | Promise<boolean>;
  pending?: ReadonlySet<number | 'add'>;
  errors?: ReadonlyMap<number | 'add', string>;
}

export default function TodoList({
  todos,
  onToggle,
  onDelete,
  onEdit,
  pending,
  errors,
}: TodoListProps) {
  return (
    <ul id="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          busy={pending?.has(todo.id)}
          failure={errors?.get(todo.id)}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
}
