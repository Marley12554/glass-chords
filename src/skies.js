// ---------- The skies ----------
// Every sky has a soft part, painted small and stretched, and a crisp part for
// anything that must stay sharp. T is how far we have travelled, t is time,
// E is how strongly the music is swelling right now.
const GLSL = `#version 300 es
precision highp float;
uniform vec2 R; uniform float T, t, E;
out vec4 O;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
const mat2 M=mat2(1.6,1.2,-1.2,1.6);
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n(p); p=M*p+7.3; a*=.5; } return s/.97; }
float fbm3(vec2 p){ float a=.5,s=0.; for(int i=0;i<3;i++){ s+=a*n(p); p=M*p+7.3; a*=.5; } return s/.875; }
// One drifting layer of stars. s: spacing in px, v: speed, d: how many cells are lit.
vec3 stars(vec2 px,float s,float v,float d,float seed,float size){
  vec2 g=(px+vec2(T*v,0.))/s, id=floor(g), f=fract(g)-.5;
  float r=h(id+seed); if(r>d) return vec3(0);
  float k=r/d, big=fract(k*57.3), w=fract(k*91.7);
  vec2 q=(f-(vec2(h(id+seed+7.),h(id+seed+13.))-.5)*.6)*s;
  float z=size*mix(.45,1.25,big*big), l=length(q);
  float tw=.6+.4*sin(t*(1.2+3.*w)+k*80.)+E*.5*w;
  float c=exp(-l*l/(z*z))+.10*exp(-l/(z*3.2));
  if(big>.82){ vec2 a=abs(q); float len=z*6.5*(1.+E*.5);
    c+=.75*(exp(-a.x/(z*.42))*exp(-a.y/len*2.2)+exp(-a.y/(z*.42))*exp(-a.x/len*2.2)); }
  c*=smoothstep(.5,.36,max(abs(f.x),abs(f.y)));
  return c*tw*mix(vec3(.65,.8,1.),vec3(1.,.9,.78),w);
}
`;

