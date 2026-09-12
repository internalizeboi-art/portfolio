# Shader studies and visual references

This site combines new visual studies with an adapted fiber shader. These are
website visual experiments, not examples of the portfolio owner's prior project
work. The reserved project areas are explicitly labeled as placeholders.

## References

- **Emissive Ikura**, amagitakayosi: https://www.shadertoy.com/view/lflGRS
  - Inspired the soft atmosphere, optical lettering and RGB dispersion.
  - The site's hero has no central raymarched object. Typography uses a locally
    generated texture with expanded uppercase lettering, smooth lens distortion
    and theme-specific spectral compositing. Light mode uses subtractive
    absorption at the edges rather than adding RGB glow to black lettering.
- **Graphic Design Experiment 17**, yasuo: https://www.shadertoy.com/view/lXXcDM
  - Inspired the screen-print dots, geometric masks and log-polar repetition.
  - The site's background is newly composed; it does not include the boombox,
    the raymarching scene or the original background function.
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

The adapted fiber work and the website's visual shader collection in
`src/shaders.ts` and `src/mascotShader.ts` are distributed under **CC BY-NC-SA 3.0**:
https://creativecommons.org/licenses/by-nc-sa/3.0/

Attribution for the fiber study: evesira (original), markg85 (optimization
comment), with website adaptation prepared using Codex for internalize.cn.
Retain this attribution and the license when sharing or adapting this collection.

Shadertoy's default license for shader code without a specific license header
was checked on 2026-09-12: https://www.shadertoy.com/terms

## Font

Space Grotesk by Florian Karsten is self-hosted from Google Fonts. Its SIL Open
Font License is retained in `public/fonts/OFL.txt`.
