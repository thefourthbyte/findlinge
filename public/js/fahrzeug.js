// Fahrzeuge: glatte Karosserie aus Querschnitten; Scheiben, Fugen, Leuchten, Grill und Schmutz entstehen je Bildpunkt
import {T,C,halo,SICHT} from './kern.js';import {gitter,kurve} from './stoff.js';
const {sin,cos,PI,abs,min,max,sign,sqrt}=Math;
const VERT='attribute vec3 ruhe;attribute vec4 gA,gB,gC,gD;varying vec3 wR;varying vec4 wA,wB,wC,wD;\n';
export const wagenM=new T.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.15});
wagenM.onBeforeCompile=s=>{Object.assign(s.uniforms,SICHT);s.vertexShader=VERT+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwR=ruhe;wA=gA;wB=gB;wC=gC;wD=gD;');
 // gA: Teil (0 Karosserie, 1 Rad, 2 Kunststoff), Licht an, Bauart, halbe Länge · gB: Frontscheibe unten/oben, Heckscheibe oben/unten · gC: Gürtel, Dach, Mittelsäule, Schweller · gD: Radmitte vorn/hinten, Radius, halbe Breite
 s.fragmentShader=`uniform vec2 pc;uniform float pd,pr;varying vec3 wR;varying vec4 wA,wB,wC,wD;float wRo,wMe,wGl;vec3 wEm;
float wh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
float kante(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
`+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
{float q=distance(gl_FragCoord.xy,pc)/pr;if(pd-vViewPosition.z>1.1&&pd>1.&&q<1.){float th=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))));if(th>smoothstep(.6,1.,q)*.94+.015)discard;}}`).replace('#include <color_fragment>',`#include <color_fragment>
 vec3 c=diffuseColor.rgb,p=wR;float ax=abs(p.x),L=wA.w,art=wA.z;wRo=.28;wMe=.12;wGl=1.;wEm=vec3(0.);
 if(wA.x<.5){float fw=length(fwidth(p)),lin=.0045+fw*.6,be=wC.x,da=wC.y,H=da-be,sei=smoothstep(.62,.8,ax/wD.w);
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
  // Fugen
  float fu=0.;float tu=step(wC.w+.04,p.y)*step(p.y,da-.07)*sei;float zf=wB.x-.1,zm=wC.z,zr=min(wB.w+.75,wD.y+.32);
  fu=max(fu,tu*(1.-smoothstep(lin*.5,lin,abs(p.z-zf)))*step(p.y,be+.03));fu=max(fu,tu*(1.-smoothstep(lin*.5,lin,abs(p.z-zm))));if(art<4.5&&abs(art-2.)>.5)fu=max(fu,tu*(1.-smoothstep(lin*.5,lin,abs(p.z-zr)))*step(p.y,be+.03)*step(rk,dh));
  fu=max(fu,sei*(1.-smoothstep(lin*.5,lin,abs(p.y-wC.w-.055)))*step(zr,p.z)*step(p.z,zf));
  fu=max(fu,(1.-smoothstep(lin*.5,lin,abs(ax-wD.w*.8+.05*(p.z-wB.x))))*step(wB.x+.02,p.z)*step(p.z,L-.16)*step(be-.2,p.y));
  fu=max(fu,(1.-smoothstep(lin*.5,lin,abs(p.z-L+.16)))*step(ax,wD.w*.8)*step(be-.25,p.y)*(1.-sei));
  float griff=0.;for(int i=0;i<2;i++){float z=i==0?zm+.13:zr+.13;if(i==1&&(art>4.5||abs(art-2.)<.5))break;float k=kante(vec2(p.z-z,p.y-be+.085),vec2(.085,.018),.014);griff=max(griff,smoothstep(fw,-fw,k)*sei);float ku=kante(vec2(p.z-z,p.y-be+.09),vec2(.095,.034),.03);c*=1.-.45*smoothstep(fw+.012,-fw,ku)*sei*(1.-smoothstep(fw,-fw,k));}
  c*=.97+.06*wn(p.zx*3.);c=mix(c,c*1.25+.01,griff);c*=1.-.14*smoothstep(.02,.0,abs(p.y-be+.2-.03*p.z))*sei*step(p.y,be-.2+.03*p.z);
  c=mix(c,vec3(.006),fu*.92);
  // Front
  if(p.z>L-.62){float q=ax/wD.w;float lh=kante(vec2(ax-wD.w*.74,p.y-(be-.24)+.05*(q-.7)),vec2(wD.w*.235,art>2.5&&art<3.5?.1:.055),art>2.5&&art<3.5?.1:.035);float m=smoothstep(fw,-fw,lh)*step(L-.42,p.z);
   float ri=length(vec2(ax-wD.w*.74,p.y-be+.24));vec3 lc=mix(vec3(.1,.11,.12),vec3(.62,.66,.68),smoothstep(.06,.03,ri))+.25*smoothstep(.01,.0,abs(ri-.045));c=mix(c,lc,m);wEm+=m*wA.y*vec3(1.,.93,.78)*(1.6+3.*smoothstep(.06,.0,ri));wGl=mix(wGl,.7,m);
   float gr=smoothstep(fw,-fw,kante(vec2(p.x,p.y-(be-.25)),vec2(wD.w*.47,.06),.02))*step(L-.22,p.z);float la=smoothstep(.25,.45,abs(fract(p.y*42.)-.5));c=mix(c,mix(vec3(.008),vec3(.07),la),gr);wGl*=1.-gr*.8;
   float ue=smoothstep(fw,-fw,kante(vec2(p.x,p.y-wC.w-.17),vec2(wD.w*.66,.05),.03))*step(L-.3,p.z);c=mix(c,vec3(.01)+.03*step(.5,fract(p.x*26.)),ue);wGl*=1.-ue*.8;
   float ne=smoothstep(.034,.03,length(vec2(ax-wD.w*.74,p.y-wC.w-.17)))*step(L-.3,p.z);c=mix(c,vec3(.4),ne);
   c=mix(c,vec3(.006),(1.-smoothstep(lin*.5,lin,abs(p.y-be+.325)))*step(L-.45,p.z)*.8);
   float em=smoothstep(.03,.027,length(vec2(p.x,p.y-be+.25)))*step(L-.2,p.z);c=mix(c,vec3(.5,.52,.54),em);}
  // Heck
  if(p.z<-L+.5){float hoch=(art<.5||art>1.5)?1.:0.;float rl=kante(vec2(ax-wD.w*.86,p.y-(be-.12+.05*hoch)),hoch>.5?vec2(wD.w*.12,.13):vec2(wD.w*.24,.05),.03);float m=smoothstep(fw,-fw,rl)*step(p.z,-L+.3);c=mix(c,vec3(.3,.012,.008)*(.7+.5*step(.5,fract(p.y*50.))),m);wEm+=m*vec3(1.,.03,.01)*(.05+wA.y*.9);
   c=mix(c,vec3(.75,.74,.7),smoothstep(fw,-fw,kante(vec2(ax-wD.w*.86,p.y-be+.2-.05*hoch),vec2(wD.w*.1,.02),.01))*step(p.z,-L+.3)*hoch);
   c=mix(c,vec3(.006),(1.-smoothstep(lin*.5,lin,abs(ax-wD.w*.72)))*step(be-.36,p.y)*step(p.y,mix(be+.02,da-.05,hoch))*step(p.z,-L+.35)*.9);c=mix(c,vec3(.006),(1.-smoothstep(lin*.5,lin,abs(p.y-be+.36)))*step(ax,wD.w*.72)*step(p.z,-L+.35)*.9);}
  c=mix(c,vec3(.018),max(sw,rad));wGl*=1.-max(sw,rad)*.85;wRo=mix(wRo,.8,max(sw,rad));
  c=mix(c,vec3(.01),ru);wRo=mix(wRo,.5,ru);wGl*=1.-.6*ru;
  c=mix(c,vec3(.012,.016,.018)+.02*t,gl);wRo=mix(wRo,.08,gl);if(gl>.5)wGl=2.;
  // Straßenschmutz
  float sm=smoothstep(.75,.2,p.y)*(.35+.65*wn(p.zy*vec2(5.,11.)+p.x))+.6*smoothstep(.12,.0,min(dv,dh)-rk)*wn(p.zy*14.);c=mix(c,vec3(.13,.11,.085),clamp(sm*.5,0.,.55)*(1.-gl));wGl*=1.-clamp(sm,0.,1.)*.5;wRo+=sm*.3;}
 else if(wA.x<1.5){float r=length(p.yz)/wD.z,a=atan(p.y,p.z);wGl=.25;if(r>.7){c=vec3(.017)*(.8+.5*wn(vec2(a*30.,r*40.)));wRo=.88;wGl=.04;if(r>.965){float pr1=step(.2,fract(a*21.+abs(p.x)*9.))*step(.12,abs(fract(p.x*17.)-.5));c*=.45+.75*pr1;}c=mix(c,vec3(.1,.085,.065),.35*wn(vec2(a*7.,r*9.)));}
  else{float n=wB.x,sp=abs(fract(a/6.28318*n)-.5)*2.;float w=mix(.38,.62,smoothstep(.2,.62,r));float sl=smoothstep(w+.07,w-.03,sp)*smoothstep(.2,.26,r)*smoothstep(.63,.6,r);c=mix(c,vec3(.01),sl*.95);c*=1.-.35*smoothstep(.02,.0,abs(r-.66));c=mix(c,c*.4,smoothstep(.17,.15,r)*.7);float bo=length(vec2(fract(a/6.28318*5.)-.5,(r-.21)*7.));c=mix(c,vec3(.02),smoothstep(.12,.08,bo));wRo=.35;wMe=.6;wGl=.6*(1.-sl);c=mix(c,vec3(.12,.1,.08),.3*wn(p.yz*12.));}}
 else{wRo=.75;wGl=.12;c*=.85+.3*wn(p.zy*40.);}
 diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(wRo,.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=wMe;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {vec3 V=normalize(vViewPosition),N=normal,R=reflect(-V,N);vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),re=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz);float y=dot(R,up),x=dot(R,re);float fr=pow(1.-clamp(dot(V,N),0.,1.),4.);
 #ifdef USE_FOG
 vec3 F=fogColor;
 #else
 vec3 F=vec3(.3);
 #endif
 float ba=.06+.13*wn(vec2(x*9.,2.))+.05*wn(vec2(x*31.,5.));vec3 hi=mix(F*.95,F*1.9+.012,smoothstep(.1,.9,y));vec3 sp=mix(F*.16,hi,smoothstep(ba-.03,ba+.05,y));sp=mix(sp,F*.3,smoothstep(.0,-.25,y));
 float st=wA.x<.5?(wGl>1.5?.07+.75*fr:(.055+.6*fr)*wGl):(.04+.3*fr)*wGl;totalEmissiveRadiance+=sp*st+wEm;}`)};
wagenM.customProgramCacheKey=()=>'wagen3';
// ---------- Bauarten: z, halbe Breite, unten, Gürtel, oben ----------
const BA={
 kombi:{r:.335,rv:1.42,rh:-1.35,b:.02,s:5,T:[[-2.33,.70,.5,.78,.8],[-2.31,.8,.36,.88,1.0],[-2.22,.87,.27,.93,1.2],[-2.02,.9,.24,.95,1.42],[-1.2,.91,.185,.95,1.475],[-.2,.91,.18,.94,1.48],[.42,.91,.18,.93,1.4],[.85,.905,.18,.915,1.17],[1.2,.9,.185,.895,.965],[1.7,.885,.185,.85,.905],[2.1,.85,.24,.77,.81],[2.29,.77,.3,.66,.69],[2.335,.68,.38,.58,.6]],sch:[1.22,.4,-1.98,-2.26],g:.93,d:1.475},
 limo:{r:.35,rv:1.5,rh:-1.48,b:.0,s:10,T:[[-2.46,.74,.5,.74,.76],[-2.43,.84,.36,.86,.92],[-2.3,.9,.27,.93,.985],[-1.75,.92,.23,.945,1.01],[-1.25,.925,.18,.945,1.2],[-.65,.925,.175,.94,1.41],[0,.925,.175,.935,1.43],[.4,.925,.175,.925,1.37],[.85,.92,.175,.91,1.14],[1.22,.915,.18,.89,.95],[1.8,.9,.185,.85,.89],[2.25,.86,.24,.77,.8],[2.43,.78,.3,.66,.68],[2.47,.68,.38,.58,.6]],sch:[1.24,.4,-.72,-1.6],g:.925,d:1.425},
 klein:{r:.3,rv:1.16,rh:-1.12,b:.15,s:6,T:[[-1.83,.68,.48,.8,.82],[-1.81,.77,.34,.9,1.05],[-1.7,.82,.27,.95,1.33],[-1.4,.84,.23,.96,1.46],[-.5,.85,.18,.95,1.5],[.25,.85,.18,.94,1.45],[.75,.845,.18,.93,1.2],[1.12,.84,.185,.9,.98],[1.45,.82,.23,.84,.9],[1.7,.77,.27,.75,.78],[1.83,.69,.35,.64,.67]],sch:[1.13,.28,-1.42,-1.76],g:.94,d:1.49},
 gelände:{r:.4,rv:1.38,rh:-1.36,b:.02,s:6,e:.17,T:[[-2.2,.84,.4,1.1,1.2],[-2.18,.88,.3,1.16,1.6],[-2.1,.9,.29,1.18,1.86],[-1.5,.9,.29,1.18,1.92],[0,.9,.29,1.17,1.93],[.5,.9,.29,1.16,1.89],[.68,.9,.29,1.15,1.7],[.92,.9,.29,1.14,1.24],[1.5,.89,.29,1.12,1.19],[2.05,.87,.3,1.07,1.13],[2.18,.82,.37,.95,1.0],[2.2,.76,.45,.86,.9]],sch:[.94,.56,-1.98,-2.17],g:1.17,d:1.92},
 kasten:{r:.36,rv:1.75,rh:-1.7,b:.72,s:5,e:.22,T:[[-2.72,.82,.5,1.1,1.6],[-2.7,.92,.34,1.18,1.9],[-2.6,.97,.28,1.2,2.02],[-1,.98,.26,1.2,2.08],[.6,.98,.26,1.19,2.06],[1.05,.97,.26,1.17,1.96],[1.6,.96,.27,1.13,1.52],[2.02,.94,.28,1.08,1.18],[2.4,.9,.3,.98,1.03],[2.62,.83,.34,.84,.88],[2.7,.72,.42,.7,.73]],sch:[2.02,1.12,-9,-9.4],g:1.19,d:2.05}};
BA.leichen={...BA.kombi,b:-.05,T:BA.kombi.T.map(q=>q.map((v,i)=>i?v:v<-1?v-.45:v)),sch:[1.22,.4,-2.42,-2.7],rh:-1.75};
const ART={kombi:0,limo:1,klein:2,gelände:3,leichen:0,kasten:5};
const merk=(g,f,A,B,C4,D)=>{const n=g.attributes.position.count,c=C(f),K=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(K,i*3);g.setAttribute('color',new T.BufferAttribute(K,3));for(const[k,v]of[['gA',A],['gB',B],['gC',C4],['gD',D]]){const a=new Float32Array(n*4);for(let i=0;i<n;i++)a.set(v,i*4);g.setAttribute(k,new T.BufferAttribute(a,4))}g.setAttribute('ruhe',g.attributes.position.clone());return g};
const drehen=g=>{const I=g.index.array;for(let i=0;i<I.length;i+=3){const a=I[i];I[i]=I[i+1];I[i+1]=a}g.computeVertexNormals();return g};
const FEST={};// fertige Formen je Bauart, nur Farbe wechselt
const netz=g=>{const m=new T.Mesh(g,wagenM);m.castShadow=m.receiveShadow=true;return m};
function form(art){if(FEST[art])return FEST[art];const o=BA[art],f=kurve(o.T),z0=o.T[0][0],z1=o.T.at(-1)[0],e=o.e||.3,W=max(...o.T.map(q=>q[1]));
 const quer=(s,u)=>{// s Seite, u 0 unten … 1 oben Mitte
  return(z,m)=>{let[w,yb,be,to]=f(z);w*=m;const my=(yb+to)/2;let x,y;if(u<.12){x=u/.12*w*.84;y=yb}else if(u<.5){const q=(u-.12)/.38;y=yb+(be-yb)*q;x=w*(1-.16*(1-q)**7)-w*.03*q*q-.012*(1-abs(q*2-1))*0}else{const q=(u-.5)*2,a=q*PI/2,h=max(.01,to-be);y=be+h*sin(a)**(e+.12);x=w*.97*cos(a)**e;x-=min(1,h/.35)*.34*(y-be)*cos(a)**e}y=my+(y-my)*m;return[s*max(0,x),y,z]}};
 const V=84,U=72,g=gitter(U,V,(u,v)=>{const a=u*2,s=a<=1?1:-1,q=a<=1?a:2-a;let z,m=1;const k=.018;if(v<k){m=max(.001,sin(v/k*PI/2));z=z0-.0}else if(v>1-k){m=max(.001,sin((1-v)/k*PI/2));z=z1+.0}else{const t=(v-k)/(1-2*k);z=z0+(z1-z0)*(.55*t+.45*(.5-.5*cos(PI*t)))}return quer(s,q)(z,m)},1);
 const P=g.attributes.position,N=g.attributes.normal;let su=0;for(let i=0;i<P.count;i++)su+=N.getY(i)*(P.getY(i)-.7);if(su<0)drehen(g);
 const st=g.userData;g.userData={fest:1};const sp=(x,y,z,a,b,c)=>new T.SphereGeometry(1,14,10).scale(a,b,c).translate(x,y,z);
 // Radkästen, Unterboden, Außenspiegel, Stoßleisten
 const K=[];const bx=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z);K.push(bx(W*1.3,.3,(z1-z0)*.86,0,f(0)[1]+.24,0));for(const z of[o.rv,o.rh])if(z>-8){const q=o.r*1.42,yu=f(z)[1]+.02,bh=max(.02,o.r-yu);for(const s of[-1,1])K.push(new T.CylinderGeometry(q,q,W*.5,22,1,false,0,PI).rotateZ(PI/2).translate(s*W*.68,o.r,z),bx(W*.5,bh,q*2,s*W*.68,yu+bh/2,z));K.push(bx(W*1.5,.07,.07,0,o.r,z))}
 const spz=o.sch[0]-.28,spy=o.g+.09,spx=f(spz)[0];const S=[];for(const s of[-1,1]){S.push(sp(s*(spx+.1),spy,spz,.1,.068,.06));K.push(bx(.1,.03,.05,s*(spx+.0),spy-.045,spz))}
 if(art=='gelände'){K.push(new T.CylinderGeometry(.37,.37,.2,26).rotateX(PI/2).translate(.12,1.12,z0-.1));for(const s of[-1,1])K.push(bx(.04,.04,2.3,s*.6,1.93,-.75));K.push(bx(1.56,.1,.08,0,.5,z1+.02))}
 const j=(L)=>{const q=L.map(h=>{const r=h.index?h:h;for(const k in r.attributes)if(!['position','normal'].includes(k))r.deleteAttribute(k);return r.toNonIndexed()});const n=q.reduce((a,h)=>a+h.attributes.position.count,0),p=new Float32Array(n*3),m=new Float32Array(n*3);let i=0;for(const h of q){p.set(h.attributes.position.array,i);m.set(h.attributes.normal.array,i);i+=h.attributes.position.array.length}const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(p,3));r.setAttribute('normal',new T.BufferAttribute(m,3));return r};
 return FEST[art]={o,g,K:j(K),S:j(S),W,z0,z1,vn:f(z1-.02),hn:f(z0+.02)}}
export function rad(r,breit,f,sp){const Q=[[-.42,.001],[-.42,.52],[-.5,.55],[-.5,.72],[-.47,.93],[-.36,.995],[-.12,1],[.12,1],[.36,.995],[.47,.93],[.5,.8],[.49,.7],[.42,.68],[.34,.64],[.3,.5],[.33,.3],[.38,.16],[.38,.001]],g=gitter(30,Q.length-1,(u,_,i,k)=>{const a=u*2*PI,[x,q]=Q[k];return[x*breit,cos(a)*q*r,sin(a)*q*r]},1);const P=g.attributes.position,N=g.attributes.normal;let s=0;for(let i=0;i<P.count;i++)s+=N.getY(i)*P.getY(i);if(s<0)drehen(g);merk(g,f,[1,0,0,0],[sp,0,0,0],[0,0,0,0],[0,0,r,0]);return netz(g)}
const SCHI={};const schildM=t=>{if(SCHI[t])return SCHI[t];const c=document.createElement('canvas');c.width=256;c.height=56;const g=c.getContext('2d');g.fillStyle='#e9e8e2';g.fillRect(0,0,256,56);g.fillStyle='#1f4fa0';g.fillRect(0,0,24,56);g.fillStyle='#e8e4c8';g.font='bold 15px sans-serif';g.fillText('D',7,48);g.strokeStyle='#17181a';g.lineWidth=3;g.strokeRect(1.5,1.5,253,53);g.fillStyle='#17181a';g.font='600 40px "Barlow Condensed",sans-serif';g.textAlign='center';g.fillText(t,140,43);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;const m=SCHI[t]=new T.MeshStandardMaterial({map:x,roughness:.6});m.dispose=()=>{};return m};let sn=0;
// art: kombi, limo, klein, gelände, kasten, leichen · c Lack · an Licht · schild
export function wagen(art='kombi',{c='#5b6a70',an=0,schild}={}){const F=form(art),{o}=F,G=new T.Group(),L=(F.z1-F.z0)/2,mz=(F.z1+F.z0)/2;G.userData.länge=L*2;
 const A=[0,an?1:0,ART[art],F.z1],B=[...o.sch],K=[o.g,o.d,o.b,o.T[5][2]+.035],D=[o.rv,o.rh,o.r,F.W],kg=F.g.clone();kg.userData={};
 // Heck- und Frontabstand getrennt: Schatten des Shaders rechnet mit symmetrischer Länge
 if(Math.abs(mz)>.02)A[3]=F.z1;G.add(netz(merk(kg,c,A,B,K,D)));G.add(netz(merk(F.K.clone(),'#0d0e0f',[2,0,0,0],B,K,D)));G.add(netz(merk(F.S.clone(),c,[2,0,0,0],B,K,D)));
 const R=G.userData.räder=[],rf=art=='gelände'?'#3a3d38':art=='limo'?'#b9bdc0':'#94999c';for(const z of[o.rv,o.rh])for(const s of[-1,1]){const m=rad(o.r,art=='gelände'?.26:.21,rf,o.s);const h=new T.Group();h.position.set(s*(F.W-.115),o.r,z);if(s<0)h.rotation.y=PI;h.add(m);h.userData.s=s;h.userData.v=z>0;G.add(h);R.push(h)}
 const t=schild||['GÖR·KN 417','SPN·LZ 87','CB·RA 1036','GÖR·HE 22','BZ·UK 530','SPN·MO 7'][sn++%6];for(const v of[1,-1]){const m=new T.Mesh(new T.PlaneGeometry(.52,.114),schildM(t));const hoch=art=='gelände'?.62:.45;m.position.set(0,v>0?hoch:art=='limo'?.62:.66,v>0?F.z1+.018:F.z0-.018);if(v<0)m.rotation.y=PI;G.add(m)}
 if(an){for(const s of[-1,1]){G.add(halo(s*F.W*.74,o.g-.24,F.z1+.1,1.5,.5,'#fff0d0'));G.add(halo(s*F.W*.84,o.g-.1,F.z0-.08,.6,.45,'#ff2a14'))}const l=new T.SpotLight('#fff0d4',an>1?26:0,14,.5,.7,1.4);if(an>1){l.position.set(0,.8,F.z1);l.target.position.set(0,-.1,F.z1+8);G.add(l,l.target)}}
 G.userData.rolle=(d,lenk=0)=>{for(const h of R){h.children[0].rotation.x+=h.userData.s*d/o.r;if(h.userData.v)h.rotation.y=(h.userData.s<0?PI:0)+lenk}};
 G.userData.wippe=(n)=>{for(const q of G.children)if(!R.includes(q)&&q.isMesh)q.rotation.x=n};return G}
// Führerhaus eines Lastwagens, die Pritsche baut welt.js
BA.lkw={r:.48,rv:2.35,rh:-9,b:1.72,s:8,e:.2,T:[[1.5,1.08,.72,1.85,2.8],[1.52,1.12,.66,1.9,2.93],[1.7,1.13,.62,1.92,2.98],[2.5,1.13,.62,1.92,2.98],[2.95,1.13,.62,1.9,2.88],[3.2,1.12,.62,1.88,2.35],[3.36,1.11,.62,1.84,1.95],[3.44,1.08,.64,1.6,1.66],[3.47,1.02,.72,1.4,1.45]],sch:[3.36,2.95,-9,-9.4],g:1.9,d:2.96};ART.lkw=6;
export function lkwKabine({c='#3f4a3a',an=0,achsen=[-2.6,-1.45]}={}){const G=wagen('lkw',{c,an,schild:'SPN·NW 34'});const R=G.userData.räder;for(const h of R)if(h.position.z<-5)G.remove(h);for(const z of achsen)for(const s of[-1,1]){const h=new T.Group();h.position.set(s*.98,.48,z);if(s<0)h.rotation.y=PI;h.add(rad(.48,.34,'#6a7068',8));h.userData={s,v:0};G.add(h);R.push(h)}G.remove(G.children.find(q=>q.isMesh&&q.position.z<-1));return G}
// Plane über der Pritsche: Spriegel drücken durch, dazwischen hängt der Stoff
export function plane({p='#4a4f42',z0=-3.48,z1=1.34,w=1.17,h=1.36,y=1.66}={}){const V=60,U=40,g=gitter(U,V+4,(u,v,i,k)=>{let q=(k-2)/V,m=1;if(k<2){q=0;m=k/2+.0001}else if(k>V+2){q=1;m=(V+4-k)/2+.0001}const b=sin(q*PI*5)**2,a=(u*1.0)*2*PI-PI/2,X=cos(a),Y=max(0,sin(a+0));const x=sign(X)*abs(X)**.28*(w-.045*b*(Y>.05?1:.3)),yy=Y**.35*(h-.06*b)-(sin(q*47+x*3)*.006);return[x*m,y+(sin(a)<0?0:yy)*(m*.5+.5)+(1-m)*h*.25,z0+(z1-z0)*q]},1);const P=g.attributes.position,N=g.attributes.normal;let s=0;for(let i=0;i<P.count;i++)s+=N.getY(i)*(P.getY(i)-y-h*.5);if(s<0)drehen(g);const G=new T.Group();G.add(netz(merk(g,p,[2,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0])));return G}
export function lastwagen({c='#5a5f58',p='#8a8676',an=0}={}){const G=lkwKabine({c,an}),F=(w,h,d,x,y,z,f)=>G.add(netz(merk(new T.BoxGeometry(w,h,d).translate(x,y,z),f,[2,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0])));F(2.36,.14,4.9,0,1.02,-1.08,'#33372f');for(const s of[-1,1])F(.06,.62,4.85,s*1.17,1.4,-1.08,c);F(2.36,.62,.06,0,1.4,-3.5,c);F(.9,.22,6.7,0,.72,0,'#1c1e1f');G.add(plane({p}));G.userData.länge=7;return G}
export const bau=(art,o)=>art=='lkw'?lastwagen(o):wagen(art,o);
