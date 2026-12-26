// Visual references, authors and licensing are documented in SHADER_CREDITS.md.
// Typography adapted from Emissive Ikura by amagitakayosi under CC BY-NC-SA 3.0.

import { heroBody } from "./heroShader";

export const vertexShader = `#version 300 es
in vec2 a_position;
out vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;

const common = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_dark;
uniform sampler2D u_text;
vec3 paper() { return mix(vec3(.949,.953,.937),vec3(.067,.075,.067),u_dark); }
vec3 ink() { return mix(vec3(.067,.079,.072),vec3(.928,.941,.902),u_dark); }
`;

// Adapted from evesira's "iridescent fibers" (Shadertoy tffSDr).
// Uses the phase recurrence suggested by markg85. The curves are laid out in
// screen space so the band has a fixed rhythm on both wide and narrow screens.
const fibers = common + `
const float TAU = 6.28318530718;
uniform vec3 u_pointer;
void main() {
  vec2 p = v_uv * 2. - 1.;
  float t = u_time * .22;
  float x = p.x;
  float a = max(1., u_resolution.x / u_resolution.y);
  float center = .10 + .19 * sin(x * 3.35 - .35 - t * .58) + .12 * x;
  // Bend the bundle gently toward the cursor without affecting the wordmark.
  float offset = x - u_pointer.x;
  float field = u_pointer.z * exp(-offset * offset * 13.);
  center += field * clamp(u_pointer.y - center, -.44, .44) * .46;
  float y = p.y - center;
  float envelope = .49 + .065 * sin(x * 3.1 + t * .76);
  if (abs(y) > envelope + .08) { fragColor = vec4(0.); return; }
  vec3 phase = vec3(TAU * (x * .42 - t * .19), x * 3.15 - t * .84, t * .5);
  vec3 sv = sin(phase), cv = cos(phase);
  vec3 stepPhase = vec3(TAU / 21., .086 + .039 * sin(t), .128);
  vec3 sd = sin(stepPhase), cd = cos(stepPhase);
  vec3 paletteCos = cos(TAU * vec3(.05, .38, .65));
  vec3 paletteSin = sin(TAU * vec3(.05, .38, .65));
  vec3 rgb = vec3(0.);
  float sum = 0.;
  float pixel = 2. / u_resolution.y;
  float side = smoothstep(.32, .98, abs(x));
  float guide = .64 * cos(x * 3.35 - .35 - t * .58) + .12;
  for (int i = 0; i < 17; ++i) {
    float k = float(i) / 16.;
    float r = (.63 + .34 * sv.z) * envelope;
    float slope = (3.15 * r * cv.y + guide) / a;
    float d = abs(y - r * sv.y) * inversesqrt(1. + slope * slope);
    if (d < 10. * pixel) {
      float filament = 1. - smoothstep(.12 * pixel, 1.08 * pixel, d);
      float glow = 1. - smoothstep(0., 9. * pixel, d);
      float weight = (filament + .055 * glow * glow) * (.54 + .46 * sin(k * 3.14159));
      vec3 hue = .5 + .5 * (cv.x * paletteCos - sv.x * paletteSin);
      rgb += weight * hue;
      sum += weight;
    }
    vec3 nextS = sv * cd + cv * sd;
    cv = cv * cd - sv * sd;
    sv = nextS;
  }
  vec3 hue = rgb / max(.00001, sum);
  float fade = 1. - smoothstep(.68, .93, abs(p.y));
  float alpha = (1. - exp(-1.35 * sum)) * mix(.32, .97, side) * fade * (1. + .18 * field);
  vec3 tint = mix(.74 * hue * hue, .05 + .95 * hue, u_dark);
  fragColor = vec4(tint, alpha);
}`;

export const fragmentShader = { hero: common + heroBody, fibers };
export type ShaderLayer = keyof typeof fragmentShader;
