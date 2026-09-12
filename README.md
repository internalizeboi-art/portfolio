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

## Visual studies

The page has reserved project areas and four native WebGL 2 canvases: optical
lettering with a halftone background, iridescent fibers, layered clouds and a
small interactive character. These are visual studies, not finished portfolio
case studies. References, attribution and the fiber shader license are in
[SHADER_CREDITS.md](./SHADER_CREDITS.md).

- `src/shaders.ts`: shader math, colors, timing and effects.
- `src/ShaderCanvas.tsx`: rendering, text texture and canvas lifecycle.
- `src/App.tsx`: content, project placeholders and controls.
- `src/style.css`: layout, responsive rules and theme tokens.

The page follows system appearance and reduced-motion preferences. Visitors can
switch appearance or pause animation in the header. Offscreen and hidden-page
canvases stop animating; each canvas caps its pixel count at 1.2 million.
The text falls back to HTML if WebGL is unavailable, and canvases rebuild after
context restoration. Fonts are self-hosted under `public/fonts`.

Type check: `pnpm exec tsc --noEmit --incremental false`.
