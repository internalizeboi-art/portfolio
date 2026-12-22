import { useEffect, useState } from "react";
import ShaderCanvas from "./ShaderCanvas";

const references = [
  ["Emissive Ikura", "amagitakayosi", "lflGRS", "氛围与文字色散"],
  ["iridescent fibers", "evesira / markg85", "tffSDr", "虹彩细线与计算优化"],
  ["up in the cloud sea", "mdb", "Ndc3zl", "分层云海与色阶"],
  ["happy bouncing variation 1", "leon", "ftGXR1", "弹跳与挤压形变"],
];

export default function App() {
  const [dark, setDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [bounce, setBounce] = useState(0);

  useEffect(() => {
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const changeScheme = () => setDark(scheme.matches);
    const changeMotion = () => setPaused(motion.matches);
    scheme.addEventListener("change", changeScheme);
    motion.addEventListener("change", changeMotion);
    return () => {
      scheme.removeEventListener("change", changeScheme);
      motion.removeEventListener("change", changeMotion);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.dataset.motion = paused ? "paused" : "playing";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#111311" : "#f2f3ef");
  }, [dark, paused]);

  const shaderSettings = { dark, paused };

  return (
    <main id="top">
      <a className="skip-link" href="#work">跳到作品区域</a>
      <header className="site-header page-width">
        <a className="wordmark" href="#top" aria-label="internalize.cn，回到首页">internalize<span>.cn</span></a>
        <nav aria-label="主导航">
          <a href="#work">作品</a>
          <a href="#practice">方向</a>
          <a href="#contact">联系</a>
          <a href="https://linksourcegames.com/" target="_blank" rel="noopener noreferrer" className="studio-link" title="LINK SOURCE STUDIO" aria-label="工作室官网 LINK SOURCE STUDIO（在新标签页打开）">工作室 <span aria-hidden="true">↗</span></a>
        </nav>
        <div className="display-controls">
          <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused} aria-label={paused ? "播放动效" : "暂停动效"}>
            <span aria-hidden="true" className={paused ? "play-symbol" : "pause-symbol"} />
            <span className="control-label">{paused ? "播放" : "暂停"}</span>
          </button>
          <button type="button" onClick={() => setDark(!dark)} aria-label={dark ? "切换为浅色" : "切换为深色"}>
            <span className="theme-symbol" aria-hidden="true" />
            <span className="control-label">{dark ? "浅色" : "深色"}</span>
          </button>
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-art page-width">
          <ShaderCanvas variant="hero" {...shaderSettings} className="hero-shader" fallback={<span className="hero-fallback">INTERNALIZE</span>} />
          <span className="sr-only">INTERNALIZE 字母延展、色散与实心描边切换的动态主视觉</span>
        </div>
        <div className="hero-caption page-width">
          <div className="hero-identity">
            <h1 id="hero-title">吕茂淞</h1>
            <p lang="en">Character Technical Artist</p>
          </div>
          <div className="hero-focus">
            <p>角色技术，落到制作。</p>
            <p>DCC 自动化、实时材质、角色管线。</p>
          </div>
          <a className="work-link" href="#work"><span>查看作品</span><span aria-hidden="true">↓</span></a>
        </div>
      </section>

      <section id="work" className="work-section page-width" aria-labelledby="work-title">
        <div className="section-heading">
          <h2 id="work-title">作品</h2>
          <p>内容正在整理，先为它们留一个位置。</p>
        </div>
        <div className="work-grid">
          <article className="work-slot work-slot-wide">
            <div className="slot-visual fiber-visual">
              <ShaderCanvas variant="fibers" {...shaderSettings} />
              <span className="slot-watermark" aria-hidden="true">work in<br />progress.</span>
            </div>
            <div className="slot-caption">
              <h3>工具与流程</h3>
              <span>项目内容预留</span>
            </div>
          </article>
          <article className="work-slot work-slot-small">
            <div className="slot-visual cloud-visual">
              <ShaderCanvas variant="clouds" {...shaderSettings} />
            </div>
            <div className="slot-caption">
              <h3>角色与材质</h3>
              <span>项目内容预留</span>
            </div>
          </article>
        </div>
      </section>

      <section id="practice" className="practice page-width" aria-labelledby="practice-title">
        <h2 id="practice-title">实践方向</h2>
        <div className="practice-list">
          <div><h3>DCC 自动化</h3><p>Blender / Python</p></div>
          <div><h3>实时角色材质</h3><p>Unreal Engine / HLSL</p></div>
          <div><h3>角色制作管线</h3><p>MD / Blender / UE</p></div>
        </div>
      </section>

      <section id="contact" className="contact page-width" aria-labelledby="contact-title">
        <div className="contact-copy">
          <p>校招 / 实习</p>
          <h2 id="contact-title">聊聊角色技术。</h2>
          <a className="email-link" href="mailto:2630466370@qq.com">2630466370@qq.com <span aria-hidden="true">↗</span></a>
        </div>
        <button className="mascot" type="button" onClick={() => setBounce(bounce + 1)} aria-label="让小家伙跳一下" disabled={paused}>
          <ShaderCanvas variant="bounce" {...shaderSettings} impulse={bounce} />
          <span>{paused ? "休息一下" : "戳一下"}</span>
        </button>
      </section>

      <footer className="site-footer page-width">
        <div className="footer-line"><span>吕茂淞</span><span>© 2026 internalize.cn</span></div>
        <details className="credits">
          <summary>视觉参考与致谢</summary>
          <p>首页文字移植自 Emissive Ikura 的着色器。光纤效果包含原作与评论区优化思路的改编。</p>
          <ul>{references.map(([title, author, id, use]) => (
            <li key={id}><a href={`https://www.shadertoy.com/view/${id}`} target="_blank" rel="noreferrer">{title}</a><span>{author} / {use}</span></li>
          ))}</ul>
          <a className="source-link" href="https://github.com/internalizeboi-art/portfolio/blob/main/SHADER_CREDITS.md" target="_blank" rel="noreferrer">源码与使用说明 ↗</a>
        </details>
      </footer>
    </main>
  );
}
