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

export const fragmentShader = common + heroBody;
