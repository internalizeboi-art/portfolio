const toolkitPoints = [
  "3D_HIGH / 2D_HIGH / 2D_LOW 自动识别与 BVH UV 投射",
  "开放链、闭环及 M:N 缝边，自动匹配方向与循环偏移",
  "局部三角化、距离保护、事务回滚与侧壁条带 UV",
  "Blender 4.5 / 5.1 自动化回归验证",
];

const materialPoints = [
  "BaseColor 与 MSRE 的统一调节入口",
  "Burn / Dirty / Cold / Gold 等状态独立叠加与渐进切换",
  "Sauce 分区颜色、遮罩、高光与凹凸控制",
  "把罕见美术需求拆成可复用、可调试的母材质结构",
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="返回顶部">
          <span className="brand-mark">LMS</span>
          <span className="brand-name">吕茂淞</span>
        </a>
        <nav aria-label="主导航">
          <a href="#work">项目</a>
          <a href="#capabilities">能力</a>
          <a href="#about">关于</a>
          <a className="nav-cta" href="#contact">联系我</a>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span /> CHARACTER TECHNICAL ARTIST · 2027</p>
          <h1>
            让角色资产从
            <em>DCC 流程</em>
            顺利抵达实时引擎
          </h1>
          <p className="hero-intro">
            我是吕茂淞，人物技术美术方向。关注角色生产中的重复劳动、数据转换与实时表现，
            用 Blender 工具和 UE 材质把问题拆成可复用、可验证的方案。
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#work">查看精选项目</a>
            <a className="button secondary" href="#contact">获取简历</a>
          </div>
          <div className="hero-meta" aria-label="技术栈">
            <span>Blender / bpy</span><span>Unreal Engine 5</span><span>Marvelous Designer</span><span>Python</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="作品预览拼贴">
          <figure className="hero-main-shot">
            <img src="./media/pipeline-reel.png" alt="角色技术美术项目合集" />
            <figcaption><span>SELECTED WORK</span><b>Pipeline × Material</b></figcaption>
          </figure>
          <figure className="hero-float-shot">
            <img src="./media/shellfur.jpg" alt="UE Shell Fur 材质效果" />
            <figcaption>UE5 · SHELL FUR</figcaption>
          </figure>
          <div className="hero-index">01—05</div>
        </div>
      </section>

      <section className="section work-section" id="work">
        <div className="section-heading">
          <div><p className="eyebrow"><span /> SELECTED WORK</p><h2>精选项目</h2></div>
          <p>不是参数列表，而是问题、机制、结果与验证。</p>
        </div>

        <article className="feature feature-light">
          <div className="feature-media image-frame">
            <img src="./media/md-toolkit.png" alt="MD–Blender 服装拓扑工具演示" />
            <span className="media-label">01 / PIPELINE TOOL</span>
          </div>
          <div className="feature-copy">
            <p className="project-kicker">BLENDER ADD-ON · PYTHON / BPY</p>
            <h3>MD–Blender<br />服装拓扑工具</h3>
            <p className="project-lead">面向 Marvelous Designer → Blender → Unreal Engine 的服装资产处理流程，自动完成高低模属性传递、板片缝合与厚度生成。</p>
            <ul>{toolkitPoints.map((point) => <li key={point}>{point}</li>)}</ul>
            <div className="project-tags"><span>BVH</span><span>Topology</span><span>UV Transfer</span><span>Rollback</span></div>
          </div>
        </article>

        <article className="feature feature-dark reverse">
          <div className="feature-media video-frame">
            <video controls preload="metadata" poster="./media/larva-material.jpg">
              <source src="./media/larva-material.mp4" type="video/mp4" />
            </video>
            <span className="media-label">02 / MATERIAL SYSTEM</span>
          </div>
          <div className="feature-copy">
            <p className="project-kicker">UNREAL ENGINE · MASTER MATERIAL</p>
            <h3>《爆笑虫子》IP 延伸项目<br />多状态角色母材质</h3>
            <p className="project-lead">针对 VR 大空间项目中的特殊角色状态需求，建立可组合、可局部控制的材质系统，减少重复材质与手工切换成本。</p>
            <ul>{materialPoints.map((point) => <li key={point}>{point}</li>)}</ul>
            <div className="project-tags"><span>Material Function</span><span>Mask</span><span>State Blend</span><span>UE5</span></div>
          </div>
        </article>

        <div className="project-grid">
          <article className="project-card card-wide">
            <div className="card-media video-frame">
              <video controls preload="metadata" poster="./media/shellfur.jpg">
                <source src="./media/shellfur.mp4" type="video/mp4" />
              </video>
            </div>
            <div className="card-copy">
              <p className="project-kicker">03 · REAL-TIME CHARACTER MATERIAL</p>
              <h3>UE Shell Fur</h3>
              <p>基于多层外壳与 WPO 的短毛表现，加入毛长、壳层形态、局部毛流、背向散射近似及耳部区域风力控制。</p>
              <div className="project-tags"><span>Shell Layers</span><span>WPO</span><span>Local Mask</span><span>Wind</span></div>
            </div>
          </article>

          <article className="project-card">
            <div className="card-media"><img src="./media/vam-linker.png" alt="VAM DAZ 材质重建工具演示" /></div>
            <div className="card-copy">
              <p className="project-kicker">04 · BLENDER PIPELINE TOOL</p>
              <h3>VAM / DAZ<br />材质重建工具</h3>
              <p>自动识别身体、眼睛、睫毛与口腔贴图，重建 Blender 材质节点并合并重复材质槽。使用 8 套角色与复杂命名样本验证。</p>
              <div className="project-tags"><span>Texture Matching</span><span>Node Graph</span><span>200 Tests</span></div>
            </div>
          </article>

          <article className="project-card">
            <div className="card-media"><img src="./media/mocap-retarget.png" alt="诺亦腾动作清理与跨骨骼重定向" /></div>
            <div className="card-copy">
              <p className="project-kicker">05 · CHARACTER ANIMATION PIPELINE</p>
              <h3>动捕清理与<br />跨骨骼重定向</h3>
              <p>从原始诺亦腾动捕数据到目标角色结果，处理骨骼映射、姿态偏差与动作清理，并以三视图同步对比呈现。</p>
              <div className="project-tags"><span>Noitom</span><span>Retargeting</span><span>Cleanup</span></div>
            </div>
          </article>
        </div>

        <article className="study-strip">
          <div><span className="status-dot" /> R&amp;D / 持续完善</div>
          <h3>UE5 二次元角色渲染研究</h3>
          <p>Unlit 面部母材质、角色局部空间光照、镜像 UV SDF 鼻影、Matcap 高光、反向外壳描边与 SceneDepth 屏幕空间边缘检测。</p>
        </article>
      </section>

      <section className="section capabilities" id="capabilities">
        <div className="section-heading light-heading">
          <div><p className="eyebrow"><span /> CAPABILITIES</p><h2>我能解决什么</h2></div>
          <p>从美术需求出发，落到工具、材质与可验证的生产流程。</p>
        </div>
        <div className="capability-grid">
          <div><strong>01</strong><h3>DCC 工具开发</h3><p>Blender Python / bpy、网格拓扑、BVH 空间查询、UV 与属性传递、失败回滚和批处理。</p></div>
          <div><strong>02</strong><h3>角色材质搭建</h3><p>UE 材质函数与母材质、遮罩分层、WPO、NPR 面部与轮廓、可控状态系统。</p></div>
          <div><strong>03</strong><h3>角色管线联通</h3><p>Marvelous Designer、Blender、VAM / DAZ 与 Unreal Engine 间的资产整理、命名识别和数据迁移。</p></div>
          <div><strong>04</strong><h3>问题验证</h3><p>用真实脏数据、边界案例、A/B 对比与自动化回归验证方案，而不是只在理想样例中工作。</p></div>
        </div>
      </section>

      <section className="section about" id="about">
        <div className="about-photo"><img src="./media/portrait.jpeg" alt="吕茂淞" /></div>
        <div className="about-copy">
          <p className="eyebrow"><span /> ABOUT</p>
          <h2>在美术与技术之间，<br />把模糊问题做成清晰工具。</h2>
          <p>四川师范大学服装与服饰设计本科，2027 届。服装专业训练让我熟悉角色服装的结构与制作过程；项目实践则让我逐步把注意力转向角色管线、DCC 自动化和实时材质。</p>
          <p>我仍在补齐图形学、性能分析与 HLSL 基础，但已经能够独立拆解真实制作问题、实现工具、处理失败路径并完成回归验证。我希望进入角色技术美术或 DCC 工具相关岗位，在生产环境里继续把这些能力做深。</p>
          <div className="about-stats">
            <div><b>2</b><span>Blender 版本自动化验证</span></div>
            <div><b>200</b><span>VAM Linker 回归测试</span></div>
            <div><b>5+</b><span>可展示技术项目</span></div>
          </div>
        </div>
      </section>

      <footer id="contact">
        <div className="footer-top">
          <p className="eyebrow"><span /> OPEN TO OPPORTUNITIES</p>
          <h2>寻找 2027 校招 / 实习机会</h2>
          <p>人物技术美术 · 角色管线 · DCC 工具</p>
          <a className="contact-mail" href="mailto:2630466370@qq.com">2630466370@qq.com ↗</a>
        </div>
        <div className="footer-bottom">
          <span>吕茂淞 · CHARACTER TECHNICAL ARTIST</span>
          <span>© 2026 · INTERNALIZE.CN</span>
        </div>
      </footer>
    </main>
  );
}