const SKIES = [
  {
    id: 'nebula', name: 'Nebula', dot: 'radial-gradient(circle at 60% 40%,#ff9ec4 0,#7a5cff 22%,#1b4fd0 48%,#040a2a 85%)',
    soft: `vec3 soft(vec2 p){
      vec2 q=p*1.25+vec2(T*.045,0.);
      vec2 a=vec2(fbm(q+vec2(0.,t*.008)),fbm(q+vec2(5.2,1.3)));
      vec2 b=vec2(fbm(q+2.1*a+vec2(1.7,9.2)),fbm(q+2.1*a+vec2(8.3,2.8)-t*.006));
      float f=fbm(q+2.3*b);
      float g=smoothstep(.34,.80,f), lane=fbm(q*2.3+a*2.6+4.);
      vec3 c=mix(vec3(.004,.008,.036),vec3(.010,.030,.115),smoothstep(-.6,.6,p.y+.4*f));
      c+=vec3(.02,.13,.56)*pow(g,1.5)*1.15;
      c+=vec3(.62,.09,.40)*smoothstep(.50,.80,b.x)*g*1.05;
      c+=vec3(.05,.60,.82)*pow(smoothstep(.42,.80,b.y+.25*(f-.5)),2.)*g*.75;
      c+=vec3(1.,.50,.46)*pow(smoothstep(.57,.84,f),2.2)*(.62+.45*E);
      c*=mix(1.15,.16,smoothstep(.47,.70,lane)*(1.-.5*g));
      return c*1.15; }`,
    crisp: `vec3 crisp(vec2 px,vec2 p,vec3 c){
      float dust=1.-.5*smoothstep(.5,.75,n(p*3.+T*.05));
      return c+(stars(px,26.,2.5,.34,3.,.55)*.55+stars(px,54.,6.,.42,17.,.85)*.85+stars(px,132.,15.,.45,41.,1.35)+stars(px,320.,34.,.5,77.,2.1)*1.15)*dust; }`
  },
  {
    id: 'solar', name: 'Solar sky', dot: 'radial-gradient(circle at 50% 66%,#fffbe0 0 12%,#ffd25e 26%,#f07f2e 52%,#3b5fb0 92%)',
    soft: `
    float cloud(vec2 q){ return smoothstep(.50,.80,fbm(q+1.1*fbm3(q*.6+3.))); }
    vec3 soft(vec2 p){
      vec2 s=vec2(.10,-.01); float l=length(p-s)/pow(clamp(R.x/R.y,.4,1.),.9), y=p.y;
      vec3 c=mix(vec3(1.05,.42,.10),vec3(.98,.50,.16),smoothstep(-.2,.1,y));
      c=mix(c,vec3(.50,.36,.50),smoothstep(.10,.34,y)); c=mix(c,vec3(.05,.20,.58),smoothstep(.22,.56,y));
      c=mix(c,vec3(.34,.07,.09),smoothstep(-.08,-.52,y));
      c=mix(c,vec3(.06,.17,.50),smoothstep(.35,1.0,l)*smoothstep(-.12,.35,y)*.8);
      float ang=atan(p.y-s.y,p.x-s.x);
      float ray=fbm3(vec2(cos(ang)*3.2+T*.02,sin(ang)*3.2+t*.05))*fbm3(vec2(cos(ang)*8.-T*.03,sin(ang)*8.+t*.04));
      c+=vec3(1.1,.62,.22)*ray*2.1*exp(-l*2.1)*(1.+.5*E);
      vec2 q=vec2(p.x*1.25,p.y*2.3)+vec2(T*.055,0.);
      vec2 d=normalize(s-p)*vec2(.08,.14);
      float a=cloud(q)*smoothstep(.07,.26,l), b=cloud(q+d); float lit=clamp(.45+(a-b)*1.7,0.,1.);
      float near=exp(-l*1.5);
      vec3 dark=mix(vec3(.13,.13,.36),vec3(.55,.13,.10),near), light=mix(vec3(1.05,.50,.40),vec3(1.9,1.25,.55),near);
      c=mix(c,mix(dark,light,lit*lit*lit),a*.9);
      c+=vec3(1.4,.80,.30)*pow(1.-abs(a*2.-1.),4.)*near*.7;
      vec2 q2=vec2(p.x*.9,p.y*2.8)+vec2(T*.13+9.,2.); float a2=cloud(q2)*smoothstep(.02,-.34,y), b2=cloud(q2+d*1.3);
      c=mix(c,mix(vec3(.20,.045,.09),vec3(1.2,.46,.15),pow(clamp(.4+(a2-b2)*1.6,0.,1.),2.)),a2*.85);
      c+=vec3(1.3,.95,.50)*(exp(-max(l-.09,0.)*26.)*1.2+exp(-l*5.5)*.8*(1.+.35*E)+exp(-l*2.4)*.22);
      return c*.74; }`,
    crisp: `vec3 crisp(vec2 px,vec2 p,vec3 c){
      vec2 s=vec2(.10,-.01); float l=length(p-s)/pow(clamp(R.x/R.y,.4,1.),.9);
      c+=vec3(1.0,.74,.36)*smoothstep(.17,.0,l);
      vec2 up=px+vec2(sin(t*.3+px.y*.01)*9.,t*9.);
      return c+vec3(1.,.82,.5)*(stars(up,88.,22.,.36,5.,1.1).r*.65+stars(up,210.,44.,.4,9.,1.9).r*.7); }`
  },
  {
    id: 'aurora', name: 'Aurora', dot: 'linear-gradient(160deg,#0a1440 8%,#6a4fd0 30%,#2fe0a0 52%,#0d4a52 72%,#02060f 90%)',
    soft: `vec3 soft(vec2 p){
      float x=p.x+T*.03;
      vec3 c=mix(vec3(.012,.07,.12),vec3(.008,.018,.07),smoothstep(-.4,.45,p.y));
      for(int i=0;i<4;i++){ float k=float(i);
        float bend=.16*sin(x*(1.3+.35*k)+k*2.1+t*.07)+.13*(n(vec2(x*1.9+k*9.,t*.06))-.5)*2.;
        float y=p.y+.16-k*.085-bend;
        float sx=x*(7.+k*2.)+3.*bend+k*13.;
        float rays=.35+.9*n(vec2(sx*2.2,t*.22+k))*n(vec2(sx*.55+4.,t*.1));
        float a=smoothstep(-.012,.035,y)*exp(-max(y,0.)*(4.2-.4*k))*rays;
        a*=smoothstep(.15,.7,n(vec2(x*1.1+k*3.7,t*.05+k*5.)));
        vec3 g=mix(vec3(.10,1.,.52),vec3(.12,.60,.95),smoothstep(.04,.24,y)); g=mix(g,vec3(.62,.22,.92),smoothstep(.17,.46,y));
        c+=g*a*(.95-.13*k)*(1.+.55*E); }
      return c; }`,
    crisp: `
    float ridge(float x,float f,float s){ return (fbm(vec2(x*f,s))-.5); }
    vec3 crisp(vec2 px,vec2 p,vec3 c){
      float lum=dot(c,vec3(.3,.5,.2));
      c+=(stars(px,30.,1.2,.3,3.,.55)*.6+stars(px,78.,2.2,.4,23.,.95))*smoothstep(-.3,.0,p.y)*(1.-.7*clamp(lum*1.6,0.,1.));
      float e=1.5/R.y;
      float a=-.245+.30*ridge(p.x+T*.018,1.7,4.), b=-.345+.30*ridge(p.x+T*.045,2.3,19.), d=-.455+.16*ridge(p.x+T*.10,4.2,31.);
      float snow=smoothstep(.42,.66,fbm(vec2((p.x+T*.018)*7.+p.y*9.,p.y*15.)))*smoothstep(-.20,0.,p.y-a+.10);
      c=mix(c,vec3(.022,.085,.115)+vec3(.10,.24,.25)*snow*(1.+.5*E),smoothstep(a+e,a-e,p.y));
      c=mix(c,vec3(.010,.040,.062)+vec3(.02,.07,.07)*smoothstep(b-.05,b,p.y),smoothstep(b+e,b-e,p.y));
      float tx=(p.x+T*.10)*34., id=floor(tx), tf=abs(fract(tx)-.5); float th=.055*(.35+h(vec2(id,2.)));
      float tree=d+max(0.,th*(1.-tf*2.6));
      c=mix(c,vec3(.004,.014,.024),smoothstep(tree+e,tree-e,p.y));
      return c+vec3(.8,.95,1.)*stars(px-vec2(sin(t*.4+px.y*.01)*14.,-t*24.),150.,30.,.42,61.,1.5).g*.45; }`
  },
  {
    id: 'dusk', name: 'Rose dusk', dot: 'linear-gradient(180deg,#33296b 8%,#b5568f 38%,#ffac86 60%,#7a3f74 88%)',
    soft: `
    // the top edge of a row of round cloud heads
    float heads(float x,float seed){ float m=0., id=floor(x);
      for(int j=-1;j<=1;j++){ float i=id+float(j), r=.42+.48*h(vec2(i,seed)), q=x-(i+.5+.5*(h(vec2(i,seed+4.))-.5)); m=max(m,sqrt(max(r*r-q*q,0.))); } return m; }
    vec3 soft(vec2 p){
      float y=p.y; vec2 s=vec2(.10,.02);
      vec3 c=mix(vec3(1.15,.66,.42),vec3(.86,.33,.42),smoothstep(-.02,.17,y)); c=mix(c,vec3(.34,.17,.46),smoothstep(.11,.33,y)); c=mix(c,vec3(.075,.07,.27),smoothstep(.26,.54,y));
      c+=vec3(1.2,.62,.30)*exp(-length((p-s)*vec2(1.,1.7))*3.8)*(.75+.3*E);
      float w=fbm(vec2(p.x*1.0+T*.03,p.y*8.+2.)); c=mix(c,vec3(1.1,.50,.46),smoothstep(.54,.82,w)*.55*smoothstep(.44,.08,y));
      for(int i=0;i<10;i++){ float k=float(i), f=k/9.;
        float sc=mix(9.,2.6,f), x=p.x*sc+T*(.06+.24*f)+k*17.3, jitter=.25*(n(vec2(x*2.6,k+y*sc*2.))-.5);
        float lift=n(vec2(x*.33,k*5.));
        float top=.035-.062*k*(.72+.28*f)+(heads(x+jitter,k)*.55+heads(x*2.3+jitter,k+30.)*.20+lift*.55-.55)/sc*1.15;
        float d=top-y, m=smoothstep(0.,.010+.006*f,d); if(m<=0.) continue;
        float depth=d*sc, near=exp(-abs(p.x-s.x)*1.5);
        vec3 hi=mix(vec3(1.25,.66,.50),vec3(.80,.31,.52),f), lo=mix(vec3(.74,.31,.44),vec3(.13,.065,.25),f);
        vec3 q=mix(hi,lo,smoothstep(0.,.62,depth+.22*(n(vec2(x*3.,y*sc*3.))-.5)));
        q+=vec3(1.3,.72,.42)*exp(-depth*9.)*(.16+.65*near)*(1.-.45*f);
        c=mix(c,q,m*.96); }
      return c; }`,
    crisp: `vec3 crisp(vec2 px,vec2 p,vec3 c){
      vec2 m=p-vec2(-.20,.30); float e=1.5/R.y; float disc=smoothstep(.036+e,.036-e,length(m))*smoothstep(.034-e,.034+e,length(m-vec2(.016,.010)));
      c=mix(c,vec3(2.6,2.4,2.2),disc*.95)+vec3(.9,.7,.75)*exp(-length(m)*16.)*.16;
      return c+(stars(px,46.,1.2,.3,3.,.6)*.75+stars(px,120.,2.6,.4,29.,1.1))*smoothstep(.08,.40,p.y); }`
  },
  {
    id: 'water', name: 'Deep water', dot: 'radial-gradient(circle at 45% 12%,#e0fff6 0 8%,#4fd8d8 28%,#0c7aa0 56%,#02203f 92%)',
    soft: `vec3 soft(vec2 p){
      float y=p.y+.5;
      vec3 c=mix(vec3(.003,.035,.11),vec3(.012,.20,.36),smoothstep(0.,.55,y)); c=mix(c,vec3(.08,.56,.68),smoothstep(.5,1.08,y));
      vec2 s=vec2(-.22,.92); vec2 v=p-s; float a=atan(v.x,-v.y);
      float r=n(vec2(a*9.+T*.10,t*.10))*.65+n(vec2(a*21.-t*.07+T*.16,t*.13+7.))*.45;
      c+=vec3(.42,.95,.90)*pow(r,3.2)*1.15*smoothstep(-.12,1.05,y)*(1.+.6*E);
      c+=vec3(.6,1.,.92)*exp(-length(v*vec2(1.,1.6))*3.3)*.85;
      vec2 q=vec2(p.x/(1.35-y)*2.6+T*.10,3./(1.35-y)); float ca=0.;
      for(int i=0;i<3;i++){ float k=float(i); ca+=1.-abs(2.*n(q*(1.5+k)+vec2(t*.3,-t*.2)*(k-.8))-1.); }
      c+=vec3(.55,1.,.95)*pow(ca/3.,6.)*smoothstep(.72,1.08,y)*.9;
      float bed=fbm(vec2(p.x*2.1+T*.09,1.))*.19-.50-.02; c=mix(c,vec3(.004,.05,.11)+.10*c,smoothstep(.05,-.04,p.y-bed));
      return c; }`,
    crisp: `
    float bub(vec2 px,float s,float v,float up,float seed,float size){
      vec2 g=(px+vec2(T*v+sin(t*.8+px.y*.012)*6.,t*up))/s, id=floor(g), f=fract(g)-.5; float r=h(id+seed); if(r>.34) return 0.;
      float k=r/.34; vec2 q=(f-(vec2(h(id+seed+7.),h(id+seed+13.))-.5)*.6)*s; float z=size*(.4+k), l=length(q);
      return (smoothstep(1.3,0.,abs(l-z))*.6+smoothstep(z,0.,l)*.10+smoothstep(z*.36,0.,length(q+z*.38))*.95)*smoothstep(.5,.4,max(abs(f.x),abs(f.y))); }
    vec3 crisp(vec2 px,vec2 p,vec3 c){
      c+=vec3(.6,1.,.95)*(bub(px,170.,26.,30.,5.,6.5)*.8+bub(px,96.,14.,19.,15.,3.)*.55+bub(px,340.,46.,44.,25.,12.)*.7);
      return c+vec3(.6,1.,.9)*(stars(px+vec2(0.,t*3.),40.,5.,.35,3.,.7).g*.40+stars(px+vec2(0.,t*5.),95.,12.,.4,33.,1.2).g*.5); }`
  },
  {
    id: 'sea', name: 'Moonlit sea', dot: 'radial-gradient(circle at 50% 34%,#fffdf0 0 15%,#9fbfe6 22%,#2c4f8c 48%,#050b1e 88%)',
    soft: `vec3 soft(vec2 p){
      vec2 s=vec2(.02,.215); float l=length(p-s)/pow(clamp(R.x/R.y,.4,1.),.6), hz=-.03;
      vec3 c=mix(vec3(.12,.21,.38),vec3(.014,.032,.10),smoothstep(-.03,.46,p.y));
      c+=vec3(.50,.66,.95)*(exp(-l*8.)*.65+exp(-l*2.7)*.26)*(1.+.3*E);
      vec2 q=vec2(p.x*1.2+T*.04,p.y*3.3); float a=smoothstep(.45,.82,fbm(q+.8*fbm3(q+4.))), b=smoothstep(.45,.82,fbm(q+normalize(s-p)*.12+.8*fbm3(q+4.)));
      c=mix(c,mix(vec3(.030,.055,.13),vec3(.55,.68,.92),clamp(.22+(a-b)*1.5,0.,1.)*exp(-l*2.6)*1.5),a*.8);
      if(p.y<hz){ float d=hz-p.y; vec3 w=mix(vec3(.075,.15,.29),vec3(.006,.016,.052),smoothstep(0.,.42,d));
        float path=exp(-pow((p.x-s.x)/(.07+d*.62),2.)); w+=vec3(.45,.62,.90)*path*.30; c=w; }
      return c; }`,
    crisp: `vec3 crisp(vec2 px,vec2 p,vec3 c){
      vec2 s=vec2(.02,.215); float l=length(p-s)/pow(clamp(R.x/R.y,.4,1.),.6), hz=-.03, e=1.5/R.y;
      c+=(stars(px,34.,.8,.28,3.,.55)*.6+stars(px,90.,1.5,.36,23.,1.))*smoothstep(.02,.22,p.y)*smoothstep(.07,.26,l);
      vec2 m=normalize(p-s)*l/.078; float shade=.70+.32*smoothstep(.36,.62,fbm(m*1.5+8.))-.12*smoothstep(.5,.72,fbm(m*3.4+2.));
      c=mix(c,vec3(1.45,1.62,1.85)*shade*shade,smoothstep(.078+e,.078-e,l));
      if(p.y<hz){ float d=hz-p.y, z=.10/(d+.012); vec2 q=vec2((p.x-s.x)*z*9.+T*.5,z*9.);
        float wv=n(q*vec2(.8,2.4)+vec2(t*.35,t*.9))*.6+n(q*vec2(1.9,5.2)+vec2(-t*.5,t*1.3))*.4;
        float path=exp(-pow((p.x-s.x)/(.045+d*.50),2.));
        float g=smoothstep(.60-.14*path,.80,wv)*path, g2=smoothstep(.70,.86,wv);
        c+=vec3(.95,.97,.92)*g*(.95+.5*E)+vec3(.20,.33,.55)*g2*.22; c+=vec3(.35,.5,.75)*exp(-d*60.)*.18; }
      return c; }`
  },
  {
    id: 'desert', name: 'Desert', dot: 'linear-gradient(168deg,#3d4a78 6%,#e9a06a 40%,#ffd9a0 50%,#c8662f 54%,#7a2f1c 92%)',
    soft: `vec3 soft(vec2 p){
      float y=p.y; vec2 s=vec2(-.13,.02); float l=length(p-s);
      vec3 c=mix(vec3(1.15,.62,.30),vec3(.72,.34,.27),smoothstep(-.02,.18,y)); c=mix(c,vec3(.24,.19,.33),smoothstep(.12,.36,y)); c=mix(c,vec3(.05,.07,.19),smoothstep(.30,.58,y));
      c+=vec3(1.2,.62,.24)*(exp(-l*6.)*.75+exp(-l*2.2)*.28)*(1.+.35*E);
      float w=fbm(vec2(p.x*1.1+T*.05,y*6.5)+.5*fbm3(vec2(p.x*2.,y*5.))); // long veils of dust in the air
      c=mix(c,vec3(1.05,.52,.30),smoothstep(.50,.82,w)*.45*smoothstep(.46,.02,y));
      return c; }`,
    crisp: `
    vec3 crisp(vec2 px,vec2 p,vec3 c){
      float e=1.5/R.y, asp=clamp(R.x/R.y,.45,1.6);
      c+=(stars(px,40.,.8,.28,3.,.55)*.6+stars(px,110.,1.4,.34,23.,.95))*smoothstep(.20,.42,p.y);
      vec2 m1=p-vec2(asp*.27,.395), m2=p-vec2(asp*.27-.085,.44); // two moons, lit from the horizon
      float a1=smoothstep(.040+e,.040-e,length(m1)), a2=smoothstep(.017+e,.017-e,length(m2));
      c=mix(c,vec3(1.35,1.05,.86)*(.35+.65*smoothstep(-.03,.03,dot(m1,normalize(vec2(-.6,-.8)))))*(.86+.2*n(m1*70.)),a1*.92);
      c=mix(c,vec3(1.1,.98,1.02)*(.3+.7*smoothstep(-.012,.012,dot(m2,normalize(vec2(-.6,-.8))))),a2*.85);
      vec2 s=vec2(-.13,.02); float l=length(p-s); c=mix(c,vec3(3.2,2.2,1.15),smoothstep(.050+e,.050-e,l));
      for(int i=0;i<5;i++){ float k=float(i), f=k/4.;
        float sc=mix(4.2,.95,f), x=p.x*sc+T*mix(.020,.085,f)*sc+k*13.7, id=floor(x), u=fract(x);
        float a=h(vec2(id,k)), b=h(vec2(id+1.,k)), pk=.66; // each dune: a long slope up to a sharp crest, then a steep drop
        float shape=u<pk?mix(0.,1.,pow(u/pk,1.7)):pow(1.-(u-pk)/(1.-pk),1.35);
        float roll=n(vec2(x*.45,k*7.))-.5;
        float top=mix(-.015,-.36,f)+(shape*(.42+.58*a)*.20+roll*.15)*mix(.30,1.,f);
        float d=top-p.y, m=smoothstep(-e,e,d); if(m<=0.) continue;
        // The steep side is in shadow: a face that starts wide at the crest line and closes to a point further down.
        float dd=d*sc, reach=mix(.30,.62,b)*mix(.8,1.,f), z=clamp(dd/reach,0.,1.), wind=.05*sin(dd*11.+a*6.)*z;
        float crest=pk-.30*z*(.4+.6*a)+wind, foot=mix(.995,crest,pow(z,1.25)), soft_=.006+dd*.05;
        float lit=1.-smoothstep(crest-soft_,crest+soft_,u)*(1.-smoothstep(foot-soft_-.01,foot+.002,u))*(1.-smoothstep(.75,1.,z));
        float near=exp(-abs(p.x-s.x)*1.3);
        vec3 sun=mix(vec3(1.02,.50,.26),vec3(.70,.27,.115),f)*(1.+.40*near), shade=mix(vec3(.55,.24,.20),vec3(.13,.045,.055),f);
        float rip=sin((dd*150.+n(vec2(x*7.,dd*16.))*7.+x*24.)*mix(.5,1.,f)); // wind ripples
        vec3 q=mix(shade,sun*(1.-.58*smoothstep(0.,.60,dd)),lit*.92); q*=1.+.075*rip*smoothstep(.03,.16,dd)*f*(.4+.6*lit);
        q+=vec3(1.3,.75,.36)*exp(-d*mix(260.,120.,f))*(.20+.6*near)*(1.-.35*f); // the crest catches the sun
        q=mix(q,vec3(1.02,.50,.29),(1.-f)*.50*(1.-.3*E)); // haze with distance
        float blow=exp(-abs(d-.004)*90.)*smoothstep(.45,.85,fbm3(vec2(x*5.+t*.9,d*60.+k)))*(.3+.7*E); q+=vec3(1.,.62,.36)*blow*.35*f;
        c=mix(c,q,m); }
      vec2 up=px+vec2(t*46.,sin(t*.5+px.x*.008)*14.); // grains carried on the wind
      c+=vec3(1.,.66,.36)*(stars(up,64.,30.,.36,5.,.8).r*.45+stars(up*vec2(1.,1.15),170.,60.,.36,9.,1.5).r*.5)*smoothstep(.30,-.10,p.y);
      return c*.88; }`
  },
  {
    // Four colours that flow into each other. pal holds them, multi turns them into a travelling rainbow.
    id: 'gradient', name: 'Colors', dot: 'conic-gradient(#ff5f7a,#ffb54a,#f6e55f,#3fe0a0,#4fb8ff,#8a6bff,#ff5fc8,#ff5f7a)',
    soft: `uniform vec3 pal[4]; uniform float multi;
    vec3 soft(vec2 p){
      vec2 q=vec2(p.x/pow(clamp(R.x/R.y,.4,1.8),.8),p.y)*1.9; float a=t*.21+T*.08; // same amount of colour on a phone as on a wide screen
      q+=.42*vec2(sin(q.y*2.3+a),cos(q.x*2.0-a*.83)); q+=.26*vec2(sin(q.y*3.7-a*1.21+1.7),cos(q.x*3.3+a*.94+.6));
      float x=.5+.5*sin(q.x*2.1+a*.7), y=.5+.5*sin(q.y*2.5-a*.55+q.x*.8), z=.5+.5*sin((q.x-q.y)*2.2+a*.61+2.);
      vec3 c=mix(mix(pal[0],pal[1],smoothstep(.18,.82,x)),mix(pal[2],pal[3],smoothstep(.18,.82,z)),smoothstep(.15,.85,y));
      float hue=q.x*.40+q.y*.46+a*.20; vec3 r=pow(.5+.5*cos(6.2832*(hue-vec3(0.,.333,.667))),vec3(1.25)); r=mix(r,vec3(dot(r,vec3(.33))),.08)*(.50+.50*y);
      c=mix(c,r,multi);
      float fold=pow(1.-abs(2.*fract((q.x*.8+q.y*.6)*.9+a*.09)-1.),6.); // soft folds of light, like silk
      return c*(.80+.30*x*z)+c*fold*(.35+.6*E); }`,
    crisp: `vec3 crisp(vec2 px,vec2 p,vec3 c){ return c*.92+(c+.12)*stars(px,120.,10.,.30,41.,1.1).g*.35; }`
  }
];
// Each palette: four deep colours, so white text stays readable on top.
const PALETTES = [
  { id: 'multi', name: 'Multicolor', c: ['#d8304f', '#d9862a', '#1f9e78', '#4a4be0'], multi: 1 },
  { id: 'violet', name: 'Violet', c: ['#2a0f6b', '#7a3ff0', '#3c1fb0', '#c44fe0'] },
  { id: 'ocean', name: 'Ocean', c: ['#04285e', '#0f86c9', '#0a4aa8', '#22c0c4'] },
  { id: 'emerald', name: 'Emerald', c: ['#03382f', '#12a06a', '#0a6a5c', '#79c94a'] },
  { id: 'rose', name: 'Rose', c: ['#5a0f3c', '#e8487f', '#a12466', '#ff8f7a'] },
  { id: 'ember', name: 'Ember', c: ['#4a0c10', '#e0461c', '#9c1f1a', '#f59a2c'] },
  { id: 'sunset', name: 'Sunset', c: ['#3a1470', '#f0633f', '#b02a74', '#f7a63c'] },
  { id: 'midnight', name: 'Midnight', c: ['#04061c', '#1c2f7a', '#0a1240', '#4a3f9a'] }
];
