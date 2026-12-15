import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom';
import { useTheme } from './context/ThemeContext';
import ThemeToggle from './components/ThemeToggle';
import HomePage from './pages/HomePage';
import TodoPage from './pages/TodoPage';
import ArchivePage from './pages/ArchivePage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  const { theme } = useTheme();
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <div className="app-shell" data-theme={theme}>
        <header className="site-bar">
          <div className="site-bar-inner">
            <nav aria-label="主导航">
              <NavLink to="/" end>
                首页
              </NavLink>
              <NavLink to="/todos" end>
                学习待办
              </NavLink>
              <NavLink to="/archive" end>
                归档演示
              </NavLink>
            </nav>
            <ThemeToggle />
          </div>
        </header>
        <main className="resume">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/todos" element={<TodoPage />} />
            <Route path="/archive" element={<ArchivePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
