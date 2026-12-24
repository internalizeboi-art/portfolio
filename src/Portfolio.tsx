import { useLayoutEffect, useRef, useState } from "react";
import { projects, type Frame, type Project } from "./projects";
import "./portfolio.css";

const folder = "./selected/";
const picture = (image: string, cover = false) => folder + image + (cover ? "-cover" : "") + ".webp";
const twoDigits = (n: number) => String(n).padStart(2, "0");

function ProjectCover({ image }: { image: string }) {
  const cover = picture(image, true);
  const width = image === "motion" || image === "vam" ? 1080 : 940;
  const candidates = [`${folder}${image}-small.webp 640w`, `${cover} ${width}w`];
  if (image === "temple") candidates.push(`${picture(image)} 1920w`);
  return (
    <span className="project-art">
      <img src={cover} alt="" loading="lazy" decoding="async"
        srcSet={candidates.join(", ")}
        sizes={image === "temple" ? "(max-width: 1480px) 92vw, 1350px" : "(max-width: 767px) 92vw, (max-width: 1480px) 44vw, 650px"} />
    </span>
  );
}

function Stormframe({ obscured }: { obscured: boolean }) {
  const player = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);
  const src = folder + "stormframe.mp4";

  useLayoutEffect(() => {
    if (obscured) player.current?.pause();
  }, [obscured]);

  function playTrailer() {
    const video = player.current;
    if (!video) return;
    setStarted(true);
    video.src = src;
    // Start inside the click so mobile browsers keep the user's play gesture.
    void video.play().catch(() => {
      if (video.error) setFailed(true);
    });
    requestAnimationFrame(() => video.focus({ preventScroll: true }));
  }

  return (
    <article className="feature" id="stormframe" aria-labelledby="stormframe-name">
      <div className="trailer">
        <h3 className={started ? "sr-only" : "trailer-title"} id="stormframe-name">STORMFRAME</h3>
        <video ref={player} playsInline controls preload="none" aria-label="STORMFRAME 团队宣传片"
          onError={() => setFailed(true)} hidden={!started} />
        {!started && (
          <button className="feature-cover" type="button" onClick={playTrailer}
            aria-label="播放宣传片 01:10 · STORMFRAME">
            <span className="play-symbol" aria-hidden="true" />
            播放宣传片
            <time dateTime="PT1M10S">01:10</time>
          </button>
        )}
        {failed && <a className="trailer-file" href={src}>单独打开宣传片 ↗</a>}
      </div>
    </article>
  );
}

function Movie({ frame }: { frame: Frame }) {
  const player = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const src = folder + frame.clip + ".mp4";

  useLayoutEffect(() => {
    const video = player.current!;
    // The viewer opened from a click. Don't wait for a full-playback buffer.
    video.src = src;
    void video.play().catch(() => {
      // A browser can require tapping its own play button.
      if (video.error) setFailed(true);
    });
    return () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [src]);

  return (
    <>
      <video ref={player} poster={picture(frame.image)} controls playsInline
        aria-label={frame.title} onError={() => setFailed(true)} />
      {failed && <a className="video-file" href={src}>在浏览器中单独打开视频 ↗</a>}
    </>
  );
}

function Comparison({ image, compare }: { image: string; compare: NonNullable<Frame["compare"]> }) {
  const [split, setSplit] = useState(50);
  const { before, after } = compare;
  return (
    <div className="comparison">
      <div className="compare-images">
        <img src={picture(image)} alt={after} />
        <img src={picture(compare.image)} alt={before} style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }} />
        <input type="range" value={split} min={0} max={100} step={1}
          aria-label={`拖动对比，左侧为${before}，右侧为${after}`}
          aria-valuetext={`${before} ${split}% ，${after} ${100 - split}%`}
          onChange={event => setSplit(event.currentTarget.valueAsNumber)}
        />
        <span className="divider" style={{ left: split + "%" }} aria-hidden="true">↔</span>
      </div>
      <div className="compare-links">
        <a href={picture(compare.image)} aria-label={"打开大图 · " + before} target="_blank" rel="noopener noreferrer">{before} ↗</a>
        <span>拖动对比</span>
        <a href={picture(image)} aria-label={"打开大图 · " + after} target="_blank" rel="noopener noreferrer">{after} ↗</a>
      </div>
    </div>
  );
}

