// Visual references, authors and licensing are documented in SHADER_CREDITS.md.
// The fiber study adapts evesira's shader and markg85's recurrence optimization
// under CC BY-NC-SA 3.0. Other studies are new implementations of the referenced
// visual ideas. The visual shader collection is distributed under CC BY-NC-SA 3.0.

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

const hero = common + `
float halftone(vec2 p,float spacing,float radius){return fill(length(mod(p,spacing)-spacing*.5)-radius);}
float popPrint(vec2 p,float t) {
  // Log-polar repetition and masked screen-print motifs, inspired by yasuo.
  vec2 polar=vec2(log(max(length(p),.08)),atan(p.y,p.x));
  polar=polar*vec2(1.1,1.8)+vec2(t*.11,t*.025);
  vec2 cell=fract(polar)-.5;
  vec2 q=rotate(-.36)*cell;
  float shape=fill(min(triangle(q*1.1),box(q-vec2(.27,-.06),vec2(.028,.22))));
  float dots=halftone(p+vec2(t*.025,0),.034,.0065);
  float ring=fill(abs(length(p-vec2(.66,.15))-.28)-.027);
  float stripe=step(.62,fract((p.x+p.y*.78)*38.+t*.23));
  float stripeMask=fill(box(rotate(-.16)*(p-vec2(.35,-.02)),vec2(.82,.24)));
  return clamp(shape*dots*.9+ring*dots+stripe*stripeMask*.24,0.,1.);
}
float letter(vec2 uv){return texture(u_text,uv).a;}
void main(){
  vec2 p=(v_uv-.5)*vec2(u_resolution.x/u_resolution.y,1.);
  float t=u_time*.36;
  vec2 mouse=(u_pointer-.5)*vec2(u_resolution.x/u_resolution.y,1.);
  vec3 col=paper();
  float mist=exp(-length((p-vec2(-.24+sin(t*.2)*.09,.05))*vec2(.7,2.8))*1.2);
  col+=mix(vec3(-.085,-.08,-.07),vec3(.09,.115,.086),u_dark)*mist;
  float printMask=smoothstep(-.7,.72,p.x)*(.34+.6*smoothstep(.07,.46,abs(p.y)));
  float print=popPrint(p-vec2(.75,.03),t)*printMask;
  col=mix(col,ink(),print*mix(.23,.25,u_dark));

  // Keep the 2048 x 512 lettering texture proportional on every viewport.
  float textHeight=.96*u_resolution.x/(4.*u_resolution.y);
  vec2 uv=vec2((v_uv.x-.5)/.96+.5,(v_uv.y-.52)/textHeight+.5);
  float lens=exp(-dot((p-mouse)*vec2(1.,1.7),(p-mouse)*vec2(1.,1.7))*4.0);
  float sweep=exp(-pow((v_uv.x-fract(t*.065+0.15))*1.9,2.));
  float row=hash(vec2(floor(gl_FragCoord.y*.5),4.1));
  float drift=(row-.5)*.006*lens + sin(uv.y*11.+t*.7)*.0015;
  uv.x+=drift;
  float dispersion=.0015+.0045*lens*sweep;
  vec3 letters=vec3(letter(uv+vec2(dispersion,0)),letter(uv),letter(uv-vec2(dispersion,0)));
  float solid=letter(uv);
  float glow=0.;
  for(int i=-4;i<=4;i++) {
    float x=float(i);
    glow+=letter(uv+vec2(x*.0045,x*.001))*exp(-x*x*.18);
  }
  glow/=4.1;
  col+=glow*mix(vec3(-.09,-.085,-.07),vec3(.095,.115,.1),u_dark);
  col=mix(col,ink(),solid*.96);
  col+=(letters-vec3(solid))*mix(vec3(.22,.22,.34),vec3(.47,.55,.64),u_dark);
  float glint=letter(uv+vec2(.006*row,0))-solid;
  col+=glint*vec3(.24,.34,.6)*lens*.35;
  col+=(hash(gl_FragCoord.xy)-.5)*.017;
  float edge=1.-smoothstep(.39,.5,abs(v_uv.y-.5));
  col=mix(paper(),col,edge);
  fragColor=vec4(clamp(col,0.,1.),1.);
}`;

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

const bounce = common + `
// New single-character SDF study. Squash/stretch and delayed facial motion
// are inspired by Leon Denise's happy bouncing series.
void main(){
  vec2 p=(v_uv-.5)*vec2(u_resolution.x/u_resolution.y,1.);
  float cycle=fract(u_time*.46);
  float jump=pow(max(0.,sin(cycle*PI)),1.7)*.19;
  float landing=exp(-cycle*18.);
  float extra=sin(u_impulse*PI)*.22;
  vec2 center=vec2(sin(u_time*.75)*.022,-.16+jump+extra);
  vec2 q=p-center;
  float squish=1.+landing*.27-u_impulse*.09;
  q*=vec2(1./squish,squish);
  q=rotate(sin(u_time*1.4)*.08)*q;
  float body=length(q*vec2(1.,.93))-.205;
  vec3 col=paper();
  float shadow=exp(-pow(p.x/.22,2.)-pow((p.y+.385)/.022,2.));
  col=mix(col,ink(),shadow*(.12-jump*.25));
  float lighting=clamp(.55+q.y*1.3-q.x*.5,0.,1.);
  vec3 bodyColor=mix(vec3(.19,.35,.78),vec3(.48,.64,.99),lighting);
  bodyColor=mix(bodyColor,mix(vec3(.66,.69,.60),vec3(.94,.97,.85),lighting),u_dark);
  col=mix(col,bodyColor,fill(body));
  vec2 look=clamp((u_pointer-.5)*.032,vec2(-.026),vec2(.026));
  vec2 eyes=q-vec2(0,.042)-look;
  eyes.x=abs(eyes.x)-.064;
  float blink=1.-.86*pow(max(0.,cos(u_time*.77)),36.);
  float eye=length(eyes*vec2(1.,1./blink))-.025;
  col=mix(col,vec3(.055,.074,.052),fill(eye));
  vec2 mouth=q-vec2(0,-.053);
  float smile=max(abs(length(mouth)-.045)-.007,mouth.y);
  col=mix(col,vec3(.055,.074,.052),fill(smile));
  fragColor=vec4(clamp(col,0.,1.),1.);
}`;

export const fragments: Record<ShaderVariant, string> = { hero, fibers, clouds, bounce };
