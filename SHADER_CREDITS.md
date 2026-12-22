# Shader studies and visual references

This site combines new visual studies with adapted typography and fiber shaders. These are
website visual experiments, not examples of the portfolio owner's prior project
work. The reserved project areas are explicitly labeled as placeholders.

## References

- **Emissive Ikura**, amagitakayosi: https://www.shadertoy.com/view/lflGRS
  - `src/heroShader.ts` directly ports the original text code and
    uses eight distance fields extracted from the Shadertoy font atlas.
  - Retained: glyph alpha-distance sampling, the `.34`/`.675`
    coordinate plateau that extends strokes, `.99`/`.98` RGB coordinate scales,
    six staggered rows, and the four-mode, nine-second animation sequence.
  - Adaptations: REACTION becomes INTERNALIZE; the original C/T extension
    becomes an E/R extension; the extra letters are positioned and centered.
    The central object, vignette and whole-panel inversion are removed.
    The canvas is transparent, with theme-aware lettering composited over the
    page background. The bright second text pass becomes a lighter ink impression.
    The two brief overlays are steady. Each pixel samples one row per channel.
    Soft transitions and a moving band of solid lettering keep the word visible.
- **iridescent fibers**, evesira: https://www.shadertoy.com/view/tffSDr
  - The fiber fragment in `src/shaders.ts` is adapted from this work, with the
    trigonometric recurrence, multiplied powers and early rejection informed
    by **markg85's comment dated 2026-06-15** on the same page.
  - Changes include a fixed integer layer count, timing, line width,
    antialiasing, theme-aware colors and page layout. The comment's reported
    fourfold speedup is specific to its author's hardware; no such speedup is
    claimed for this website.
- **up in the cloud sea**, mdb: https://www.shadertoy.com/view/Ndc3zl
  - Inspired the layered cloud silhouettes, discrete colors and parallax.
  - The site's illustration uses newly written value-noise layers. It does not
    use the original Buffer A, landscape, train or bridge code.
- **happy bouncing variation 1**, Leon Denise: https://www.shadertoy.com/view/ftGXR1
  - Inspired the small character's bounce, squash/stretch and delayed face.
  - The site has a new single-character SDF drawing in `src/mascotShader.ts`,
    with an asymmetric silhouette, protruding eyes, ceramic shading and a
    staged anticipation / flight / landing animation.
    The original work labels its license "hippie love conspiracy".

## License of the visual shader collection

The adapted typography and fiber work and the website's visual shader collection in
`src/shaders.ts`, `src/heroShader.ts` and `src/mascotShader.ts` are distributed under **CC BY-NC-SA 3.0**:
https://creativecommons.org/licenses/by-nc-sa/3.0/

Attribution for the typography: amagitakayosi (original Emissive Ikura shader).
Attribution for the fiber study: evesira (original), markg85 (optimization
comment), with website adaptation prepared using Codex for internalize.cn.
Retain this attribution and the license when sharing or adapting this collection.

Shadertoy's default license for shader code without a specific license header
was checked on 2026-09-12: https://www.shadertoy.com/terms

## Font

The source is Otavio Good's 1024 x 1024 Shadertoy font atlas:
https://www.shadertoy.com/media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b9097488b31560.png
Generator and original atlas: https://github.com/otaviogood/shader_fontgen
The original is in `public/textures/shadertoy-font.png`. The hero loads only
`public/textures/internalize-sdf.png` (512 x 64), containing the unchanged
alpha channel of the eight cells I, N, T, E, R, A, L and Z, in that order.
The generator source is marked CC0. The Noto font license is included in
`public/textures/Noto-OFL.txt`; the atlas is credited separately from shader code.

Space Grotesk by Florian Karsten is self-hosted from Google Fonts. Its SIL Open
Font License is retained in `public/fonts/OFL.txt` and it is used for the page UI.
