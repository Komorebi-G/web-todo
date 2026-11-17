// Isolated reproduction of the teacher's target. Do not import in src/main.tsx.
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Todo } from '../src/todo';

function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  useEffect(() => {
    const saved = localStorage.getItem('todos');
    if (saved) setTodos(JSON.parse(saved));
  }, []);
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);
  return <main><h1>W12 原始双 Effect 复现</h1><p>此页只用于教师靶子对照。</p>
    <pre id="state">{JSON.stringify(todos)}</pre>
    <ul>{todos.map(todo => <li key={todo.id}>{todo.text}</li>)}</ul></main>;
}
const root = document.getElementById('root');
if (!root) throw new Error('Missing root');
const plain = new URLSearchParams(location.search).get('mode') === 'plain';
createRoot(root).render(plain ? <TodoApp /> : <StrictMode><TodoApp /></StrictMode>);
