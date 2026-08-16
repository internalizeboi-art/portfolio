const focusAreas = [
  {
    title: "DCC 工具开发",
    description: "围绕角色资产制作中的重复流程，设计更稳定、更清楚的 Blender 工具。",
  },
  {
    title: "实时角色材质",
    description: "研究 Unreal Engine 中的角色表现、材质结构与可控渲染方案。",
  },
  {
    title: "角色生产管线",
    description: "连接服装、模型、动画和引擎环节，让资产更顺畅地进入实时环境。",
  },
];

export default function App() {
  return (
    <main id="top">
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="返回首页">
          LMS
        </a>

        <nav aria-label="主导航">
          <a href="#about">简介</a>
          <a href="#focus">方向</a>
          <a href="#work">作品</a>
          <a className="nav-contact" href="#contact">联系</a>
        </nav>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-main">
          <p className="eyebrow">Character Technical Artist</p>
          <h1 id="hero-title">吕茂淞</h1>
          <p className="hero-intro">
            人物技术美术方向，关注 DCC 工具、角色管线与实时材质。
          </p>
          <a className="primary-action" href="mailto:2630466370@qq.com">
            联系我
          </a>
        </div>

        <div className="hero-signature" aria-hidden="true">
          <span>技术</span>
          <span>美术</span>
        </div>
      </section>

      <section className="intro-section" id="about" aria-labelledby="about-title">
        <p className="section-label">关于</p>
        <div className="intro-copy">
          <h2 id="about-title">把重复流程做成工具，把视觉目标落进引擎。</h2>
          <p>
            我正在建立一套面向人物技术美术岗位的完整作品集。这个网站先作为清晰、稳定的展示框架，后续内容会逐项整理并发布。
          </p>
        </div>
      </section>

      <section className="focus-section" id="focus" aria-labelledby="focus-title">
        <div className="focus-heading">
          <p className="section-label">当前方向</p>
          <h2 id="focus-title">三个持续深入的领域</h2>
        </div>

        <div className="focus-list">
          {focusAreas.map((area) => (
            <article className="focus-item" key={area.title}>
              <h3>{area.title}</h3>
              <p>{area.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="work-placeholder" id="work" aria-labelledby="work-title">
        <div>
          <p className="section-label">作品</p>
          <h2 id="work-title">内容正在整理</h2>
        </div>
        <p>
          后续将加入项目视频、技术拆解与验证过程。当前版本不展示未完成的内容。
        </p>
      </section>

      <footer id="contact">
        <div className="footer-message">
          <p className="section-label">联系</p>
          <h2>如果你想聊聊人物技术美术，欢迎来信。</h2>
        </div>

        <a className="email-link" href="mailto:2630466370@qq.com">
          2630466370@qq.com
        </a>

        <div className="footer-meta">
          <span>吕茂淞</span>
          <span>Character Technical Artist</span>
          <span>2026</span>
        </div>
      </footer>
    </main>
  );
}
