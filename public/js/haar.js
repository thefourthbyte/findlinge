// Menschliches Haar: gewölbte Strähnen, die der Bildpunkt in feine Haare zerlegt, mit wanderndem Glanz quer zur Haarrichtung.
// Kurzes Haar und Bart liegen als Schalen auf der Haut, die Haare darin haben eine Richtung.
import {T,clamp} from './kern.js';
const NOISE=`float hq(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float hn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// Glanz: zwei Streifen quer zum Haar, der zweite in Haarfarbe. Er folgt dem Licht, das wirklich ankommt, also auch dem Schatten
const GLANZ=`#include <lights_fragment_end>
 {vec3 V_=normalize(vViewPosition),L_=normalize((viewMatrix*vec4(.25,.93,.28,0.)).xyz);
 #if NUM_DIR_LIGHTS > 0
 L_=directionalLights[0].direction;
 #endif
 vec3 H_=normalize(L_+V_),T1=normalize(vTg+normal*(sH-.5)*.34),T2=normalize(vTg+normal*(.16+(sH-.5)*.42));float a1=dot(T1,H_),a2=dot(T2,H_);float s1=pow(max(0.,1.-a1*a1),46.),s2=pow(max(0.,1.-a2*a2),11.);vec3 li=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.012))+reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.012))*.34;float vo=clamp(dot(normal,V_)*1.4+.15,0.,1.);
 reflectedLight.directSpecular*=.25;reflectedLight.directSpecular+=min(li,vec3(2.2))*vo*(vec3(.060)*s1+diffuseColor.rgb*.50*s2)*gzH;}`;
const TANG=`vec3 tgR=gC.xyz;
#ifdef USE_SKINNING
 tgR=(bindMatrixInverse*skinMatrix*bindMatrix*vec4(tgR,0.)).xyz;
#endif
 vTg=normalize((modelViewMatrix*vec4(tgR,0.)).xyz);`;
// Weicher Rand über die Kantenglättung: Deckung je Bildpunkt, ohne die Deckkraft des Bildes selbst anzutasten
const weichR=m=>Object.assign(m,{alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
export const haarS=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide});weichR(haarS);haarS.customProgramCacheKey=()=>'haarS3';
haarS.onBeforeCompile=s=>{s.vertexShader='attribute vec4 gA,gC;varying vec4 vH;varying vec3 vTg;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvH=gA;'+TANG);
 s.fragmentShader='varying vec4 vH;varying vec3 vTg;float sH=.5,gzH=1.;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {float t=vH.x,w=vH.y,q=vH.z,fw=fwidth(w);float g=hn(vec3(w*3.1+q*17.,t*1.7,q*5.)),m=hn(vec3(w*10.+q*31.,t*2.6,q*3.+4.)),f=hn(vec3(w*36.+q*53.,t*3.2,q*7.+9.));float fa=smoothstep(.55,.12,fw*10.),fb=smoothstep(.55,.12,fw*36.);m=mix(.5,smoothstep(.22,.78,m),fa);f=mix(.5,smoothstep(.22,.78,f),fb);sH=.45*m+.35*f+.2*g;
 // Rand und Spitze lösen sich in einzelne Haare auf
 if(vH.w>.5){float e=1.-abs(w),k=e*1.5+(m-.5)*.95+(f-.5)*.75-smoothstep(.62,1.,t)*(.55+.9*(1.-m))*1.15;float deck=smoothstep(.10-max(.03,fwidth(k)*.7),.10+max(.03,fwidth(k)*.7),k);if(deck<.10)discard;diffuseColor.a=deck;diffuseColor.rgb*=mix(.84,1.,smoothstep(.02,.40,e+(m-.5)*.4));}
 float furche=smoothstep(.12,.72,m*.52+f*.48);diffuseColor.rgb*=mix(.36,1.16,furche)*(.80+.40*g);diffuseColor.rgb*=mix(.58,1.,smoothstep(0.,.2,t));if(!gl_FrontFacing)diffuseColor.rgb*=.82;}`).replace('#include <lights_fragment_end>',GLANZ)};
