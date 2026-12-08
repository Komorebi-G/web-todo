import { useState } from 'react';
import { addTodo, deleteTodo, editTodo, toggleTodo } from '../todo';
import type { Todo } from '../todo';

export function useTodos(initialTodos: readonly Todo[] = []) {
  const [todos, setTodos] = useState(initialTodos);

  function handleAdd(text: string) {
    setTodos((previous) => addTodo(previous, text));
  }

  function handleToggle(id: number) {
    setTodos((previous) => toggleTodo(previous, id));
  }

  function handleRemove(id: number) {
    setTodos((previous) => deleteTodo(previous, id));
  }

  function handleEdit(id: number, text: string) {
    setTodos((previous) => editTodo(previous, id, text));
  }

  return {
    todos,
    addTodo: handleAdd,
    toggleTodo: handleToggle,
    removeTodo: handleRemove,
    editTodo: handleEdit,
  };
}
