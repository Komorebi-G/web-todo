import { useCallback, useState } from 'react';
import { addTodo, deleteTodo, editTodo, toggleTodo } from '../todo';
import type { Todo } from '../todo';

export function useArchive(initialTodos: readonly Todo[] = []) {
  const [todos, setTodos] = useState(initialTodos);

  const handleAdd = useCallback((text: string) => {
    setTodos((previous) => addTodo(previous, text));
  }, []);

  const handleToggle = useCallback((id: number) => {
    setTodos((previous) => toggleTodo(previous, id));
  }, []);

  const handleRemove = useCallback((id: number) => {
    setTodos((previous) => deleteTodo(previous, id));
  }, []);

  const handleEdit = useCallback((id: number, text: string) => {
    setTodos((previous) => editTodo(previous, id, text));
  }, []);

  return {
    todos,
    addTodo: handleAdd,
    toggleTodo: handleToggle,
    removeTodo: handleRemove,
    editTodo: handleEdit,
  };
}
