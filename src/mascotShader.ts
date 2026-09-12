// New SDF character drawing and animation for internalize.cn.
// Motion reference: "happy bouncing variation 1" by Leon Denise (ftGXR1).
// No original shader source is copied. See SHADER_CREDITS.md for attribution.
export const mascotBody = `
float mascotUnion(float a,float b,float k) {
  float h=clamp(.5+.5*(b-a)/k,0.,1.);
  return mix(b,a,h)-k*h*(1.-h);
}
float mascotShape(vec2 q) {
  // A pear-shaped body with two unequal soft peaks, rather than a perfect ball.
  vec2 body=q;
  body.x*=1.+clamp(q.y,-.2,.25)*.6;
  float d=(length(body/vec2(.176,.184))-1.)*.176;
  float left=length((q-vec2(-.103,.135))*vec2(1.05,.78))-.068;
  float right=length((q-vec2(.103,.123))*vec2(.98,.89))-.065;
  d=mascotUnion(d,left,.045);
  return mascotUnion(d,right,.045);
}
vec3 mascotNormal(vec2 q,float d) {
  const float e=.0015;
  vec2 gradient=vec2(
    mascotShape(q+vec2(e,0))-mascotShape(q-vec2(e,0)),
    mascotShape(q+vec2(0,e))-mascotShape(q-vec2(0,e))
  );
  float gradientLength=max(length(gradient),.00001);
  float edge=clamp(1.+d/.19,0.,1.);
  vec2 xy=gradient/gradientLength*edge;
  return vec3(xy,sqrt(max(0.,1.-dot(xy,xy))));
}
vec3 mascotEye(vec3 col,vec2 q,vec2 position,vec2 gaze,float blink,float size) {
  vec2 ep=q-position;
  vec2 radius=vec2(size,size*1.075*blink);
  vec2 spherical=ep/radius;
  float d=(length(spherical)-1.)*min(radius.x,radius.y);
  vec3 normal=vec3(spherical,sqrt(max(0.,1.-dot(spherical,spherical))));
  float lighting=clamp(dot(normal,normalize(vec3(-.45,.68,.8))),0.,1.);
  vec3 white=mix(vec3(.61,.68,.75),vec3(.99,.992,.965),.28+.72*lighting);
  white+=exp(-dot((spherical-vec2(-.28,.35))*3.4,(spherical-vec2(-.28,.35))*3.4))*.10;
  col=mix(col,white,fill(d));
  // The pupils sit slightly inside the spherical surface and track the pointer.
  vec2 pupil=ep-gaze-vec2(.004,-.003);
  float pupilShape=length(pupil/vec2(size*.47,size*.52*blink))-1.;
  float pupilMask=fill(pupilShape*size*.47)*fill(d);
  vec3 pupilColor=mix(vec3(.016,.028,.040),vec3(.043,.07,.097),clamp(-pupil.y/size,0.,1.));
  col=mix(col,pupilColor,pupilMask);
  float catchlight=fill(length(pupil-vec2(-.010,.014*blink))-size*.115);
  col=mix(col,vec3(.98),catchlight*pupilMask*.88);
  return col;
}
void main(){
  vec2 p=(v_uv-.5)*vec2(u_resolution.x/u_resolution.y,1.);
  float cycle=fract(u_time/3.45+.09);
  float flight=clamp((cycle-.22)/.40,0.,1.);
  float airborne=step(.22,cycle)*(1.-step(.62,cycle));
  float anticipation=smoothstep(.105,.195,cycle)*(1.-smoothstep(.195,.235,cycle));
  float landingTime=max(cycle-.62,0.);
  float landing=step(.62,cycle)*exp(-landingTime*31.);
  float settle=step(.62,cycle)*sin(landingTime*64.)*exp(-landingTime*18.);
  float jump=airborne*4.*flight*(1.-flight)*.205;

  // u_impulse falls from 1 to 0 over 1.4 seconds after a click.
  float click=clamp(1.-u_impulse,0.,1.);
  float clickArc=max(0.,sin(click*PI));
  float clickJump=clickArc*clickArc*.105;
  float clickPrep=(1.-smoothstep(.035,.15,click))*step(.001,u_impulse);
  float squash=1.+anticipation*.21+landing*.30-settle*.055
    -airborne*abs(1.-2.*flight)*.13+clickPrep*.15-clickArc*.035;
  vec2 scale=vec2(squash,1./squash);
  vec2 look=clamp((u_pointer-.5)*vec2(.052,.035),vec2(-.026,-.019),vec2(.026,.019));
  float tilt=sin(u_time*.87)*.037+look.x*.75+airborne*sin(flight*TAU)*.055;
  float centerX=sin(u_time*.83)*.014+look.x*.40;
  // Anchor the bottom of the squash to the floor instead of sliding through it.
  vec2 center=vec2(centerX,-.315+.184*scale.y+jump+clickJump);
  vec2 q=rotate(tilt)*(p-center)/scale;

  vec3 col=paper();
  float elevation=clamp((jump+clickJump)/.31,0.,1.);
  vec2 shadowP=(p-vec2(centerX*.45,-.320))/vec2(.153+elevation*.072,.018+elevation*.006);
  float shadow=exp(-dot(shadowP,shadowP)*1.5);
  col=mix(col,mix(vec3(.39,.46,.44),vec3(.0,.008,.008),u_dark),shadow*(.24-elevation*.10));
  vec2 contactP=(p-vec2(centerX,-.319))/vec2(.104,.009);
  col=mix(col,mix(vec3(.24,.31,.31),vec3(0.),u_dark),exp(-dot(contactP,contactP)*1.6)*.14*(1.-elevation));

  float body=mascotShape(q);
  float bodyMask=fill(body);
  vec3 normal=mascotNormal(q,body);
  vec3 light=normalize(vec3(-.55,.72,.75));
  float diffuse=clamp(dot(normal,light),0.,1.);
  vec3 base=mix(vec3(.15,.34,.72),vec3(.37,.54,.85),u_dark);
  vec3 shaded=base*(.53+diffuse*.58);
  // Broad ceramic reflection, a narrow bevel and cool lower bounce light.
  vec2 highlightP=(q-vec2(-.057,.094))/vec2(.075,.092);
  float glaze=exp(-dot(highlightP,highlightP)*1.5);
  shaded=mix(shaded,vec3(.70,.83,.99),glaze*.54);
  float edge=1.-clamp(normal.z,0.,1.);
  shaded+=vec3(.055,.11,.18)*edge*edge*clamp(normal.y*.8+.25,0.,1.);
  shaded+=vec3(.018,.054,.086)*clamp(-normal.y,0.,1.);
  col=mix(col,shaded,bodyMask);

  // The face lags the body on take-off and settles after each impact.
  float delay=airborne*sin(flight*TAU)*.012-landing*.009+settle*.006;
  vec2 face=q-vec2(look.x*.3,delay+look.y*.25);
  float blinkPhase=(fract(u_time/4.8)-.76)/.021;
  float blink=1.-.90*exp(-blinkPhase*blinkPhase);
  blink*=1.-anticipation*.16-landing*.13;
  vec2 leftEye=vec2(-.066,.085);
  vec2 rightEye=vec2(.068,.098);
  vec2 eyeShadowL=(face-leftEye-vec2(.006,-.014))/vec2(.071,.067);
  vec2 eyeShadowR=(face-rightEye-vec2(.006,-.014))/vec2(.067,.064);
  float socket=max(exp(-dot(eyeShadowL,eyeShadowL)*2.),exp(-dot(eyeShadowR,eyeShadowR)*2.));
  col=mix(col,vec3(.04,.10,.23),socket*.38*bodyMask);
  col=mascotEye(col,face,leftEye,look*.66,blink,.060);
  col=mascotEye(col,face,rightEye,look*.66,blink,.055);

  float expression=clamp(airborne*sin(flight*PI)*.85+clickArc*.75,0.,1.);
  vec2 mouth=face-vec2(.007,-.054);
  mouth=rotate(-.07-look.x)*mouth;
  mouth.y-=mouth.x*mouth.x*2.5;
  vec2 mouthRadius=vec2(.047+expression*.004,.014+expression*.034);
  float mouthShape=(length(mouth/mouthRadius)-1.)*mouthRadius.y;
  float mouthMask=fill(mouthShape)*bodyMask;
  col=mix(col,vec3(.023,.043,.074),mouthMask);
  vec2 tongue=(mouth-vec2(.006,-mouthRadius.y*.84))/vec2(.032,.019);
  float tongueMask=fill((length(tongue)-1.)*.019)*mouthMask;
  col=mix(col,vec3(.73,.40,.39),tongueMask*smoothstep(.05,.55,expression));
  float tooth=fill(box(mouth-vec2(-.016,mouthRadius.y*.73),vec2(.009,.007))-.002);
  col=mix(col,vec3(.93,.945,.90),tooth*mouthMask*smoothstep(.12,.48,expression));
  fragColor=vec4(clamp(col,0.,1.),1.);
}`;