function Viewer({ project, onClose }: { project: Project; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const still = useRef<HTMLAnchorElement>(null);
  const [page, setPage] = useState(0);
  const { slides, title, kind, role, description } = project;
  const frame = slides[page];
  const change = (direction: number) => setPage(i => (i + slides.length + direction) % slides.length);

  useLayoutEffect(() => {
    const image = still.current;
    if (!image) return;
    let start: Touch | null = null;
    const begin = (event: TouchEvent) => { start = event.touches.length === 1 ? event.touches[0] : null; };
    const horizontal = (finger: Touch, threshold: number) => {
      if (!start) return 0;
      const dx = finger.clientX - start.clientX;
      return Math.abs(dx) > Math.max(threshold, Math.abs(finger.clientY - start.clientY) * 1.5) ? dx : 0;
    };
    const move = (event: TouchEvent) => {
      // Only claim a horizontal swipe. Vertical scrolling and pinch zoom stay native.
      if (event.cancelable && event.touches.length === 1 && horizontal(event.touches[0], 6)) event.preventDefault();
    };
    const end = (event: TouchEvent) => {
      const dx = horizontal(event.changedTouches[0], 48);
      start = null;
      if (dx && !event.touches.length) change(dx < 0 ? 1 : -1);
    };
    image.addEventListener("touchstart", begin, { passive: true });
    image.addEventListener("touchmove", move, { passive: false });
    image.addEventListener("touchend", end);
    return () => {
      image.removeEventListener("touchstart", begin);
      image.removeEventListener("touchmove", move);
      image.removeEventListener("touchend", end);
    };
  }, [frame]);

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  useLayoutEffect(() => {
    dialog.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [page]);

  return (
    <dialog ref={dialog} className="viewer" aria-labelledby="project-name"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
      onKeyDown={event => {
        if (event.target instanceof HTMLVideoElement || event.target instanceof HTMLInputElement || event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key === "ArrowLeft") change(-1);
        if (event.key === "ArrowRight") change(1);
      }}
    >
      <div className="viewer-shell">
        <div className="viewer-bar">
          <h3 id="project-name">{title}</h3>
          <button type="button" className="close-project" aria-label="关闭项目" onClick={onClose}>×</button>
        </div>
        <div className="viewer-body">
          <div className="viewer-media">
            {frame.clip ? <Movie key={page} frame={frame} /> : frame.compare ? (
              <Comparison key={page} image={frame.image} compare={frame.compare} />
            ) : (
              <a ref={still} className="still" href={picture(frame.image)} target="_blank" rel="noopener noreferrer"
                aria-label={"打开大图 · " + frame.title}>
                <img src={picture(frame.image)} alt={frame.title} />
                <span>查看大图 ↗</span>
              </a>
            )}
          </div>
          <div className="story">
            <div className="story-info" aria-live="polite">
              <h4>{frame.title}</h4>
              <p>{frame.caption}</p>
            </div>
            <div className="story-role">
              <span>{kind}</span>
              <h4>{role}</h4>
              <p>{description}</p>
            </div>
          </div>
        </div>
        {slides.length > 1 && (
          <div className="slide-bar">
            <button type="button" aria-label="上一页" onClick={() => change(-1)}>←</button>
            <div className="slide-markers" role="group" aria-label="项目内容">
              {slides.map((item, i) => (
                <button key={i} title={item.title} type="button" aria-label={item.title}
                  aria-current={i === page ? "page" : undefined} onClick={() => setPage(i)}>
                  {item.clip ? <span className="play-symbol" aria-hidden="true" /> : twoDigits(i + 1)}
                </button>
              ))}
            </div>
            <span className="page-count">{twoDigits(page + 1)} / {twoDigits(slides.length)}</span>
            <button type="button" aria-label="下一页" onClick={() => change(1)}>→</button>
          </div>
        )}
      </div>
    </dialog>
  );
}

export default function Portfolio() {
  const [opened, setOpened] = useState<Project | null>(null);
  return (
    <section id="work" className="work-section page-width" aria-labelledby="work-title">
      <h2 className="work-heading" id="work-title">作品</h2>
      <Stormframe obscured={!!opened} />
      <div className="selected-grid">
        {projects.map((project) => (
          <article key={project.title} className={"project project-" + project.slides[0].image}>
            <h3>
              <button type="button" className="project-button" aria-haspopup="dialog" onClick={() => setOpened(project)}>
                <ProjectCover image={project.slides[0].image} />
                <span className="project-label">
                  <span className="project-name">{project.title}</span>
                  <span className="work-type">{project.kind}</span>
                  <span className="enter" aria-hidden="true">↗</span>
                </span>
              </button>
            </h3>
          </article>
        ))}
      </div>
      {opened && <Viewer project={opened} onClose={() => setOpened(null)} />}
    </section>
  );
}
