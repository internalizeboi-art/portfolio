// Typography port of "Emissive Ikura" by amagitakayosi.
// https://www.shadertoy.com/view/lflGRS — CC BY-NC-SA 3.0.
// The source of the eight SDF glyphs is by Otavio Good: github.com/otaviogood/shader_fontgen.
// Changes: INTERNALIZE glyph placement and E/R extension, responsive framing,
// transparent background, removal of the central object, and no 50 Hz strobe.
// Keep the original timing, including the rests between solid and outline passes.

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
  // 512 x 64, in first-use order: I N T E R A L Z. Stay inside the cell.
  uv = clamp(uv, vec2(.5 / 64.), vec2(63.5 / 64.));
  return 1. - textureLod(u_text, vec2((uv.x + i) / 8., uv.y), 0.).a;
}

float text(vec2 p, bool isEdge) {
  // The same local UV plateau as the original C/T joint, now across E/R.
  // It extends the actual glyph strokes; it does not stretch a raster word.
  vec2 uv = p * .5 * vec2(1., 2.2) + vec2(.84, .5);
  uv.x = max(min(uv.x, .34), min(uv.x, step(.675, uv.x) * uv.x));
  float c = 0.;
  c = max(c, glyph(uv, 0., vec2( .7, 0.))); // I
  c = max(c, glyph(uv, 1., vec2( .51, 0.))); // N
  c = max(c, glyph(uv, 2., vec2( .34, 0.))); // T
  c = max(c, glyph(uv, 3., vec2( .19, 0.))); // E
  // R starts at its left stem after the plateau; a T offset would cut it off.
  c = max(c, glyph(uv, 4., vec2(-.26, 0.))); // R
  c = max(c, glyph(uv, 1., vec2(-.45, 0.))); // N
  c = max(c, glyph(uv, 5., vec2(-.65, 0.))); // A
  c = max(c, glyph(uv, 6., vec2(-.85, 0.))); // L
  c = max(c, glyph(uv, 0., vec2(-1.02, 0.))); // I
  c = max(c, glyph(uv, 7., vec2(-1.2, 0.))); // Z
  c = max(c, glyph(uv, 3., vec2(-1.38, 0.))); // E
  return isEdge
    ? 1. - smoothstep(0., .01, abs(c - .5))
    : smoothstep(.5, .52, c);
}

float lettering(vec2 p) {
  // The strokes fit inside one 0.3-high row, so only that row needs sampling.
  float row = clamp(floor((.9 - p.y) / .3), 0., 5.);
  float delay = row * .1;
  float first = step(delay + .3, modetime) * step(modetime, delay + 1.3);
  float second = step(delay + 2., modetime) * step(modetime, delay + 3.);
  return text(p + vec2(0., -.75 + row * .3), mode > 2.) * (first + .5 * second);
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
  vec3 density;
  if (mode == 0.) {
    density = vec3(text(p, true));
  } else if (mode == 2.) {
    density = vec3(text(abs(uv * 2. - 1.) * vec2(3., 2.) - 1., false));
  } else {
    density = vec3(lettering(p), lettering(p * .99), lettering(p * .98));
  }
  float coverage = max(density.r, max(density.g, density.b));
  vec3 col = mix(paper(), ink(), density / max(coverage, .0001));
  fragColor = vec4(col, coverage);
}
`;
