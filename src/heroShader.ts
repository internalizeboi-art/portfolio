// Typography port of "Emissive Ikura" by amagitakayosi.
// https://www.shadertoy.com/view/lflGRS — CC BY-NC-SA 3.0.
// The source of the eight SDF glyphs is by Otavio Good: github.com/otaviogood/shader_fontgen.
// Changes: INTERNALIZE glyph placement and E/R extension, responsive framing,
// transparent background, removal of the central object, and no 50 Hz strobe.
// The original four modes and RGB scales are retained. A subtle outline remains
// between the six-row passes, including when the visitor pauses the sequence.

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

float word(vec2 p) {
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
  return c;
}

float lettering(vec2 p) {
  // Each glyph fits inside a .30-high line. Sample only the line at this pixel.
  float row = clamp(floor((.9 - p.y) / .3), 0., 5.);
  float distanceField = word(p + vec2(0., -.75 + row * .3));
  float solid = smoothstep(.5, .52, distanceField);
  float edge = 1. - smoothstep(0., .014, abs(distanceField - .5));
  float local = modetime - row * .1;
  float first = smoothstep(.24, .34, local) - smoothstep(1.27, 1.37, local);
  float second = smoothstep(1.94, 2.04, local) - smoothstep(2.97, 3.07, local);
  float strength = first + .55 * second;
  float sweep = 1. - smoothstep(.25, 1.15, abs(row - modetime * 1.25));
  float weight = max(mode == 1. ? strength : 0., sweep * .9);
  float outline = edge * (mode == 1. ? .24 : .24 + .76 * strength);
  return mix(outline, solid, weight);
}

void main() {
  vec2 uv = v_uv;
  vec2 p = (uv * 2. - 1.) * vec2(2.32, .925);
  time = u_time;
  float motion = exp(mod(time - .5, 4.5) * -2.);
  time += motion * ikuraHash(p * vec2(.000003, 20.)) * .02;
  mode = mod(floor(time / 4.5) + floor((time - .5) / 4.5) + 1., 4.);
  modetime = min(mod(time, 4.5), mod(time - .5, 4.5));

  vec3 density;
  if (mode == 0.) {
    float c = word(p * vec2(1., .4));
    density = vec3(1. - smoothstep(.003, .019, abs(c - .5)));
  } else if (mode == 2.) {
    vec2 mirror = (abs(uv * 2. - 1.) * 2. - 1.) * vec2(2.32, .44);
    density = vec3(smoothstep(.5, .52, word(mirror)));
  } else {
    density = vec3(lettering(p), lettering(p * .99), lettering(p * .98));
  }
  float coverage = max(density.r, max(density.g, density.b));
  vec3 col = mix(paper(), ink(), density / max(coverage, .0001));
  fragColor = vec4(col, coverage);
}
`;
