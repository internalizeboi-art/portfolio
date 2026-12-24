# 吕茂淞｜人物技术美术作品集

Character Technical Artist portfolio focused on DCC tools, character pipeline work, and Unreal Engine character materials.

- Live domain: [internalize.cn](https://internalize.cn)
- Stack: React + Vite + GitHub Pages
- Contact: 2630466370@qq.com

## Local preview

```bash
pnpm install
pnpm run dev:pages
```

## Build

```bash
pnpm run build:pages
```

## Projects

STORMFRAME leads with the team trailer. Seven project studies follow with
individual images and short demonstrations in `public/selected`. The animated
homepage wordmark is documented in [SHADER_CREDITS.md](./SHADER_CREDITS.md).

- `src/shaders.ts`: shader math, colors, timing and effects.
- `src/heroShader.ts`: the original SDF typography, glyph extension and sequence.
- `src/ShaderCanvas.tsx`: visibility, text texture and canvas lifecycle.
- `src/shaderRenderer.ts` and `src/shader.worker.ts`: shared rendering and worker.
- `src/App.tsx`: main page and display controls.
- `src/Portfolio.tsx` and `src/projects.ts`: gallery, project videos and case notes.
- `src/style.css` and `src/portfolio.css`: responsive layout and theme tokens.

The trailer loads on playback. Each demonstration is scoped to its own project.
Still images support swiping and arrow keys. The material comparison uses
a native range input. The Space Grotesk WOFF2 files retain the original glyphs.

The page follows system appearance and reduced-motion preferences. Visitors can
switch appearance or pause animation in the header. The hero stops animating
when it leaves the viewport or the page is hidden. Rendering runs in an
OffscreenCanvas worker where supported, with a 30 fps ceiling. Pixel budgets
are 240,000 on phones and 900,000 on larger viewports. The text falls back to
HTML if WebGL is unavailable. Fonts are self-hosted under `public/fonts`.

Type check: `pnpm exec tsc --noEmit --incremental false`.
