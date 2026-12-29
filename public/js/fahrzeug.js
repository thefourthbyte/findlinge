// Fahrzeuge: glatte Karosserie aus Querschnitten; Scheiben, Fugen, Leuchten, Grill und Schmutz entstehen je Bildpunkt
import {T,C,halo,SICHT} from './kern.js';import {gitter,kurve} from './stoff.js';import {front,heck,türschild,LOCH,NR,FR} from './front.js';import {felge} from './raeder.js';import {mergeGeometries} from './kern.js';
const {sin,cos,PI,abs,min,max,sign,sqrt}=Math;
const VERT='attribute vec3 ruhe;attribute vec4 gA,gB,gC,gD;varying vec3 wR;varying vec4 wA,wB,wC,wD;\n';
// Zwei Stoffe aus derselben Form: die Karosserie mit ausgesparten Fenstern (innen dunkel ausgeschlagen) und das durchsichtige Glas darin
export const wagenM=new T.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.15,side:T.DoubleSide,shadowSide:T.DoubleSide}),glasM=new T.MeshStandardMaterial({vertexColors:true,roughness:.06,metalness:0,transparent:true,depthWrite:false});
const bauM=glas=>s=>{Object.assign(s.uniforms,SICHT);s.vertexShader=VERT+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwR=ruhe;wA=gA;wB=gB;wC=gC;wD=gD;');
 // gA: Teil (0 Karosserie, 1 Rad, 2 Kunststoff), Licht an, Bauart, halbe Länge · gB: Frontscheibe unten/oben, Heckscheibe oben/unten · gC: Gürtel, Dach, Mittelsäule, Schweller · gD: Radmitte vorn/hinten, Radius, halbe Breite
 s.fragmentShader=(glas?'#define GLAS\n':'')+`uniform vec2 pc;uniform float pd,pr;varying vec3 wR;varying vec4 wA,wB,wC,wD;float wRo,wMe,wGl;vec3 wEm;
float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
float wn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=dot(i.z,17.),b=a+17.;return mix(mix(mix(wh(i.xy+a),wh(i.xy+vec2(1,0)+a),f.x),mix(wh(i.xy+vec2(0,1)+a),wh(i.xy+vec2(1,1)+a),f.x),f.y),mix(mix(wh(i.xy+b),wh(i.xy+vec2(1,0)+b),f.x),mix(wh(i.xy+vec2(0,1)+b),wh(i.xy+vec2(1,1)+b),f.x),f.y),f.z);}
// Tarnanstrich: große Flecken in Braun und Schwarz mit scharfem Rand
vec3 tarn(vec3 c,vec3 q){float a=wn3(q*1.05+vec3(3.,1.,7.))*.66+wn3(q*2.7+9.)*.25+wn3(q*8.+4.)*.09,b=wn3(q*.95+vec3(41.,8.,2.))*.66+wn3(q*2.5+57.)*.25+wn3(q*8.3+5.)*.09;float w=.006+length(fwidth(q))*.35;c=mix(c,vec3(.082,.058,.037),smoothstep(.585-w,.585+w,a));return mix(c,vec3(.020,.021,.020),smoothstep(.615-w,.615+w,b));}
float kante(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
${LOCH}`+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
{float q=distance(gl_FragCoord.xy,pc)/pr;if(wC.y>1.7&&pd-vViewPosition.z>1.1&&pd>1.&&q<1.){float th=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));if(th>smoothstep(.6,1.,q)*.94+.015)discard;}}`).replace('#include <color_fragment>',`#include <color_fragment>
 vec3 c=diffuseColor.rgb,p=wR;if(wA.y>1.5)c=tarn(c,p);float ax=abs(p.x),L=wA.w,fa=wA.z,art=fa>9.5?fa-10.:fa;wRo=.28;wMe=.12;wGl=1.;wEm=vec3(0.);
 if(wA.x<.5){if(p.z>L-.85&&loch(p.xy,fa))discard;float fw=length(fwidth(p)),lin=.0045+fw*.6,be=wC.x,da=wC.y,H=da-be,sei=smoothstep(.62,.8,ax/wD.w);
  float dv=length(vec2(p.z-wD.x,p.y-wD.z)),dh=length(vec2(p.z-wD.y,p.y-wD.z)),rk=wD.z*1.2;if(min(dv,dh)<rk&&ax>wD.w-.34)discard;
  float rad=smoothstep(rk+.05,rk+.045-fw,min(dv,dh))*step(ax,9.)*sei;
  float sw=smoothstep(wC.w+.012,wC.w,p.y);float t=clamp((p.y-be)/H,0.,1.);
  // Seitenscheiben zwischen den Säulen
  float zv=mix(wB.x,wB.y,t)-.13,zh=mix(wB.w,wB.z,t)+(art>2.5&&art<3.5?.05:.15);float g=min(min(zv-p.z,p.z-zh),min(p.y-be-.035,da-.105-p.y));if(art>4.5)g=min(g,p.z-wC.z-.02);
  float eck=min(g,(zv-p.z)*.8)-(art>4.5?.03:0.);float saule=abs(p.z-wC.z)-.032;float glas=smoothstep(-fw,fw,eck)*step(.45,ax/wD.w);float rand=smoothstep(-.028-fw,-.028+fw,eck)*step(.45,ax/wD.w)*(1.-glas);
  // Front- und Heckscheibe
  float br=mix(wD.w-.12,wD.w-.3,t);float vs=min(min(wB.x-.05-p.z,p.z-wB.y-.05),br-.03-ax);if(p.y<be-.01)vs=-1.;float hs=min(min(p.z-wB.w-.03,wB.z-.05-p.z),br-.05-ax);if(p.y<be+.03||art>4.5)hs=-1.;
  float fg=max(smoothstep(-fw,fw,vs),smoothstep(-fw,fw,hs)),fr=max(smoothstep(-.03-fw,-.03+fw,vs),smoothstep(-.03-fw,-.03+fw,hs))*(1.-fg);if(p.z<zv+.1&&p.z>zh-.1&&ax>br-.02){fg=0.;fr=0.;}
  float sl=glas*(1.-smoothstep(fw,-fw,saule));float gl=max(sl,fg),ru=max(max(rand,fr),glas-sl);
  #ifdef GLAS
  if(gl<.5)discard;
  #else
  if(gl>.5)discard;
  #endif
  // Fugen
  float fu=0.;float tu=step(wC.w+.04,p.y)*step(p.y,da-.07)*sei;float zf=wB.x-.1,zm=wC.z,zr=min(wB.w+.75,wD.y+.32);
  fu=max(fu,tu*(1.-smoothstep(lin*.5,lin,abs(p.z-zf)))*step(p.y,be+.03));fu=max(fu,tu*(1.-smoothstep(lin*.5,lin,abs(p.z-zm))));if(art<4.5&&abs(art-2.)>.5)fu=max(fu,tu*(1.-smoothstep(lin*.5,lin,abs(p.z-zr)))*step(p.y,be+.03)*step(rk,dh));
  fu=max(fu,sei*(1.-smoothstep(lin*.5,lin,abs(p.y-wC.w-.055)))*step(zr,p.z)*step(p.z,zf));
  fu=max(fu,(1.-smoothstep(lin*.5,lin,abs(ax-wD.w*.8+.05*(p.z-wB.x))))*step(wB.x+.02,p.z)*step(p.z,L-.16)*step(be-.2,p.y));
  fu=max(fu,(1.-smoothstep(lin*.5,lin,abs(p.z-L+.16)))*step(ax,wD.w*.8)*step(be-.25,p.y)*(1.-sei));
  float griff=0.;for(int i=0;i<2;i++){float z=i==0?zm+.13:zr+.13;if(i==1&&(art>4.5||abs(art-2.)<.5))break;float k=kante(vec2(p.z-z,p.y-be+.085),vec2(.085,.018),.014);griff=max(griff,smoothstep(fw,-fw,k)*sei);float ku=kante(vec2(p.z-z,p.y-be+.09),vec2(.095,.034),.03);c*=1.-.45*smoothstep(fw+.012,-fw,ku)*sei*(1.-smoothstep(fw,-fw,k));}
  c*=.97+.06*wn(p.zx*3.);c=mix(c,c*1.25+.01,griff);c*=1.-.14*smoothstep(.02,.0,abs(p.y-be+.2-.03*p.z))*sei*step(p.y,be-.2+.03*p.z);
  {float kt=kante(vec2(p.z-zr+.34,p.y-be+.2),vec2(.085,.075),.03);float se=step(p.x,0.);c=mix(c,vec3(.008),(1.-smoothstep(lin*.4,lin,abs(kt)))*sei*se*.9*step(art,4.5));c*=1.+.10*smoothstep(fw,-fw,kt)*sei*se*smoothstep(-.06,.06,p.y-be+.2);
   // Kanten der Fugen fangen etwas Licht
   float zl=min(abs(p.z-zf+.007),abs(p.z-zm+.007));c*=1.+.22*tu*(1.-smoothstep(0.,.006+fw,zl))*step(p.y,be+.03);
   float lei=smoothstep(fw,-fw,kante(vec2(p.y-mix(wC.w,be,.40),0.),vec2(.034,1.),.02))*sei*step(rk+.02,min(dv,dh))*step(-L+.42,p.z)*step(p.z,L-.5);c=mix(c,vec3(.016)+.05*smoothstep(.01,.03,p.y-mix(wC.w,be,.40)),lei);wGl*=1.-lei*.8;wRo=mix(wRo,.7,lei);
   float sb=smoothstep(.013,.010,length(vec2(p.z-zm-.27,p.y-be+.088)))*sei;c=mix(c,vec3(.03),sb);}
  c=mix(c,vec3(.006),fu*.92);
  // Front
  if(p.z>L-.62){c=mix(c,vec3(.006),(1.-smoothstep(lin*.5,lin,abs(p.y-be+.325)))*step(L-.45,p.z)*.8);}
  // Heck
  if(p.z<-L+.5){float hoch=(art<.5||art>1.5)?1.:0.;

   c=mix(c,vec3(.006),(1.-smoothstep(lin*.5,lin,abs(ax-wD.w*.72)))*step(be-.36,p.y)*step(p.y,mix(be+.02,da-.05,hoch))*step(p.z,-L+.35)*.9);c=mix(c,vec3(.006),(1.-smoothstep(lin*.5,lin,abs(p.y-be+.36)))*step(ax,wD.w*.72)*step(p.z,-L+.35)*.9);}
  c=mix(c,vec3(.018),max(sw,rad));wGl*=1.-max(sw,rad)*.85;wRo=mix(wRo,.8,max(sw,rad));
  c=mix(c,vec3(.01),ru);wRo=mix(wRo,.5,ru);wGl*=1.-.6*ru;
  c=mix(c,vec3(.012,.018,.018),gl);wRo=mix(wRo,.06,gl);if(gl>.5)wGl=2.;
  // Straßenschmutz
  float sm=smoothstep(.75,.2,p.y)*(.35+.65*wn(p.zy*vec2(5.,11.)+p.x))+.6*smoothstep(.12,.0,min(dv,dh)-rk)*wn(p.zy*14.);c=mix(c,vec3(.13,.11,.085),clamp(sm*.5,0.,.55)*(1.-gl));wGl*=1.-clamp(sm,0.,1.)*.5;wRo+=sm*.3;
  // Spritzer hinter den Rädern, je näher desto feiner
  {float hv=p.z-wD.x,hh_=p.z-wD.y;float zo=max(smoothstep(-1.0,-.45,hv)*step(hv,-.4),smoothstep(-.9,-.45,hh_)*step(hh_,-.4))*smoothstep(1.05,.35,p.y)*sei;vec2 g=p.zy*vec2(31.,27.)+vec2(wn(p.zy*9.),wn(p.yz*8.))*1.6;float d0=wh(floor(g)),d1=length((fract(g)-.5-.7*(vec2(wh(floor(g)+3.),wh(floor(g)+7.))-.5))*vec2(1.,.7+.6*d0));c=mix(c,vec3(.15,.125,.095),zo*step(.70,d0)*smoothstep(.10+.16*wh(floor(g)+11.),.03,d1)*.75*(1.-gl)*smoothstep(.02,.006,fw));}
  #ifndef GLAS
  if(!gl_FrontFacing){c=mix(vec3(.022,.023,.024),vec3(.16,.155,.145),smoothstep(be+.02,da-.02,p.y));wRo=.95;wGl=0.;wMe=0.;wEm=vec3(0.);}
  #endif
  }
 else if(wA.x<1.5){float r=length(p.yz)/wD.z,a=atan(p.y,p.z);wGl=.25;if(r>.7){c=vec3(.017)*(.8+.5*wn(vec2(a*30.,r*40.)));wRo=.88;wGl=.04;if(r>.965){float pr1=step(.2,fract(a*21.+abs(p.x)*9.))*step(.12,abs(fract(p.x*17.)-.5));c*=.45+.75*pr1;}c=mix(c,vec3(.1,.085,.065),.35*wn(vec2(a*7.,r*9.)));}
  else{float n=wB.x,sp=abs(fract(a/6.28318*n)-.5)*2.;float w=mix(.38,.62,smoothstep(.2,.62,r));float sl=smoothstep(w+.07,w-.03,sp)*smoothstep(.2,.26,r)*smoothstep(.63,.6,r);c=mix(c,vec3(.01),sl*.95);c*=1.-.35*smoothstep(.02,.0,abs(r-.66));c=mix(c,c*.4,smoothstep(.17,.15,r)*.7);float bo=length(vec2(fract(a/6.28318*5.)-.5,(r-.21)*7.));c=mix(c,vec3(.02),smoothstep(.12,.08,bo));wRo=.35;wMe=.6;wGl=.6*(1.-sl);c=mix(c,vec3(.12,.1,.08),.3*wn(p.yz*12.));}}
 else{wRo=wB.x>0.?wB.x:.75;wGl=wB.x>0.?wB.y:.12;wMe=wB.x>0.?wB.z:.1;c*=.88+.24*wn(p.zy*40.+p.x*9.);wEm=c*wB.w*3.;
  if(wB.w<.01){float sm=smoothstep(1.35,.1,p.y)*(.3+.7*wn3(p*vec3(3.2,5.5,3.2)))*step(.5,wA.w);c=mix(c,vec3(.105,.085,.058),clamp(sm*.75,0.,.7));wGl*=1.-clamp(sm,0.,1.)*.7;wRo=mix(wRo,.92,clamp(sm,0.,1.));float lf=wn(vec2(p.z*26.+p.x*31.,p.y*2.2));c*=1.-.16*step(.5,wA.w)*smoothstep(.55,.95,lf);}}
 diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(wRo,.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=wMe;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {vec3 V=normalize(vViewPosition),N=normal,R=reflect(-V,N);vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),re=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz);float y=dot(R,up),x=dot(R,re);float fr=pow(1.-clamp(dot(V,N),0.,1.),4.);
 #ifdef USE_FOG
 vec3 F=fogColor;
 #else
 vec3 F=vec3(.3);
 #endif
 float ba=.06+.13*wn(vec2(x*9.,2.))+.05*wn(vec2(x*31.,5.));vec3 hi=mix(F*.95,F*1.9+.012,smoothstep(.1,.9,y));vec3 sp=mix(F*.16,hi,smoothstep(ba-.03,ba+.05,y));sp=mix(sp,F*.3,smoothstep(.0,-.25,y));
 float st=wA.x<.5?(wGl>1.5?.10+.80*fr:(.055+.6*fr)*wGl):(.04+.3*fr+wMe*.30)*wGl;
 #ifdef GLAS
 float al=wA.x>1.5?clamp(.10+.70*fr,0.,.9):clamp(.40+.55*fr,0.,.95);diffuseColor.a=al;totalEmissiveRadiance+=sp*st/al;
 #else
 totalEmissiveRadiance+=sp*st+wEm;
 #endif
 }`)};
wagenM.onBeforeCompile=bauM(0);glasM.onBeforeCompile=bauM(1);wagenM.customProgramCacheKey=()=>'wagen6';glasM.customProgramCacheKey=()=>'glas6';
// ---------- Bauarten: z, halbe Breite, unten, Gürtel, oben ----------
const BA={
 kombi:{r:.335,rv:1.42,rh:-1.35,b:.02,s:5,T:[[-2.33,.70,.5,.78,.8],[-2.31,.8,.36,.88,1.0],[-2.22,.87,.27,.93,1.2],[-2.02,.9,.24,.95,1.42],[-1.2,.91,.185,.95,1.475],[-.2,.91,.18,.94,1.48],[.42,.91,.18,.93,1.4],[.85,.905,.18,.915,1.17],[1.2,.9,.185,.895,.965],[1.7,.89,.185,.855,.915],[2.06,.875,.21,.815,.878],[2.23,.85,.25,.775,.845],[2.31,.80,.31,.73,.80],[2.35,.73,.38,.68,.74]],sch:[1.22,.4,-1.98,-2.26],g:.93,d:1.475},
 limo:{r:.35,rv:1.5,rh:-1.48,b:.0,s:10,T:[[-2.46,.74,.5,.74,.76],[-2.43,.84,.36,.86,.92],[-2.3,.9,.27,.93,.985],[-1.75,.92,.23,.945,1.01],[-1.25,.925,.18,.945,1.2],[-.65,.925,.175,.94,1.41],[0,.925,.175,.935,1.43],[.4,.925,.175,.925,1.37],[.85,.92,.175,.91,1.14],[1.22,.915,.18,.89,.95],[1.8,.905,.185,.86,.915],[2.2,.885,.21,.82,.880],[2.37,.86,.25,.785,.855],[2.45,.81,.31,.74,.815],[2.49,.74,.38,.69,.755]],sch:[1.24,.4,-.72,-1.6],g:.925,d:1.425},
 klein:{r:.3,rv:1.16,rh:-1.12,b:.15,s:6,T:[[-1.83,.68,.48,.8,.82],[-1.81,.77,.34,.9,1.05],[-1.7,.82,.27,.95,1.33],[-1.4,.84,.23,.96,1.46],[-.5,.85,.18,.95,1.5],[.25,.85,.18,.94,1.45],[.75,.845,.18,.93,1.2],[1.12,.84,.185,.9,.98],[1.45,.83,.22,.865,.935],[1.68,.80,.26,.82,.89],[1.79,.75,.31,.77,.845],[1.84,.68,.38,.71,.775]],sch:[1.13,.28,-1.42,-1.76],g:.94,d:1.49},
 gelände:{r:.4,rv:1.38,rh:-1.36,b:.02,s:6,e:.17,T:[[-2.2,.84,.4,1.1,1.2],[-2.18,.88,.3,1.16,1.6],[-2.1,.9,.29,1.18,1.86],[-1.5,.9,.29,1.18,1.92],[0,.9,.29,1.17,1.93],[.5,.9,.29,1.16,1.89],[.68,.9,.29,1.15,1.7],[.92,.9,.29,1.14,1.24],[1.5,.89,.29,1.12,1.19],[2.05,.885,.3,1.085,1.145],[2.17,.86,.36,1.045,1.115],[2.2,.81,.43,1.02,1.085]],sch:[.94,.56,-1.98,-2.17],g:1.17,d:1.92},
 kasten:{r:.36,rv:1.75,rh:-1.7,b:.72,s:5,e:.22,T:[[-2.72,.82,.5,1.1,1.6],[-2.7,.92,.34,1.18,1.9],[-2.6,.97,.28,1.2,2.02],[-1,.98,.26,1.2,2.08],[.6,.98,.26,1.19,2.06],[1.05,.97,.26,1.17,1.96],[1.6,.96,.27,1.13,1.52],[2.02,.94,.28,1.08,1.18],[2.4,.92,.29,1.0,1.06],[2.6,.88,.32,.93,.99],[2.68,.82,.37,.87,.93],[2.72,.75,.43,.80,.86]],sch:[2.02,1.12,-9,-9.4],g:1.19,d:2.05}};
BA.leichen={...BA.kombi,b:-.05,T:BA.kombi.T.map(q=>q.map((v,i)=>i?v:v<-1?v-.45:v)),sch:[1.22,.4,-2.42,-2.7],rh:-1.75};
BA.luxus={...BA.limo,s:5,T:BA.limo.T.map(q=>q.map((v,i)=>i==0?(v>1.5?v+(v-1.5)*.06:v):v))};
const ART={...NR};
export const merk=(g,f,A,B,C4,D)=>{const n=g.attributes.position.count,c=C(f),K=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(K,i*3);g.setAttribute('color',new T.BufferAttribute(K,3));for(const[k,v]of[['gA',A],['gB',B],['gC',C4],['gD',D]]){const a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set(v,i*4);g.setAttribute(k,new T.BufferAttribute(a,4))}g.setAttribute('ruhe',g.attributes.position.clone());return g};
const drehen=g=>{const I=g.index.array;for(let i=0;i<I.length;i+=3){const a=I[i];I[i]=I[i+1];I[i+1]=a}g.computeVertexNormals();return g};
// Einzelteile zusammenfassen: [Form, Farbe, Rauheit, Glanz, Metall, Leuchten]
export const misch=(L,da=0,schmutz=0)=>{const q=L.map(([h,...r])=>{h=h.index?h.toNonIndexed():h;if(!h.attributes.normal)h.computeVertexNormals();return[h,...r]}),n=q.reduce((a,[h])=>a+h.attributes.position.count,0),mk=k=>new Float32Array(n*k),p=mk(3),m=mk(3),f=mk(3),A=mk(4),B=mk(4),O=mk(4);let i=0;for(const[h,farbe,ro=.7,gl=.15,me=0,le=0,ta=0]of q){const c=C(farbe),z=h.attributes.position.count;p.set(h.attributes.position.array,i*3);m.set(h.attributes.normal.array,i*3);for(let j=i;j<i+z;j++){c.toArray(f,j*3);A[j*4]=2;A[j*4+1]=ta?2:0;A[j*4+3]=schmutz;O[j*4+1]=da;B.set([ro,gl,me,le],j*4)}i+=z}const g=new T.BufferGeometry();for(const[k,v,s]of[['position',p,3],['normal',m,3],['color',f,3],['gA',A,4],['gB',B,4],['gC',O,4],['gD',O.slice(),4]])g.setAttribute(k,new T.BufferAttribute(v,s));g.setAttribute('ruhe',g.attributes.position.clone());return g};
export const kissen=(b,h,t,e=.42)=>{const g=new T.SphereGeometry(1,20,14),p=g.attributes.position,f=v=>sign(v)*abs(v)**e;for(let i=0;i<p.count;i++)p.setXYZ(i,f(p.getX(i))*b/2,f(p.getY(i))*h/2,f(p.getZ(i))*t/2);g.computeVertexNormals();return g},qu=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
export const rohr=(P,r=.02,n=0,s=8)=>new T.TubeGeometry(new T.CatmullRomCurve3(P.map(q=>new T.Vector3(...q)),false,'catmullrom',n?.5:.02),n||P.length*6,r,s,false),ecke=(P,r)=>{// Ecken eines Rohrs runden
 const o=[P[0]];for(let i=1;i<P.length-1;i++){const[a,b,c]=[P[i-1],P[i],P[i+1]].map(q=>new T.Vector3(...q)),u=a.clone().sub(b),v=c.clone().sub(b),k=min(r,u.length()*.45,v.length()*.45);u.setLength(k);v.setLength(k);for(const t of[0,.25,.5,.75,1]){const m=1-t;o.push(b.clone().addScaledVector(u,m*m).addScaledVector(v,t*t).toArray())}}o.push(P.at(-1));return o};
const FEST={};// fertige Formen je Bauart, nur Farbe wechselt
export const netz=g=>{const m=new T.Mesh(g,wagenM);m.castShadow=m.receiveShadow=true;return m};
function form(art){if(FEST[art])return FEST[art];const o=BA[art],f=kurve(o.T),z0=o.T[0][0],z1=o.T.at(-1)[0],e=o.e||.3,W=max(...o.T.map(q=>q[1]));
 const quer=(s,u)=>{// s Seite, u 0 unten … 1 oben Mitte
  return(z,m)=>{let[w,yb,be,to]=f(z);w*=m;const my=(yb+to)/2;let x,y;if(u<.12){x=u/.12*w*.84;y=yb}else if(u<.5){const q=(u-.12)/.38;y=yb+(be-yb)*q;x=w*(1-.16*(1-q)**7)-w*.03*q*q-.012*(1-abs(q*2-1))*0}else{const q=(u-.5)*2,a=q*PI/2,h=max(.01,to-be);y=be+h*sin(a)**(e+.12);x=w*.97*cos(a)**e;x-=min(1,h/.35)*.34*(y-be)*cos(a)**e}y=my+(y-my)*m;return[s*max(0,x),y,z]}};
 const V=84,U=72,g=gitter(U,V,(u,v)=>{const a=u*2,s=a<=1?1:-1,q=a<=1?a:2-a;let z,m=1;const k=.018;if(v<k){m=max(.001,sin(v/k*PI/2));z=z0-.0}else if(v>1-k){m=max(.001,sin((1-v)/k*PI/2));z=z1+.0}else{const t=(v-k)/(1-2*k);z=z0+(z1-z0)*(.55*t+.45*(.5-.5*cos(PI*t)))}return quer(s,q)(z,m)},1);
 const P=g.attributes.position,N=g.attributes.normal;let su=0;for(let i=0;i<P.count;i++)su+=N.getY(i)*(P.getY(i)-.7);if(su<0)drehen(g);
 const st=g.userData;g.userData={fest:1};const sp=(x,y,z,a,b,c)=>new T.SphereGeometry(1,14,10).scale(a,b,c).translate(x,y,z);
 // Radkästen, Unterboden, Außenspiegel, Stoßleisten
 const K=[];const bx=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);K.push(bx(W*1.3,.3,(z1-z0)*.86,0,f(0)[1]+.24,0));for(const z of[o.rv,o.rh])if(z>-8){const q=o.r*1.42,yu=f(z)[1]+.02,bh=max(.02,o.r-yu);for(const s of[-1,1])K.push(new T.CylinderGeometry(q,q,W*.5,22,1,false,0,PI).rotateZ(PI/2).translate(s*W*.68,o.r,z),bx(W*.5,bh,q*2,s*W*.68,yu+bh/2,z));K.push(bx(W*1.5,.07,.07,0,o.r,z))}
 const spz=o.sch[0]-.28,spy=o.g+.09,spx=f(spz)[0];const S=[];if(art!='lkw')for(const s of[-1,1]){const g=kissen(.2,art=='gelände'||art=='kasten'?.21:.135,.12,.5);S.push(g.translate(s*(spx+.13),spy+.02,spz))}
 const ob=(x,z)=>{let y=f(z)[3],b=9;for(let i=0;i<=40;i++){const q=quer(1,.5+i/80)(z,1),k=abs(q[0]-abs(x));if(k<b){b=k;y=q[1]}}return y},X=anbau(art,o,f,W,z0,z1,spx,spy,spz,ob),XS=S.push(...(X.S||[])),ctx={f,quer,W,z0,z1,kissen,rohr,ob,o},fr=front(art,ctx),hk=heck(art,ctx);S.push(...fr.S);if(hk){S.push(...hk.S);for(const k of['X','L','G'])fr[k].push(...hk[k])}
 const j=(L)=>{const q=L.map(h=>{const r=h.index?h:h;for(const k in r.attributes)if(!['position','normal'].includes(k))r.deleteAttribute(k);return r.toNonIndexed()});const n=q.reduce((a,h)=>a+h.attributes.position.count,0),p=new Float32Array(n*3),m=new Float32Array(n*3);let i=0;for(const h of q){p.set(h.attributes.position.array,i);m.set(h.attributes.normal.array,i);i+=h.attributes.position.array.length}const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(p,3));r.setAttribute('normal',new T.BufferAttribute(m,3));return r};
 return FEST[art]={o,g,K:j(K),S:j(S),X:misch([...X,...fr.X],o.d>1.7?3:0),fr,hk,f,breit:(z,y)=>{const a=quer(1,.12)(z,1);let p=a;for(let i=1;i<=30;i++){const v=quer(1,.12+.88*i/30)(z,1);if(v[1]>=y)return p[0]+(v[0]-p[0])*max(0,min(1,(y-p[1])/max(1e-5,v[1]-p[1])));p=v}return p[0]},LA:fr.L.length&&[0,1].map(a=>misch(fr.L.map(([h,c,le,...r])=>[h.clone(),c,r[0]??.2,r[1]??.5,0,a?le:art=='luxus'?le*.5:0]),o.d>1.7?3:0)),LG:fr.G.length&&misch(fr.G,o.d>1.7?3:0),W,z0,z1,vn:f(z1-.02),hn:f(z0+.02)}}
// Alles, was an und in einem Wagen steckt: Sitze, Lenkrad, Armaturen, Wischer, Griffe, Spiegel, Schmutzfänger, Auspuff. Der Geländewagen trägt dazu Bügel, Trittrohre, Dachträger und Leiter
function anbau(art,o,f,W,z0,z1,spx,spy,spz,ob){const L=[],p=(g,c,...r)=>L.push([g,c,...r]),
  // Kleinteile außen: Seitenblinker, Regenrinnen, Zierleisten, Antenne, Schalthebel; am Kastenwagen Schiebetür, Sicken und Dachträger mit Leiter
  beiwerk=()=>{const edel=/limo|luxus|leichen/.test(art),sei=(z,y)=>{const[w,u,b]=f(z),q=min(1,max(0,(y-u)/(b-u)));return w*(1-.16*(1-q)**7)-w*.03*q*q};for(const s of[-1,1]){const zb=o.rv-o.r*1.32,yb=g-.23;p(kissen(.014,.030,.075,.5).translate(s*(sei(zb,yb)+.004),yb,zb),'#b8661a',.2,.9);
   const N=12,za=s0-.42,ze=max(s1<o.sch[2]?s1:o.sch[2],z0+.45),R_=[];for(let i=0;i<=N;i++){const z=s1-.12+(min(-.4,o.sch[2]>-5?o.sch[2]+.25:z0+.4)-(s1-.12))*i/N,x=W*.655;R_.push([s*x,ob(x,z)+.003,z])}p(rohr(R_,.007,24,5),SW,.7,.1);
   if(edel){const Q=[],e=o.sch[3]+.42;for(let i=0;i<=16;i++){const z=s0-.20+(e-s0+.20)*i/16;Q.push([s*(f(z)[0]*.97+.005),g+.012,z])}p(rohr(Q,.0065,34,6),'#c3c8ca',.18,1,.85)}
   p(kissen(.05,.012,.30,.4).translate(s*(sei(s0-1.1,o.T[5][2]+.02)-.02),o.T[5][2]+.055,s0-1.1),'#0f1011',.9,.05)}
   if(edel)p(kissen(.040,.055,.15,.6).translate(0,d+.012,art=='leichen'?-1.6:-.55),SW,.35,.5);p(new T.CylinderGeometry(.007,.009,.17,8).rotateX(-.25).translate(0,g-.16,s0-.72),'#17191a',.6,.2);p(new T.SphereGeometry(.024,12,8).translate(0,g-.07,s0-.745),'#111314',.4,.4);
   for(const s of[-1,1])p(kissen(.055,.018,.016,.4).translate(s*.12,g*.735,z0-.006),'#d9d6c6',.3,.6,.2);
   if(art=='kasten'){const yo=1.62,li=(z,y0,y1,s)=>{const Q=[];for(let i=0;i<=8;i++){const y=y0+(y1-y0)*i/8,w=f(z),h=w[3]-w[2],q=y<=w[2]?sei(z,y):(()=>{const a=Math.asin(min(1,((y-w[2])/h)**(1/.34)));let x=w[0]*.97*cos(a)**.22;return x-min(1,h/.35)*.34*(y-w[2])*cos(a)**.22})();Q.push([s*(q+.003),y,z])}return Q};
    for(const s of[-1,1]){for(const z of[.60,-.62])p(rohr(li(z,.46,1.86,s),.006,20,5),SW,.8,.05);p(kissen(.028,.045,1.55,.25).translate(s*(sei(-1.45,1.04)+.012),1.04,-1.45),'#25292b',.6,.25,.3);p(kissen(.03,.035,.17,.35).translate(s*(sei(.42,1.08)+.012),1.08,.42),SW,.6,.2);
     for(const[a,b]of[[.48,-.50],[-.76,-2.34]]){const u=li(a-.02,1.24,yo,s),v=li(b+.02,1.24,yo,s);L.S.push(rohr([...u,...v.reverse(),u[0]],.011,60,6))}}
    for(const z of[.55,-.35,-1.25,-2.15]){for(const s of[-1,1])p(new T.CylinderGeometry(.013,.018,.12,8).translate(s*.62,ob(.62,z)+.05,z),'#2a2e30',.5,.3,.4);p(rohr([[-.68,d+.07,z],[.68,d+.07,z]],.017,6,8),'#8f9698',.35,.6,.7)}for(const x of[-.02,.34]){p(new T.BoxGeometry(.03,.055,3.0).translate(x,d+.12,-.8),'#a9aeb0',.35,.6,.7)}for(let i=0;i<10;i++)p(rohr([[-.02,d+.12,.55-i*.30],[.34,d+.12,.55-i*.30]],.013,4,7),'#a9aeb0',.35,.6,.7);p(new T.CylinderGeometry(.055,.055,2.4,16).rotateX(PI/2).translate(-.42,d+.145,-.8),'#c8642a',.5,.3);for(const z of[.2,-1.7])p(new T.TorusGeometry(.058,.008,6,18).translate(-.42,d+.145,z),SW)}},SW='#101214',GR='#24282a',[s0,s1]=o.sch,g=o.g,d=o.d,lkw=art=='lkw',gel=art=='gelände',zS=s1-(lkw?.5:.36),yS=d-(gel||art=='kasten'?1.04:1.0),H=d-g;
 // Innenraum
 const sitz=(x,z,b=.46)=>{p(kissen(b,.15,.48).translate(x,yS-.06,z+.03),GR,.95,0);p(kissen(b,.64,.13).rotateX(-.2).translate(x,yS+.26,z-.26),GR,.95,0);if(b<.6){p(kissen(.25,.17,.09).rotateX(-.12).translate(x,yS+.70,z-.35),GR,.95,0);for(const s of[-1,1])p(new T.CylinderGeometry(.006,.006,.12,6).translate(x+s*.06,yS+.59,z-.335),'#8b9092',.35,.4,.8)}else for(const s of[-1,1])p(kissen(.24,.14,.08).translate(x+s*b*.3,yS+.62,z-.34),GR,.95,0)};
 const xS=W*.42;sitz(xS,zS);sitz(-xS,zS);if(/kombi|limo|klein|gelände|luxus/.test(art))sitz(0,zS-.92,W*1.42);if(art=='leichen'){p(kissen(.62,.40,1.95,.3).translate(0,g-.10,-1.45),'#3a2417',.35,.5);p(kissen(.44,.12,1.75,.4).translate(0,g+.12,-1.45),'#4a2e1d',.3,.6);for(const s of[-1,1])p(rohr([[s*.32,g-.12,-.8],[s*.35,g-.10,-1.0],[s*.35,g-.10,-1.9],[s*.32,g-.12,-2.1]],.012,18),'#a58a4c',.3,.6,.8)}
 const zA=s0-(lkw?.40:.30);p(kissen(W*1.64,.26,.5,.35).translate(0,g-.075,zA),'#16181a',.9,.03);p(kissen(.36,.12,.2,.5).translate(xS,g+.055,zA-.16),'#121416',.9,.03);p(kissen(.24,.2,.05,.3).rotateX(-.25).translate(0,g-.06,zA-.25),'#0c0d0e',.3,.5);
 {const lr=new T.TorusGeometry(.185,.014,8,28),n=new T.CylinderGeometry(.05,.05,.03,14).rotateX(PI/2),sp1=qu(.34,.028,.014),sp2=qu(.028,.17,.014,0,-.09);for(const q of[lr,n,sp1,sp2])p(q.rotateX(-.42).translate(xS,g+.015,zA-.40),'#141516',.6,.12);p(new T.CylinderGeometry(.025,.03,.22,8).rotateX(PI/2-.42).translate(xS,g-.03,zA-.30),'#141516',.8,.05)}
 const zI=s1+.03+(lkw?.1:0);p(kissen(.23,.065,.03,.4).translate(0,d-.20,zI),SW,.5,.2);p(qu(.012,.07,.012,0,d-.15,zI+.012),SW);
 if(gel){// Duftbaum am Rückspiegel
  const b=new T.Shape();b.moveTo(0,.055);for(const[x,y]of[[.018,.03],[.010,.03],[.026,.005],[.014,.005],[.034,-.028],[.007,-.028],[.007,-.045],[-.007,-.045],[-.007,-.028],[-.034,-.028],[-.014,.005],[-.026,.005],[-.010,.03],[-.018,.03]])b.lineTo(x,y);p(new T.ShapeGeometry(b).rotateY(.3).translate(.03,d-.33,zI-.02),'#2f6b3a',.8,0);p(new T.ShapeGeometry(b).rotateY(PI+.3).translate(.03,d-.33,zI-.022),'#2f6b3a',.8,0);p(new T.CylinderGeometry(.0015,.0015,.09,5).translate(.03,d-.255,zI-.02),'#c9c4b4')}
 // Wischer liegen unten auf der Scheibe
 const ws=(x,t,h=.008)=>{const z=s0+(s1-s0)*t;return[x,ob(x,z)+h,z+h*.5]};if(s0-s1>.2)for(const x of[W*.56,-W*.04]){p(rohr([ws(x,.0,.004),ws(x-.10,.10,.016),ws(x-.29,.15,.013)],.007,12,6),SW,.6,.1);p(rohr([ws(x-.06,.10,.002),ws(x-.28,.14,.002),ws(x-.52,.15,.002)],.0055,14,5),'#060707',.8,0)}
 // Außenspiegel: Arm und Glas, Türgriffe, Schmutzfänger, Auspuff, Antenne
 for(const s of[-1,1]){const hs=gel||art=='kasten'?.17:.10;if(!lkw){p(rohr([[s*(spx-.02),spy-.05,spz+.02],[s*(spx+.05),spy-.045,spz+.01],[s*(spx+.10),spy-.02,spz]],.017,8),SW,.7,.1);p(kissen(.165,hs,.008,.35).translate(s*(spx+.13),spy+.02,spz-.06),'#7f8f98',.05,2.4,.9)}
  const zm=o.b,zr=min(o.sch[3]+.75,o.rh+.32);for(const z of(art=='kasten'||lkw||art=='klein'?[zm+.13]:[zm+.13,zr+.13])){const w=f(z)[0];p(rohr([[s*(w-.022),g-.082,z-.082],[s*(w+.016),g-.078,z-.066],[s*(w+.021),g-.077,z],[s*(w+.016),g-.078,z+.066],[s*(w-.022),g-.082,z+.082]],.0105,14,7),gel?SW:'#6d7376',gel?.6:.3,gel?.15:.7,gel?0:.6)}
  if(!lkw)for(const z of[o.rv,o.rh])p(kissen(.24,.26,.014,.3).translate(s*(W-.14),o.r*.62,z-o.r-.075),SW,.95,.02)}
 if(!lkw&&art!='luxus'){p(new T.CylinderGeometry(.03,.03,.2,12,1,true).rotateX(PI/2).translate(-W*.55,.3,z0+.02),'#8d9294',.4,.5,.8);p(new T.CylinderGeometry(.027,.027,.2,12,1,true).rotateX(PI/2).translate(-W*.55,.3,z0+.02),'#0b0b0b');p(rohr([[-W*.55,.30,z0+.1],[-W*.5,.27,z0+.6],[-W*.3,.25,z0+1.2]],.028,10),'#3a3431',.9,.05);const t=[W*.66,d-.02,zS-1.0];if(!gel)p(new T.CylinderGeometry(.003,.005,.42,5).rotateX(-.7).translate(0,d+.13,zS-.25),SW)}
 L.S=[];if(!lkw&&!gel){beiwerk();return L}if(!gel)return L;
 // ---------- Geländewagen ----------
 const ST='#1a1d1f',b=(P,r,k=.06)=>rohr(ecke(P,k),r,0,9);for(const z of[o.rv,o.rh])for(const s of[-1,1]){const t=new T.TorusGeometry(o.r*1.27,.052,9,30,PI*1.06).rotateZ(-PI*.03).rotateY(PI/2);t.scale(1.15,1,1);p(t.translate(s*(W-.012),o.r,z),SW,.85,.07);for(let i=0;i<7;i++){const a=PI*(.08+.14*i);p(new T.SphereGeometry(.0085,8,6).translate(s*(W+.045),o.r+sin(a)*o.r*1.27,z+cos(a)*o.r*1.27),'#3a3f41',.4,.3,.5)}}
 for(const s of[-1,1]){// Trittrohr mit Auflagen
  p(b([[s*(W-.14),.42,.86],[s*(W+.05),.35,.84],[s*(W+.05),.35,-.80],[s*(W-.14),.42,-.82]],.033,.10),ST,.45,.25,.2);for(const z of[.42,-.32])p(kissen(.09,.018,.36,.3).translate(s*(W+.05),.385,z),'#0a0b0b',.95,0);
  for(const y of[.62,1.0])for(const z of[o.sch[0]-.1,o.b])p(new T.CylinderGeometry(.013,.013,.085,8).translate(s*(f(z)[0]+.006),y,z+.012),SW,.6,.1);
  // Dachträger
  p(b([[s*.67,d-.03,.34],[s*.67,d+.09,.30],[s*.67,d+.09,-1.78],[s*.67,d-.03,-1.84]],.018,.07),ST,.5,.2,.2);for(const z of[-.35,-1.1])p(rohr([[s*.67,d+.09,z],[s*.68,d-.02,z]],.014),ST,.5,.2);p(b([[s*.67,d+.20,.26],[s*.67,d+.20,-1.76]],.013),ST,.5,.2);for(const z of[.24,-.35,-1.1,-1.74])p(rohr([[s*.67,d+.09,z],[s*.67,d+.20,z]],.010),ST,.5,.2)}
 for(let i=0;i<8;i++)p(rohr([[-.67,d+.075,.22-i*.27],[.67,d+.075,.22-i*.27]],.012),ST,.5,.2);p(rohr([[-.67,d+.20,.26],[.67,d+.20,.26]],.013),ST,.5,.2);p(rohr([[-.67,d+.20,-1.76],[.67,d+.20,-1.76]],.013),ST,.5,.2);
 // Ladung: Alukiste, Plane, Kanister, Spaten
 p(kissen(.62,.27,.46,.16).translate(.26,d+.225,-1.36),'#8f9698',.42,.7,.7);p(kissen(.635,.035,.475,.14).translate(.26,d+.335,-1.36),'#7d8486',.4,.7,.7);for(const x of[.10,.42]){p(qu(.05,.075,.012,x,d+.30,-1.122),'#5d6466',.35,.8,.8);p(qu(.035,.285,.485,x,d+.226,-1.36),'#3b3a2c',.95,0)}
 p(new T.CylinderGeometry(.095,.095,1.0,18).rotateZ(PI/2).scale(1,.92,1).translate(-.02,d+.18,-.86),'#4d4f3a',.95,.02);for(const x of[-.34,.30])p(new T.TorusGeometry(.097,.008,6,20).rotateY(PI/2).scale(1,.93,1).translate(x,d+.18,-.86),'#1c1d18',.9,0);
 p(kissen(.17,.36,.33,.2).rotateX(PI/2).translate(-.47,d+.18,-1.38),'#4a5236',.6,.25,.1);p(new T.CylinderGeometry(.022,.022,.03,10).rotateX(PI/2).translate(-.47,d+.22,-1.19),'#2b2f22',.5,.3);
 p(new T.CylinderGeometry(.014,.014,.85,8).rotateX(PI/2).translate(.60,d+.115,-.30),'#8a6a45',.8,.05);p(kissen(.17,.012,.24,.4).translate(.60,d+.115,.20),'#5a5f61',.45,.5,.7);
 // Ersatzrad sitzt außen an der Tür (Rad kommt in wagen()), Leiter, Rammbügel mit Zusatzleuchten, Haken, Unterfahrschutz, Ansaugrohr, Antenne
 p(new T.CylinderGeometry(.09,.13,.10,16).rotateX(PI/2).translate(-.14,1.08,z0-.02),ST,.6,.15);
 for(const x of[.50,.72])p(b([[x,.62,z0-.035],[x,.66,z0-.085],[x,1.86,z0-.055],[x,d+.09,z0+.10],[x,d+.09,z0+.36]],.013,.05),ST,.45,.25,.2);for(let i=0;i<5;i++)p(rohr([[.50,.80+i*.23,z0-.082+i*.005],[.72,.80+i*.23,z0-.082+i*.005]],.011),ST,.45,.25,.2);
 const zB=z1+.115;p(kissen(1.66,.15,.13,.22).translate(0,.50,z1+.035),SW,.85,.08);for(const s of[-1,1])p(kissen(.2,.15,.26,.3).rotateY(s*.5).translate(s*.80,.50,z1-.045),SW,.85,.08);
 p(b([[-.46,.46,zB-.06],[-.46,.60,zB],[-.40,.99,zB-.005],[.40,.99,zB-.005],[.46,.60,zB],[.46,.46,zB-.06]],.026,.11),ST,.42,.3,.25);p(rohr([[-.445,.70,zB],[.445,.70,zB]],.020),ST,.42,.3,.25);
 for(const s of[-1,1]){p(new T.CylinderGeometry(.088,.068,.075,24).rotateX(PI/2).translate(s*.235,.845,zB+.015),SW,.5,.2);p(new T.CylinderGeometry(.078,.078,.01,24).rotateX(PI/2).translate(s*.235,.845,zB+.053),'#c9cfcf',.12,1.1,.2);p(new T.TorusGeometry(.081,.007,8,26).translate(s*.235,.845,zB+.055),'#8d9396',.3,.7,.8);p(new T.TorusGeometry(.036,.012,8,16,PI*1.3).rotateZ(-PI*.15).rotateY(PI/2).translate(s*.62,.44,zB-.01),'#8c2a1c',.5,.3,.2)}
 
 const xK=-(W+.022);p(b([[xK+.03,1.02,1.12],[xK-.005,1.06,1.02],[xK+.005,1.17,.94],[xK+.085,d-.06,.63],[xK+.085,d+.05,.60]],.032,.07),SW,.75,.1);p(kissen(.11,.17,.12,.35).translate(xK+.085,d+.12,.615),SW,.75,.1);p(kissen(.075,.10,.01,.3).translate(xK+.085,d+.125,.677),'#050606',.95,0);
 p(new T.CylinderGeometry(.0025,.0055,1.05,6).rotateX(-.12).translate(W-.12,1.62,1.02),SW);p(new T.CylinderGeometry(.013,.018,.05,8).translate(W-.12,1.11,1.08),SW);
 return L}
const RAD={};// Räder je Bauart nur einmal bauen
export function rad(r,breit,art='kombi',hinten=0,hoch=0){const key=[r,breit,art,hinten].join();let g=RAD[key];if(!g){const Q=[[-.46,.70],[-.5,.74],[-.49,.93],[-.42,.985],[-.12,1],[.12,1],[.42,.985],[.49,.93],[.5,.82],[.485,.735],[.45,.70]],k=gitter(36,Q.length-1,(u,_,i,k)=>{const a=u*2*PI,[x,q]=Q[k];return[x*breit,cos(a)*q*r,sin(a)*q*r]},1),P=k.attributes.position,N=k.attributes.normal;let s=0;for(let i=0;i<P.count;i++)s+=N.getY(i)*P.getY(i);if(s<0)drehen(k);merk(k,'#17181a',[1,0,0,0],[5,0,0,0],[0,hoch,0,0],[0,0,r,0]);g=RAD[key]=mergeGeometries([k.toNonIndexed(),misch(felge(art,r,breit,hinten),hoch)]);g.userData.fest=1}return netz(g)}
const SCHI={};const schildM=t=>{if(SCHI[t])return SCHI[t];const c=document.createElement('canvas');c.width=256;c.height=56;const g=c.getContext('2d');g.fillStyle='#e9e8e2';g.fillRect(0,0,256,56);g.fillStyle='#1f4fa0';g.fillRect(0,0,24,56);g.fillStyle='#e8e4c8';g.font='bold 15px sans-serif';g.fillText('D',7,48);g.strokeStyle='#17181a';g.lineWidth=3;g.strokeRect(1.5,1.5,253,53);g.fillStyle='#17181a';g.font='600 40px "Barlow Condensed",sans-serif';g.textAlign='center';g.fillText(t,140,43);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;const m=SCHI[t]=new T.MeshStandardMaterial({map:x,roughness:.6});m.dispose=()=>{};return m};let sn=0;
// art: kombi, limo, klein, gelände, kasten, leichen · c Lack · an Licht · schild
export function wagen(art='kombi',{c='#5b6a70',an=0,schild,tür,tarn}={}){const F=form(art),{o}=F,G=new T.Group(),L=(F.z1-F.z0)/2,mz=(F.z1+F.z0)/2;G.userData.länge=L*2;
 const A=[0,tarn?2:an?1:0,ART[art],F.z1],B=[...o.sch],K=[o.g,o.d,o.b,o.T[5][2]+.035],D=[o.rv,o.rh,o.r,F.W],kg=F.g.clone();kg.userData={};
 // Heck- und Frontabstand getrennt: Schatten des Shaders rechnet mit symmetrischer Länge
 if(Math.abs(mz)>.02)A[3]=F.z1;G.add(netz(merk(kg,c,A,B,K,D)));const gs=new T.Mesh(kg,glasM);gs.renderOrder=2;gs.userData.glas=1;G.add(gs);G.add(netz(merk(F.K.clone(),'#0d0e0f',[2,0,0,0],[.8,.1,0,0],K,D)));G.add(netz(merk(F.S.clone(),c,[2,tarn?2:0,0,0],[.3,1,.1,0],K,D)));G.add(netz(F.X));if(F.LA)G.add(netz(F.LA[an?1:0]));if(F.LG){const q=new T.Mesh(F.LG,glasM);q.renderOrder=3;G.add(q)}G.userData.sitz=[F.W*.42,o.d-(art=='gelände'||art=='kasten'?1.04:1),o.sch[1]-(art=='lkw'?.5:.36)];if(art=='gelände'){const m=rad(.37,.22,'gelände',0,3),h=new T.Group();h.position.set(-.14,1.08,F.z0-.17);h.rotation.y=PI/2;h.add(m);G.add(h)}
 const R=G.userData.räder=[],hoch=o.d>1.7?3:0;for(const z of[o.rv,o.rh])for(const s of[-1,1]){const m=rad(o.r,art=='gelände'?.26:art=='lkw'?.30:.21,art,0,hoch);const h=new T.Group();h.position.set(s*(F.W-.115),o.r,z);if(s<0)h.rotation.y=PI;h.add(m);h.userData.s=s;h.userData.v=z>0;G.add(h);R.push(h)}
 const t=schild||['GÖR·KN 417','SPN·LZ 87','CB·RA 1036','GÖR·HE 22','BZ·UK 530','SPN·MO 7'][sn++%6];for(const v of[1,-1]){const m=new T.Mesh(new T.PlaneGeometry(.52,.114),schildM(t));const gl_=art=='gelände';m.position.set(gl_&&v<0?-.52:0,v>0?gl_?.57:F.fr.ys??.45:gl_?.60:/limo|luxus/.test(art)?.62:.66,v>0?F.fr.schild??F.z1+(gl_?.105:.018):F.hk?.schild??F.z0-.018);if(v<0)m.rotation.y=PI;G.add(m)}
 if(an){for(const s of[-1,1]){G.add(halo(s*(FR[art]?.l[0]??F.W*.74),FR[art]?.l[1]??o.g-.24,F.z1+.1,art=='luxus'?.6:.95,.42,art=='luxus'?'#e4efff':'#fff0d0'));G.add(halo(s*F.W*.84,o.g-.1,F.z0-.08,.6,.45,'#ff2a14'))}const l=new T.SpotLight('#fff0d4',an>1?26:0,14,.5,.7,1.4);if(an>1){l.position.set(0,.55,F.z1+.35);l.target.position.set(0,-.1,F.z1+8);G.add(l,l.target)}}
 if(tür)G.add(türschild(F,tür));G.userData.rolle=(d,lenk=0)=>{for(const h of R){h.children[0].rotation.x+=h.userData.s*d/o.r;if(h.userData.v)h.rotation.y=(h.userData.s<0?PI:0)+lenk}};
 G.userData.wippe=(n)=>{for(const q of G.children)if(!R.includes(q)&&q.isMesh)q.rotation.x=n};return G}
// Führerhaus eines Lastwagens, die Pritsche baut welt.js
BA.lkw={r:.48,rv:2.35,rh:-9,b:1.72,s:8,e:.2,T:[[1.5,1.08,.72,1.85,2.8],[1.52,1.12,.66,1.9,2.93],[1.7,1.13,.62,1.92,2.98],[2.5,1.13,.62,1.92,2.98],[2.95,1.13,.62,1.9,2.88],[3.2,1.12,.62,1.88,2.35],[3.36,1.12,.62,1.84,1.95],[3.43,1.105,.64,1.66,1.74],[3.47,1.05,.70,1.52,1.60]],sch:[3.36,2.95,-9,-9.4],g:1.9,d:2.96};
export function lkwKabine({c='#3f4a3a',an=0,tarn=0,achsen=[-2.6,-1.45]}={}){const G=wagen('lkw',{c,an,tarn,schild:'SPN·NW 34'});const R=G.userData.räder;for(const h of R)if(h.position.z<-5)G.remove(h);for(const z of achsen)for(const s of[-1,1]){const h=new T.Group();h.position.set(s*.98,.48,z);if(s<0)h.rotation.y=PI;h.add(rad(.48,.40,'lkw',1,3));h.userData={s,v:0};G.add(h);R.push(h)}G.remove(G.children.find(q=>q.isMesh&&q.position.z<-1));return G}
// Plane über der Pritsche: Spriegel drücken durch, dazwischen hängt der Stoff
export function plane({p='#4a4f42',tarn=0,z0=-3.48,z1=1.34,w=1.17,h=1.36,y=1.66}={}){const V=60,U=40,g=gitter(U,V+4,(u,v,i,k)=>{let q=(k-2)/V,m=1;if(k<2){q=0;m=k/2+.0001}else if(k>V+2){q=1;m=(V+4-k)/2+.0001}const b=sin(q*PI*5)**2,a=(u*1.0)*2*PI-PI/2,X=cos(a),Y=max(0,sin(a+0));const x=sign(X)*abs(X)**.28*(w-.045*b*(Y>.05?1:.3)),yy=Y**.35*(h-.06*b)-(sin(q*47+x*3)*.006);return[x*m,y+(sin(a)<0?0:yy)*(m*.5+.5)+(1-m)*h*.25,z0+(z1-z0)*q]},1);const P=g.attributes.position,N=g.attributes.normal;let s=0;for(let i=0;i<P.count;i++)s+=N.getY(i)*(P.getY(i)-y-h*.5);if(s<0)drehen(g);const G=new T.Group();G.add(netz(merk(g,p,[2,tarn?2:0,0,1],[.95,.02,0,0],[0,3,0,0],[0,0,0,0])));return G}
export const LKW={};export const lastwagen=o=>LKW.bau(o);
export const bau=(art,o)=>art=='lkw'?lastwagen(o):wagen(art,o);
