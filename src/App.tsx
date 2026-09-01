import TechnicalField from "./TechnicalField";

const practiceAreas = [
  {
    title: "DCC 自动化",
    tools: "Blender / Python",
    description: "把重复的资产流程变成可靠工具。",
  },
  {
    title: "实时角色材质",
    tools: "Unreal Engine / HLSL",
    description: "构建可控的角色表面与风格化表现。",
  },
  {
    title: "角色制作管线",
    tools: "MD / Blender / UE",
    description: "连接服装、模型与实时引擎。",
  },
];

export default function App() {
  return (
    <main id="top">
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="回到首页">
          internalize.cn
        </a>

        <nav aria-label="主导航">
          <a href="#practice">方向</a>
          <a href="mailto:2630466370@qq.com">联系</a>
        </nav>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="identity">吕茂淞 / Character Technical Artist</p>
          <h1 id="hero-title">
            角色技术，
            <span>落到制作。</span>
          </h1>
          <p className="hero-summary">DCC 自动化、实时材质、角色管线。</p>
          <a className="hero-contact" href="mailto:2630466370@qq.com">
            联系我
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="visual-stage" aria-label="DCC 到实时引擎的角色制作流程示意">
          <TechnicalField />
          <div className="stage-caption" aria-hidden="true">
            <span>Character systems</span>
            <span>DCC to realtime</span>
          </div>
        </div>
      </section>

      <section className="practice" id="practice" aria-labelledby="practice-title">
        <div className="practice-heading">
          <p>实践方向</p>
          <h2 id="practice-title">工具、材质、管线。</h2>
        </div>

        <div className="practice-list">
          {practiceAreas.map((area) => (
            <article className="practice-row" key={area.title}>
              <h3>{area.title}</h3>
              <p>{area.description}</p>
              <span>{area.tools}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="contact" id="contact" aria-labelledby="contact-title">
        <p>校招 / 实习</p>
        <h2 id="contact-title">聊聊角色技术。</h2>
        <a href="mailto:2630466370@qq.com">2630466370@qq.com</a>
      </section>

      <footer>
        <span>吕茂淞</span>
        <span>© 2026</span>
      </footer>
    </main>
  );
}
