# internalize.cn / 吕茂淞

A personal collection of games, interactive work, real-time graphics and creative tools.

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
homepage wordmark and the iridescent background are documented in [SHADER_CREDITS.md](./SHADER_CREDITS.md).

- `src/shaders.ts`: shader math, colors, timing and effects.
- `src/heroShader.ts`: the original SDF typography, glyph extension and sequence.
- `src/ShaderCanvas.tsx`: visibility, text texture and canvas lifecycle.
- `src/shaderRenderer.ts` and `src/shader.worker.ts`: shared rendering and worker.
- `src/App.tsx`: main page and display controls.
- `public/favicon.svg`: the original slanted i mark, also used for the two PNG icons.
- `src/Portfolio.tsx` and `src/projects.ts`: gallery, project videos and case notes.
- `src/style.css` and `src/portfolio.css`: responsive layout and theme tokens.

The trailer loads on playback. Each demonstration is scoped to its own project.
Still images support swiping and arrow keys. The material comparison uses
a native range input. The Space Grotesk WOFF2 files retain the original glyphs.

The page follows system appearance and reduced-motion preferences. Visitors can
switch appearance or pause animation in the header. The hero stops animating
when it leaves the viewport. The fixed fiber layer then dims and freezes.
On desktop the fibers bend toward the pointer. Touch devices use autonomous
motion. Both layers stop on hidden tabs and honor the pause button. Rendering runs in
OffscreenCanvas workers where supported. The wordmark has a 30 fps ceiling
and the background has a 24 fps ceiling. The text falls back to
HTML if WebGL is unavailable. Fonts are self-hosted under `public/fonts`.

Type check: `pnpm exec tsc --noEmit --incremental false`.
