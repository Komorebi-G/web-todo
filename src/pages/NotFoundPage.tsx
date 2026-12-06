import { Link, useLocation } from 'react-router-dom';

export default function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <section className="missing-page">
      <h1>404 · 页面未找到</h1>
      <p>
        当前地址 <code>{pathname}</code> 没有对应的页面。
      </p>
      <Link to="/">返回首页</Link>
    </section>
  );
}
