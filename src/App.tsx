import TechnicalField from "./TechnicalField";

const focusAreas = [
  {
    title: "DCC 工具开发",
    description: "把重复的网格、UV 与资产整理流程，转化为稳定、可检查的 Blender 工具。",
    detail: "Blender / Python / bpy",
  },
  {
    title: "实时角色材质",
    description: "围绕角色表面、轮廓与风格化光照，建立可调、可复用的 Unreal Engine 材质结构。",
    detail: "Unreal Engine / Materials",
  },
  {
    title: "角色生产管线",
    description: "连接服装、模型、动画和引擎环节，让制作判断和资产变化都能被追踪。",
    detail: "MD / Blender / Unreal Engine",
  },
];

export default function App() {
  return (
    <main id="top">
      <header className="floating-nav">
        <a className="wordmark" href="#top">
          LMS<sup>TM</sup>
        </a>

        <nav aria-label="主导航">
          <a href="#about">简介</a>
          <a href="#focus">方向</a>
          <a href="#work">作品</a>
        </nav>

        <a className="nav-contact" href="mailto:2630466370@qq.com">联系</a>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <TechnicalField />

        <div className="hero-content">
          <p className="eyebrow">吕茂淞 / Character Technical Artist</p>
          <h1 id="hero-title">
            <span>为实时角色构建</span>
            <span>工具、材质与<span className="hero-tail">管线。</span></span>
          </h1>
          <p className="hero-intro">
            把重复制作流程整理为可验证、可复用的解决方案。
          </p>
          <div className="hero-actions">
            <a className="primary-action" href="#focus">了解方向</a>
            <a className="text-action" href="mailto:2630466370@qq.com">联系</a>
          </div>
        </div>
      </section>

      <section className="manifesto" id="about" aria-labelledby="about-title">
        <h2 id="about-title">
          好的技术美术工具不只加快操作，也让判断、失败路径与验证方式被保留下来。
        </h2>
        <p>
          我关注人物资产在 DCC 与实时引擎之间的流动。目标不是堆叠功能，而是把模糊问题拆成清晰、可靠的制作系统。
        </p>
      </section>

      <section className="focus-section" id="focus" aria-labelledby="focus-title">
        <div className="focus-heading">
          <p className="section-label">In practice</p>
          <h2 id="focus-title">目前持续深入的<span className="focus-tail">三个方向</span></h2>
          <p>从角色制作现场出发，处理工具、材质和流程之间真正发生的问题。</p>
        </div>

        <div className="focus-island">
          {focusAreas.map((area) => (
            <article className="focus-item" key={area.title}>
              <div>
                <p className="focus-detail">{area.detail}</p>
                <h3>{area.title}</h3>
              </div>
              <p>{area.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="work-placeholder" id="work" aria-labelledby="work-title">
        <div className="work-copy">
          <h2 id="work-title">案例正在整理</h2>
          <p>
            后续会加入项目视频、问题拆解、技术机制与验证过程。当前版本不展示未完成内容。
          </p>
        </div>
        <div className="work-status" aria-hidden="true">
          <span>Selected work</span>
          <span>Coming soon</span>
        </div>
      </section>

      <footer id="contact">
        <div className="footer-message">
          <h2>想聊聊人物技术美术？</h2>
          <p>欢迎通过邮箱联系我。</p>
          <a className="email-link" href="mailto:2630466370@qq.com">
            2630466370@qq.com
          </a>
        </div>

        <div className="footer-meta">
          <span>吕茂淞</span>
          <span>Character Technical Artist</span>
          <span>2026</span>
        </div>
      </footer>
    </main>
  );
}
