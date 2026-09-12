// Typography port of "Emissive Ikura" by amagitakayosi.
// https://www.shadertoy.com/view/lflGRS — CC BY-NC-SA 3.0.
// The original SDF atlas is by Otavio Good: github.com/otaviogood/shader_fontgen.
// Changes: INTERNALIZE glyph placement and E/R extension, responsive framing,
// transparent background, removal of the central object, and no 50 Hz strobe.
// Glyph sampling, distance thresholds, RGB coordinate scales, six-row gates
// and the original four-mode / nine-second sequence are retained below.

export const heroBody = `
float time;
float mode;
float modetime;

float ikuraHash(vec2 p) {
  return fract(sin(dot(p, vec2(49., 489.))) * 39284.);
}

float glyph(vec2 uv, float i, vec2 offset) {
  uv += offset;
  uv = (uv - .5) * 2. + .5;
  uv = clamp(uv, 0., 1.);
  float x = mod(i, 16.);
  float y = 15. - floor(i / 16.);
  return 1. - texture(u_text, (uv + vec2(x, y)) / 16.).a;
}

float text(vec2 p, bool isEdge) {
  // The same local UV plateau as the original C/T joint, now across E/R.
  // It extends the actual glyph strokes; it does not stretch a raster word.
  vec2 uv = p * .5 * vec2(1., 2.2) + vec2(.84, .5);
  uv.x = max(min(uv.x, .34), min(uv.x, step(.675, uv.x) * uv.x));
  float c = 0.;
  c = max(c, glyph(uv, 73., vec2( .7, 0.))); // I
  c = max(c, glyph(uv, 78., vec2( .51, 0.))); // N
  c = max(c, glyph(uv, 84., vec2( .34, 0.))); // T
  c = max(c, glyph(uv, 69., vec2( .19, 0.))); // E
  // R starts at its left stem after the plateau; a T offset would cut it off.
  c = max(c, glyph(uv, 82., vec2(-.26, 0.))); // R
  c = max(c, glyph(uv, 78., vec2(-.45, 0.))); // N
  c = max(c, glyph(uv, 65., vec2(-.65, 0.))); // A
  c = max(c, glyph(uv, 76., vec2(-.85, 0.))); // L
  c = max(c, glyph(uv, 73., vec2(-1.02, 0.))); // I
  c = max(c, glyph(uv, 90., vec2(-1.2, 0.))); // Z
  c = max(c, glyph(uv, 69., vec2(-1.38, 0.))); // E
  return isEdge
    ? 1. - smoothstep(0., .01, abs(c - .5))
    : smoothstep(.5, .52, c);
}

float lettering(vec2 p) {
  float density = 0.;
  if (mode == 1. || mode == 3.) {
    bool isEdge = mode > 2.;
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float a = text(p + vec2(0., -.75 + fi * .3), isEdge);
      density += a * step(fi * .1 + .3, modetime) * step(modetime, fi * .1 + 1.3);
      // The source's bright second pass becomes a lighter ink impression.
      density += a * .5 * step(fi * .1 + 2., modetime) * step(modetime, fi * .1 + 3.);
    }
  }
  return clamp(density, 0., 1.);
}

void main() {
  vec2 uv = v_uv;
  // Frame all six rows on both the wide website banner and a phone viewport.
  vec2 p = (uv * 2. - 1.) * vec2(2.52, 1.);
  time = u_time;
  float motion = exp(mod(time - .5, 4.5) * -2.);
  time += motion * ikuraHash(p * vec2(.000003, 20.)) * .02;
  mode = mod(floor(time / 4.5) + floor((time - .5) / 4.5) + 1., 4.);
  modetime = min(mod(time, 4.5), mod(time - .5, 4.5));
  // Source aberration, applied to the letters only. No vignette or panel inversion.
  vec3 density = vec3(lettering(p), lettering(p * .99), lettering(p * .98));
  if (mode == 0.) density = vec3(text(p, true));
  if (mode == 2.) density = vec3(text(abs(uv * 2. - 1.) * vec2(3., 2.) - 1., false));
  float coverage = max(density.r, max(density.g, density.b));
  // Straight alpha keeps the empty canvas transparent; RGB fringes retain their
  // separate coverage while the page's own background shows through underneath.
  vec3 col = mix(paper(), ink(), density / max(coverage, .0001));
  fragColor = vec4(col, coverage);
}
`;
