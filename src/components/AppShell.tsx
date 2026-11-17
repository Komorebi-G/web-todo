import { useTheme } from '../context/ThemeContext';
import TodoApp from './TodoApp';

export default function AppShell() {
  const { theme } = useTheme();
  return (
    <div className="app-shell" data-theme={theme}>
      <main className="resume">
        <header className="profile">
          <h1>李本灏 · 个人简历</h1>
          <p>深圳大学 · 人工智能（卓越班） · 01班</p>
          <p className="meta">
            本科在读 ｜ 邮箱：<a href="mailto:123@qq.com">123@qq.com</a>
          </p>
        </header>
        <div className="resume-grid">
          <section className="resume-card">
            <h2>教育背景</h2>
            <p>深圳大学本科在读</p>
            <p>人工智能（卓越班）</p>
            <p className="meta">班级：01</p>
          </section>
          <section className="resume-card">
            <h2>专业技能</h2>
            <ul>
              <li>C、C++、Java、Python</li>
              <li>HTML 与 CSS 基础</li>
              <li>数据结构与算法</li>
            </ul>
          </section>
          <section className="resume-card project-card" id="course-project">
            <h2>课程项目</h2>
            <p>个人简历与商品卡片页面</p>
            <p>练习语义结构、布局与响应式。</p>
            <p>
              <a href="#course-project">查看项目</a>
            </p>
          </section>
          <section className="resume-card">
            <h2>编程练习</h2>
            <ul>
              <li>蓝桥杯全国总决赛金牌</li>
              <li>码蹄杯全国总决赛金牌</li>
              <li>ACM 校队在训</li>
            </ul>
          </section>
          <section className="resume-card">
            <h2>近期学习</h2>
            <p>HTML 内容组织与 CSS 盒模型</p>
            <p>Flex 与 Grid 布局</p>
            <p>窄屏阅读和长文字断行</p>
          </section>
          <section className="resume-card">
            <h2>联系方式</h2>
            <p>
              邮箱：<a href="mailto:123@qq.com">123@qq.com</a>
            </p>
            <p>科研论文项目负责人</p>
            <p className="meta">李本灏 · 深圳大学</p>
          </section>
        </div>
        <TodoApp />
      </main>
    </div>
  );
}
