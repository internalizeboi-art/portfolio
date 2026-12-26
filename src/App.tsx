import { useEffect, useLayoutEffect, useRef, useState } from "react";
import ShaderCanvas from "./ShaderCanvas";
import Portfolio from "./Portfolio";

const references = [
  ["Emissive Ikura", "amagitakayosi", "lflGRS", "氛围与文字色散"],
  ["iridescent fibers", "evesira / markg85", "tffSDr", "背景光纤与计算优化"],
];

export default function App() {
  const hero = useRef<HTMLDivElement>(null);
  const [inHero, setInHero] = useState(true);
  const [dark, setDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useLayoutEffect(() => {
    // The initial fragment can arrive before React has mounted its target.
    if (window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    }
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInHero(entry.intersectionRatio > .55), { threshold: [.55] });
    if (hero.current) observer.observe(hero.current);
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const changeScheme = () => setDark(scheme.matches);
    const changeMotion = () => setPaused(motion.matches);
    scheme.addEventListener("change", changeScheme);
    motion.addEventListener("change", changeMotion);
    return () => {
      observer.disconnect();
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
    <main id="top" data-hero-visible={inHero}>
      <ShaderCanvas layer="fibers" dark={dark} paused={paused || !inHero} className="fiber-background" />
      <a className="skip-link" href="#work">跳到作品区域</a>
      <header className="site-header page-width">
        <a className="wordmark" href="#top" aria-label="internalize.cn，回到首页">
          <img src="./favicon.svg?v=2" alt="" width="34" height="34" />
          internalize<span>.cn</span>
        </a>
        <nav aria-label="主导航">
          <a href="#work">作品</a>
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
        <div ref={hero} className="hero-art">
          <ShaderCanvas {...shaderSettings} className="hero-shader" fallback={<span className="hero-fallback">INTERNALIZE</span>} />
          <span className="sr-only">INTERNALIZE 字母延展、色散与实心描边切换的动态主视觉</span>
        </div>
        <div className="hero-caption page-width">
          <div className="hero-identity">
            <h1 id="hero-title">吕茂淞</h1>
            <p lang="en">Full-stack Developer</p>
          </div>
          <div className="hero-focus">
            <p>我做游戏，也写工具。</p>
            <p>手感不对的时候，模型和代码一起改。</p>
          </div>
          <a className="work-link" href="#work"><span>查看作品</span><span aria-hidden="true">↓</span></a>
        </div>
      </section>

      <Portfolio />

      <section id="contact" className="contact page-width" aria-labelledby="contact-title">
        <div className="contact-copy">
          <h2 id="contact-title">一起做点什么？</h2>
          <a className="email-link" href="mailto:2630466370@qq.com">2630466370@qq.com <span aria-hidden="true">↗</span></a>
        </div>
        <a className="top-link" href="#top">回到顶部 <span aria-hidden="true">↑</span></a>
      </section>

      <footer className="site-footer page-width">
        <div className="footer-line"><span>吕茂淞</span><span>© 2026 internalize.cn</span></div>
        <details className="credits">
          <summary>视觉参考与致谢</summary>
          <p>文字动效改编自 Emissive Ikura，背景光纤改编自 iridescent fibers。</p>
          <ul>{references.map(([title, author, id, use]) => (
            <li key={id}><a href={`https://www.shadertoy.com/view/${id}`} target="_blank" rel="noreferrer">{title}</a><span>{author} / {use}</span></li>
          ))}</ul>
          <a className="source-link" href="https://github.com/internalizeboi-art/portfolio/blob/main/SHADER_CREDITS.md" target="_blank" rel="noreferrer">源码与使用说明 ↗</a>
        </details>
      </footer>
    </main>
  );
}
