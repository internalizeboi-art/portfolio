// Visual references, authors and licensing are documented in SHADER_CREDITS.md.
// The hero ports amagitakayosi's typography and background. The fiber study
// adapts evesira's shader and markg85's recurrence optimization.
// The visual shader collection is distributed under CC BY-NC-SA 3.0.

import { mascotBody } from "./mascotShader";
import { heroBody } from "./heroShader";

export type ShaderVariant = "hero" | "fibers" | "clouds" | "bounce";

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
uniform vec2 u_pointer;
uniform float u_dark;
uniform float u_impulse;
uniform sampler2D u_text;
const float PI = 3.14159265359;
const float TAU = 6.28318530718;
vec3 paper() { return mix(vec3(.949,.953,.937),vec3(.067,.075,.067),u_dark); }
vec3 ink() { return mix(vec3(.067,.079,.072),vec3(.928,.941,.902),u_dark); }
mat2 rotate(float a) { float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float hash(vec2 p) { p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p) {
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p) {
  float n=0.,a=.5;
  for(int i=0;i<4;i++){n+=noise(p)*a;p=rotate(.48)*p*2.1+3.7;a*=.48;}
  return n;
}
float fill(float d) { float aa=1.4/u_resolution.y;return 1.-smoothstep(-aa,aa,d); }
float box(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float triangle(vec2 p) { return max(abs(p.x)*.866025+p.y*.5,-p.y)-.21; }
`;

const hero = common + heroBody;

const fibers = common + `
// Adapted from "iridescent fibers" by evesira, Shadertoy tffSDr.
// Recurrence and early rejection informed by markg85's 2026-06-15 comment.
// Changes: integer 10-layer loop, calmer time, theme-aware compositing,
// antialiased thickness and a new layout. No hardware speedup is assumed.
void main(){
  vec2 uv=(2.*v_uv-1.)*vec2(u_resolution.x/u_resolution.y,1.);
  uv.y=(uv.y+.23)*1.05;
  float t=u_time*.30;
  float ax=abs(uv.x),x2=ax*ax,x4=x2*x2;
  float thick=.009+.00048*x4*x4+1.1/u_resolution.y;
  vec3 color=vec3(0.);
  float ay=abs(uv.y);
  if(ay<.5+thick){
    vec3 phase=vec3(TAU*(uv.x*.24-t*.35),uv.x*1.65-t*1.7,t);
    vec3 sv=sin(phase),cv=cos(phase);
    vec3 stepPhase=vec3(TAU*.1,t*.17,.1);
    vec3 sd=sin(stepPhase),cd=cos(stepPhase);
    vec3 paletteCos=cos(TAU*vec3(.1,.4,.5));
    vec3 paletteSin=sin(TAU*vec3(.1,.4,.5));
    float remaining=1.;
    for(int i=0;i<10;i++){
      float amplitude=.25+.25*sv.z*remaining;
      float distance=abs(uv.y+amplitude*sv.y);
      if(distance<thick){
        vec3 hue=.5+.5*(cv.x*paletteCos-sv.x*paletteSin);
        float a=1.-distance/thick;
        color+=a*a*(3.-2.*a)*hue;
      }
      vec3 nextS=sv*cd+cv*sd;
      cv=cv*cd-sv*sd;
      sv=nextS;
      remaining-=.1;
      if(ay>=.25+.25*remaining+thick)break;
    }
  }
  vec3 bg=mix(vec3(.883,.904,.869),vec3(.044,.055,.049),u_dark);
  float halo=exp(-uv.y*uv.y*9.)*.025;
  bg+=halo;
  color=mix(color*.7,color,u_dark);
  vec3 col=mix(bg,clamp(bg+color,0.,1.),u_dark);
  if(u_dark<.5)col=bg-color*.58;
  col+=(hash(gl_FragCoord.xy)-.5)*.014;
  fragColor=vec4(clamp(col,0.,1.),1.);
}`;

const clouds = common + `
// New layered value-noise illustration inspired by mdb's cloud-sea palette
// and parallax. No source, bridge geometry or texture from that work is used.
void main(){
  vec2 uv=v_uv;
  float t=u_time*.035;
  vec3 sky=mix(vec3(.64,.75,.84),vec3(.15,.22,.31),u_dark);
  vec3 horizon=mix(vec3(.96,.83,.59),vec3(.79,.49,.36),u_dark);
  vec3 col=mix(horizon,sky,smoothstep(.18,1.,uv.y));
  vec2 sun=(uv-vec2(.70,.62))*vec2(u_resolution.x/u_resolution.y,1.);
  col=mix(col,vec3(.98,.86,.62),fill(length(sun)-.105)*.9);
  vec2 aspect=vec2(u_resolution.x/u_resolution.y,1.);
  for(int i=0;i<5;i++){
    float layer=float(i);
    vec2 q=uv*aspect*vec2(3.5,3.1);
    q.x+=t*(.25+layer*.14)+(u_pointer.x-.5)*.13*layer;
    q+=vec2(layer*17.8,layer*8.3);
    float n=fbm(q);
    float detail=noise(q*5.3)*.052;
    float ridge=.70-layer*.13+n*.22+detail;
    float cloud=fill((uv.y-ridge)*.7);
    float tone=floor(clamp(n*1.35+uv.y*.4,0.,.99)*5.)/5.;
    vec3 shade=mix(vec3(.77,.48,.36),vec3(.99,.82,.60),tone);
    shade=mix(shade,mix(vec3(.16,.22,.27),vec3(.38,.41,.48),tone),layer*.18);
    shade=mix(shade*1.07,shade*.85,u_dark);
    col=mix(col,shade,cloud);
  }
  col+=(hash(floor(gl_FragCoord.xy*.55))-.5)*.029;
  fragColor=vec4(clamp(col,0.,1.),1.);
}`;

const bounce = common + mascotBody;

export const fragments: Record<ShaderVariant, string> = { hero, fibers, clouds, bounce };