// Strähne entlang der Punkte P, halbe Breite b, Wölbung d
export const strang=(P,b,d,c,{voll=.78,spalten=4,keim=Math.random()*9,wurzel=9,aus,einzel,stufen}={})=>{const K=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),m=stufen||Math.max(8,P.length*2+1),pos=[],nor=[],A=[],Tg=[],F=[],I=[],o=new T.Vector3(),q=new T.Vector3(),au=new T.Vector3(),N=spalten+1;let vq=null;
 for(let i=0;i<=m;i++){const t=i/m,p=K.getPoint(t),h=K.getTangent(t);aus?au.set(...aus):au.set(p.x,Math.max(0,p.y-.15)*1.4,p.z+.01).normalize();q.crossVectors(h,au);if(q.lengthSq()<1e-6&&vq)q.copy(vq);q.normalize();if(vq&&q.dot(vq)<0)q.negate();vq=q.clone();o.crossVectors(q,h).normalize();if(o.dot(au)<0)o.negate();const e=clamp((t-voll)/(1-voll),0,1),r=Math.max(.1,Math.min(1,Math.sqrt(t*wurzel)))*(1-e*e*(einzel?.9:.62));
  for(let k=0;k<N;k++){const w=k/spalten*2-1,B=w*b*r,D=d*r*(1-w*w);pos.push(p.x+q.x*B+o.x*D,p.y+q.y*B+o.y*D,p.z+q.z*B+o.z*D);const nx=o.x+q.x*w*.42,ny=o.y+q.y*w*.42,nz=o.z+q.z*w*.42,l=Math.hypot(nx,ny,nz)||1;nor.push(nx/l,ny/l,nz/l);A.push(t,w,keim,einzel?0:1);Tg.push(h.x,h.y,h.z,0);F.push(c.r,c.g,c.b)}}
 for(let i=0;i<m;i++)for(let k=0;k<spalten;k++){const a=i*N+k;I.push(a,a+1,a+N+1,a,a+N+1,a+N)}const g=new T.BufferGeometry();for(const[n,v,s]of[['position',pos,3],['normal',nor,3],['color',F,3],['gA',A,4],['gC',Tg,4]])g.setAttribute(n,new T.Float32BufferAttribute(v,s));g.setIndex(I);return g.toNonIndexed()};
// Kopfhaut unter langem Haar und Dutt: gleiche Zeichnung, aber geschlossen. tg(x,y,z) gibt die Haarrichtung, quer(x,y,z) die Lage quer dazu
export const mitHaar=(g,quer,tg)=>{const p=g.attributes.position,n=p.count,A=new Float32Array(n*4),B=new Float32Array(n*4);for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=tg(x,y,z);A.set([.6,quer(x,y,z),.37,0],i*4);B.set([d[0],d[1],d[2],0],i*4)}g.setAttribute('gA',new T.BufferAttribute(A,4));g.setAttribute('gC',new T.BufferAttribute(B,4));return g};
// Schalen für kurzes Haar und Bart. ri: Wuchsrichtung in Ruhelage, fein: Haare je Meter quer
export const kurzM=(n,lang,ri,fall,fein=6400)=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),v=q=>q.map(x=>x.toFixed(4)).join(','),R=new T.Vector3(...ri).normalize(),a=new T.Vector3().crossVectors(R,Math.abs(R.x)>.8?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize(),b=new T.Vector3().crossVectors(R,a);m.userData.ohneSchatten=true;weichR(m);m.customProgramCacheKey=()=>'kurz3'+n;
 m.onBeforeCompile=s=>{s.vertexShader='attribute float schale,dichte;attribute vec3 ruhe;varying float vS,vD;varying vec3 vR,vTg;\n'+s.vertexShader.replace('#include <begin_vertex>',`vS=schale;vD=dichte;vR=ruhe;vec3 rn=normalize(normal);vec3 transformed=position+(rn*${lang.toFixed(4)}+vec3(${v(fall)})*schale)*schale;`).replace('#include <project_vertex>','#include <project_vertex>\nvec4 gC=vec4('+v(R.toArray())+',0.);'+TANG);
  s.fragmentShader='varying float vS,vD;varying vec3 vR,vTg;float sH=.5,gzH=.7;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 r=vR;r+=.0011*sin(vR.yzx*190.+vR.zxy*83.);float A=dot(r,vec3(${v(a.toArray())})),B=dot(r,vec3(${v(b.toArray())})),C=dot(r,vec3(${v(R.toArray())}));float h=vS/max(vD,.02);vec3 q=vec3(A*${fein.toFixed(1)},B*${fein.toFixed(1)},C*${(fein*.085).toFixed(1)}-h*.9);float px=length(fwidth(vR))*${fein.toFixed(1)};float lo=max(0.,log2(px*.80)),l0=floor(lo),l1=exp2(-l0),l2=l1*.5;float s=mix(hn(q*vec3(l1,l1,max(l1,.25))+l0*3.),hn(q*vec3(l2,l2,max(l2,.25))+l0*3.+3.),fract(lo)),grob=hn(q*vec3(.07,.07,.22)+7.);s=s*.82+grob*.18;sH=s;
   float dicht=smoothstep(.05,.92,vD),sk=smoothstep(.27,.73,s),ruhig=mix(1.,.18,clamp(lo*.5,0.,1.));
   // Unten decken viele Haare, oben ragen nur noch einzelne hervor; zum Rand hin werden sie weniger
   float grenze=mix(.86-.62*dicht,1.02-.30*dicht,h);if(vS<=.002)grenze=.98-1.05*dicht;float br=mix(.42,.05,ruhig),deck=smoothstep(grenze-br,grenze+br,mix(sk,.5+(sk-.5)*.6,1.-ruhig));if(deck<.10)discard;diffuseColor.a=deck;
   diffuseColor.rgb*=mix(.92,mix(.52,1.12,h),ruhig)*(.93+.86*(sk-.5)*ruhig);sH=mix(.5,sH,ruhig);}`).replace('#include <lights_fragment_end>',GLANZ)};return m};
