import { useRef, useState } from 'react';
import type { FormEvent } from 'react';

export interface TodoFormProps {
  onAdd: (text: string) => void | Promise<boolean>;
  submitting?: boolean;
  failure?: string;
}

export default function TodoForm({ onAdd, submitting = false, failure = '' }: TodoFormProps) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (!text.trim()) {
      setError('请先输入待办内容，不能只填空格。');
      inputRef.current?.focus();
      return;
    }
    setError('');
    if ((await onAdd(text.trim())) === false) return;
    setText('');
    inputRef.current?.focus();
  }

  return (
    <form id="todo-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="todo-input">下一件准备做的事</label>
      <div className="todo-entry">
        <input
          ref={inputRef}
          id="todo-input"
          type="text"
          value={text}
          readOnly={submitting}
          maxLength={200}
          onChange={(event) => setText(event.target.value)}
          placeholder="例如：整理本周错题"
          aria-describedby="todo-message"
          aria-invalid={error ? true : undefined}
          autoComplete="off"
        />
        <button type="submit" disabled={submitting}>
          {submitting ? '提交中…' : '添加'}
        </button>
      </div>
      <p id="todo-message" role="status" aria-live="polite">
        {error || (failure && '添加失败 · ' + failure + '，可再次提交')}
      </p>
    </form>
  );
}
