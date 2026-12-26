# Homepage typography and background

The wordmark and the background are website effects. The projects have separate credits.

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
    Inactive rows are transparent between the two staggered passes.

- [iridescent fibers](https://www.shadertoy.com/view/tffSDr) by evesira.
  The background uses the trigonometric recurrence suggested in markg85's
  comment. This adaptation changes the curve layout, color phases, motion,
  line antialiasing and transparency to keep text legible in both themes.

## License

The adapted shaders in `src/shaders.ts` and `src/heroShader.ts` are distributed
under [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/).

The original Emissive Ikura shader is by amagitakayosi. Codex assisted with
the adaptation for internalize.cn. Retain this attribution and the license
when sharing or adapting these shaders.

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
