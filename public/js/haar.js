// Menschliches Haar. Drei Bausteine: ein geschlossener Haarkörper mit gekämmten Strähnen (haarkörper), breite Strähnen für langes Haar (strang)
// und feine Lagen für kurz geschorene Seiten und Bart (kurzM). Alle Ränder laufen weich und in Haarrichtung aus, nie in einzelne Punkte.
import {T,clamp} from './kern.js';
const NOISE=`float hq(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float hn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1,1,1)),f.x),f.y),f.z);}
float h2(vec2 p){return hn(vec3(p,1.7));}
// Rauschen, das verschwindet, bevor es kleiner wird als ein Bildpunkt: sonst flimmert es
float ruh(float n,float fw){return mix(.5,n,smoothstep(.75,.25,fw));}
`;
// Glanz: zwei Streifen quer zum Haar, der zweite in Haarfarbe. Er folgt dem Licht, das wirklich ankommt, also auch dem Schatten
const GLANZ=`#include <lights_fragment_end>
 {vec3 V_=normalize(vViewPosition),L_=normalize((viewMatrix*vec4(.25,.93,.28,0.)).xyz);
 #if NUM_DIR_LIGHTS > 0
 L_=directionalLights[0].direction;
 #endif
 vec3 H_=normalize(L_+V_),T1=normalize(vTg+normal*(sH-.5)*.34),T2=normalize(vTg+normal*(.16+(sH-.5)*.42));float a1=dot(T1,H_),a2=dot(T2,H_);float s1=pow(max(0.,1.-a1*a1),46.),s2=pow(max(0.,1.-a2*a2),11.);vec3 li=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.012))+reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(.012))*.34;float vo=clamp(dot(normal,V_)*1.4+.15,0.,1.);
 reflectedLight.directSpecular*=.25;reflectedLight.directSpecular+=min(li,vec3(2.2))*vo*(vec3(.060)*s1+diffuseColor.rgb*.50*s2)*gzH;}`;
// Haare fangen auch im Dunkeln etwas Raumlicht und brennen unter Lampen nicht aus
const HELL=s=>s.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=(diffuseColor.rgb*.075+vec3(.0016,.0014,.0012))*(.45+1.1*sH);').replace('#include <opaque_fragment>','{float L_=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);if(L_>.50)outgoingLight*=(.50+.42*(1.-exp((.50-L_)/.55)))/L_;}\n#include <opaque_fragment>');
const TANG=`vec3 tgR=gC.xyz;
#ifdef USE_SKINNING
 tgR=(bindMatrixInverse*skinMatrix*bindMatrix*vec4(tgR,0.)).xyz;
#endif
 vTg=normalize((modelViewMatrix*vec4(tgR,0.)).xyz);`;
// Weicher Rand über die Kantenglättung: Deckung je Bildpunkt, ohne die Deckkraft des Bildes selbst anzutasten
const weichR=m=>Object.assign(m,{alphaToCoverage:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
// Echte Durchsichtigkeit für die Säume: liegt auf der fertigen Haut und dem Haarkörper, schreibt keine Tiefe
const saumR=m=>Object.assign(m,{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
export const haarS=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide});weichR(haarS);haarS.customProgramCacheKey=()=>'haarS5';
haarS.onBeforeCompile=s=>{s.vertexShader='attribute vec4 gA,gC;varying vec4 vH;varying vec3 vTg;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvH=gA;'+TANG);
 s.fragmentShader='varying vec4 vH;varying vec3 vTg;float sH=.5,gzH=1.;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {float t=vH.x,w=vH.y,q=vH.z,fw=fwidth(w);float g=hn(vec3(w*3.1+q*17.,t*1.7,q*5.)),m=hn(vec3(w*10.+q*31.,t*2.6,q*3.+4.)),f=hn(vec3(w*36.+q*53.,t*3.2,q*7.+9.));float fa=smoothstep(.55,.12,fw*10.),fb=smoothstep(.55,.12,fw*36.);m=mix(.5,smoothstep(.22,.78,m),fa);f=mix(.5,smoothstep(.22,.78,f),fb);sH=.45*m+.35*f+.2*g;
 // Rand und Spitze laufen in Haarbüscheln aus
 if(vH.w>.5){float e=1.-abs(w),k=e*1.7+(m-.5)*.62+(f-.5)*.30-smoothstep(.70,1.,t)*(.55+.7*(1.-m))*1.05;float br=max(.09,fwidth(k)*.9);float deck=smoothstep(.12-br,.12+br,k);if(deck<.10)discard;diffuseColor.a=deck;diffuseColor.rgb*=mix(.84,1.,smoothstep(.02,.40,e+(m-.5)*.4));}
 float furche=smoothstep(.12,.72,m*.52+f*.48);diffuseColor.rgb*=mix(.44,1.14,furche)*(.82+.36*g);diffuseColor.rgb*=mix(.58,1.,smoothstep(0.,.2,t));if(!gl_FrontFacing)diffuseColor.rgb*=.82;}`).replace('#include <lights_fragment_end>',GLANZ);s.fragmentShader=HELL(s.fragmentShader)};
// Haarkörper: gA = Lage quer zum Haar (m), Lage längs (m), Deckung, Höhe des Haars; gC = Haarrichtung, w = 0 Kern / 1 Saum
const körper=(saum,bart=0,frei=0)=>{const F=bart?[330,52,900,70,2300,90,5200,110]:[150,9,430,14,1500,22,4200,30],m=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:saum&&!frei?T.FrontSide:T.DoubleSide});if(saum){saumR(m);m.forceSinglePass=true;m.userData.ohneSchatten=true}m.customProgramCacheKey=()=>'haarK4'+saum+bart+frei;
 m.onBeforeCompile=s=>{s.vertexShader='attribute vec4 gA,gC;varying vec4 vH;varying vec3 vTg;varying float vL;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvH=gA;vL=gC.w;'+TANG);
  s.fragmentShader='varying vec4 vH;varying vec3 vTg;varying float vL;float sH=.5,gzH=1.,bH=0.;\nvec3 kipp(vec3 q,vec3 N,float h){vec3 a=dFdx(q),b=dFdy(q),r=cross(b,N),s=cross(N,a);float d=dot(a,r);return normalize(abs(d)*N-sign(d)*(dFdx(h)*r+dFdy(h)*s));}\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {float u=vH.x,v=vH.y,D=vH.z,fu=fwidth(u);// Büschel, Strähnen, Haare: jede Stufe folgt der Kämmrichtung
   float w0=(h2(vec2(u*26.,v*16.))-.5)*.010+BART*((h2(vec2(u*190.,v*120.))-.5)*.0032);float U=u+w0;
   float a=ruh(h2(vec2(U*F0.,v*F1.)),fu*F0.),b=ruh(h2(vec2(U*F2.+7.,v*F3.)),fu*F2.),c=ruh(h2(vec2(U*F4.+3.,v*F5.)),fu*F4.),d=ruh(h2(vec2(U*F6.+9.,v*F7.)),fu*F6.);
   a=smoothstep(.18,.82,a);b=smoothstep(.18,.82,b);c=smoothstep(.2,.8,c);
   sH=.22*a+.30*b+.28*c+.20*d;bH=(a*.0009+b*.0007+c*.00024)*smoothstep(.0,.006,vH.w);
   // Saum: Der Ansatz lichtet sich in feinen Haaren, Deckung bleibt stufenlos
   float fein=.16*b+.42*c+.42*d,k=D*1.42+(fein-.5)*1.15*smoothstep(1.,.35,D)*smoothstep(.04,.34,D)-.22;
   #ifdef SAUM
    float deck=smoothstep(.0,.80,k)*mix(1.,smoothstep(.95-.85*D,1.25-.85*D,.35+fein),vL);if(deck<.004)discard;diffuseColor.a*=deck;
   #else
    if(D<.86)discard;
   #endif
   float tief=mix(.54,1.12,smoothstep(.10,.80,.22*a+.38*b+.40*c));diffuseColor.rgb*=tief*(.90+.20*d);diffuseColor.rgb*=mix(.74,1.,smoothstep(0.,.008,vH.w));}`.replace('#ifdef SAUM',saum?'#if 1':'#if 0').replace('BART',bart?'1.':'0.').replace(/F(\d)\./g,(_,i)=>F[i]+'.')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(frei?'normal*=faceDirection;':'')+'normal=kipp(-vViewPosition,normal,bH);').replace('#include <lights_fragment_end>',GLANZ);s.fragmentShader=HELL(s.fragmentShader)};return m};
export const haarF=körper(0),haarW=körper(1),bartF=körper(0,1),bartW=körper(1,1),haarV=körper(1,0,1);for(const m of[haarF,haarW,bartF,bartW,haarV])m.userData.index=1;
// Kämmfeld um einen Pol: Das Haar läuft von der Quelle e weg (bei zum = 1 auf sie zu). Liefert Lage quer, Lage längs und Richtung
export const pol=(e,oben,{mitte=[0,.125,-.004],R=.082,dreh=0,zum=0}={})=>{const E=new T.Vector3(...e).normalize(),A=new T.Vector3(...oben);A.addScaledVector(E,-A.dot(E)).normalize();const B=new T.Vector3().crossVectors(E,A),d=new T.Vector3();
 return(x,y,z)=>{d.set((x-mitte[0])/.073,(y-mitte[1])/.1,(z-mitte[2])/.094).normalize();const c=clamp(d.dot(E),-.9999,.9999),t=Math.acos(c),s=Math.sin(t),a=Math.atan2(d.dot(B),d.dot(A)),T1=[0,1,2].map(i=>(d.getComponent(i)*c-E.getComponent(i))/s),T2=new T.Vector3().crossVectors(E,d).normalize(),k=zum?-1:1;
  return[(a+dreh*t)*R,(zum?Math.PI-t:t)*.092,[(T1[0]-dreh*T2.x*s)*k*.073,(T1[1]-dreh*T2.y*s)*k*.1,(T1[2]-dreh*T2.z*s)*k*.094]]}};
// Kämmfeld um einen Scheitel von A (vorn) nach B (Wirbel), Punkte als [x,z]: Quer zur Linie läuft das Haar zu beiden Seiten, am Wirbel fächert es auf
export const scheitel=(A,B,{mitte=[0,.125,-.004]}={})=>{const flach=(x,y,z)=>{const X=(x-mitte[0])/.073,Y=(y-mitte[1])/.1,Z=(z-mitte[2])/.094,l=Math.hypot(X,Y,Z)||1,t=Math.acos(clamp(Y/l,-1,1)),r=Math.hypot(X,Z)||1e-6;return[X/r*t,Z/r*t]},oben=(x,z)=>{const X=(x-mitte[0])/.073,Z=(z-mitte[2])/.094,r=Math.min(.999,Math.hypot(X,Z));const t=Math.asin(r),q=r||1e-6;return[X/q*t,Z/q*t]};
 const a=oben(...A),b=oben(...B),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],c=Math.hypot(b[0]-a[0],b[1]-a[1])/2,e=[(b[0]-a[0])/(2*c),(b[1]-a[1])/(2*c)];
 const uv=(x,y,z)=>{const p=flach(x,y,z),dx=(p[0]-m[0])/c,dy=(p[1]-m[1])/c,wx=dx*e[0]+dy*e[1],wy=-dx*e[1]+dy*e[0],r1=Math.hypot(wx+1,wy),r2=Math.hypot(wx-1,wy),ch=Math.max(1,(r1+r2)/2),cn=clamp((r1-r2)/2,-1,1),mu=Math.acosh(ch),nu=Math.acos(cn)*(wy<0?-1:1);return[nu,mu,wy]},K=.082;
 const F=(x,y,z)=>{const[nu,mu]=uv(x,y,z),h=.0015;/* Richtung: Anstieg von mu auf der Kopffläche */const g=[0,1,2].map(i=>{const q=[x,y,z];q[i]+=h;return uv(...q)[1]-mu});return[Math.abs(nu)*K,mu*.046,g]};F.seite=(x,z)=>{const p=oben(x,z),dx=p[0]-m[0],dy=p[1]-m[1];const w=-dx*e[1]+dy*e[0];/* >0: rechts vom Scheitel (x wächst) */return w*(e[1]<0?1:-1)};return F};
// Geschlossener Haarkörper über dem Schädel. ort(i,j) gibt Punkt und Normale der Haut, D die Deckung (0 bis 1), h die Haarhöhe, feld das Kämmfeld
export const haarkörper=({ort,N,M,D,h,feld,offen,farbe,keim=0,locke=.15,lagen=[.04,.45,.80,1,1.10]})=>{const Z=[],W=2*Math.PI*.082,Q=M+1,n1=(u,v,f)=>Math.sin(u*f+keim)*Math.sin(u*f*.61+v*31+keim*2)*.6+Math.sin(u*f*1.83+v*17+keim*3)*.4;
 for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const[p,n,o]=ort(i,j),d=o?o.d:D(...p),z={p,n,d,H:o?o.h:0,u:0,v:0,t:[0,-1,0],c:null,o};Z.push(z);if(o){z.u=o.u;z.v=o.v;z.t=o.t}}
 // Nur was Haar trägt oder daran grenzt, wird ausgerechnet
 for(let q=0;q<Z.length;q++){const z=Z[q],i=q/Q|0,j=q%Q;let nah=z.d>0;for(let a=-1;a<2&&!nah;a++)for(let b=-1;b<2&&!nah;b++)nah=(Z[Math.min(N,Math.max(0,i+a))*Q+((j+b)%M+M)%M].d>0);if(!nah)continue;if(!z.o)[z.u,z.v,z.t]=feld(...z.p);z.H=(z.o?z.o.h:h(z.p,z.d,z.v))*(1+locke*n1(z.u,z.v,190)*Math.min(1,Math.abs(z.v)/.018));const l=Math.hypot(...z.t)||1;z.t=[z.t[0]/l,z.t[1]/l,z.t[2]/l];z.c=farbe(z.p,z.d,z.v)}
 const F=f=>{const P=new Float32Array(Z.length*3);for(let q=0;q<Z.length;q++){const z=Z[q],a=z.H*f+.0004;for(let k=0;k<3;k++)P[q*3+k]=z.p[k]+z.n[k]*a}return P},P0=F(.9),K=new Float32Array(Z.length*3);
 for(let q=0;q<Z.length;q++){const z=Z[q];if(!z.c)continue;const i=q/Q|0,j=q%Q,w=b=>offen?Math.min(M,Math.max(0,b)):((b%M)+M)%M,a=(i*Q+w(j+1))*3,b=(i*Q+w(j-1))*3,c=(Math.min(N,i+1)*Q+w(j))*3,e=(Math.max(0,i-1)*Q+w(j))*3,ax=P0[a]-P0[b],ay=P0[a+1]-P0[b+1],az=P0[a+2]-P0[b+2],bx=P0[c]-P0[e],by=P0[c+1]-P0[e+1],bz=P0[c+2]-P0[e+2];let x=ay*bz-az*by,y=az*bx-ax*bz,k=ax*by-ay*bx,l=Math.hypot(x,y,k);if(l<1e-12){[x,y,k]=z.n;l=1}if(x*z.n[0]+y*z.n[1]+k*z.n[2]<0)l=-l;K[q*3]=x/l;K[q*3+1]=y/l;K[q*3+2]=k/l}
 // Dreiecke: außen zeigt vom Kopf weg, an der Naht des Kämmfelds bekommen Eckpunkte einen zweiten Platz
 const drei=min=>{const L=[];for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*Q+j,b=a+1,c=a+Q,e=c+1;for(const d of[[a,b,e],[a,e,c]]){if(!(Math.max(Z[d[0]].d,Z[d[1]].d,Z[d[2]].d)>=min))continue;const[A,B,C]=d,x1=P0[B*3]-P0[A*3],y1=P0[B*3+1]-P0[A*3+1],z1=P0[B*3+2]-P0[A*3+2],x2=P0[C*3]-P0[A*3],y2=P0[C*3+1]-P0[A*3+1],z2=P0[C*3+2]-P0[A*3+2];if((y1*z2-z1*y2)*K[A*3]+(z1*x2-x1*z2)*K[A*3+1]+(x1*y2-y1*x2)*K[A*3+2]<0)d.reverse();const u=d.map(q=>Z[q].u);L.push(d,!offen&&Math.max(...u)-Math.min(...u)>W*.5)}}return L};
 const bau=(L,saum)=>{const pos=[],nor=[],col=[],A=[],C_=[],I=[],T3=drei(saum?.004:.86);for(const f of L){const P=F(f),platz=new Map(),auf=(q,du)=>{const s=q*2+(du?1:0);let n=platz.get(s);if(n===undefined){n=pos.length/3;platz.set(s,n);const z=Z[q];pos.push(P[q*3],P[q*3+1],P[q*3+2]);nor.push(K[q*3],K[q*3+1],K[q*3+2]);col.push(z.c.r,z.c.g,z.c.b);A.push(z.u+(du?W:0),z.v,z.d,z.H*Math.min(1,f));C_.push(z.t[0],z.t[1],z.t[2],saum?clamp((f-.35)/.75,0,1):0)}return n};
   for(let k=0;k<T3.length;k+=2)for(const q of T3[k])I.push(auf(q,T3[k+1]&&Z[q].u<0))}
  const g=new T.BufferGeometry();for(const[n,v,s]of[['position',pos,3],['normal',nor,3],['color',col,3],['gA',A,4],['gC',C_,4]])g.setAttribute(n,new T.Float32BufferAttribute(v,s));g.setIndex(I);return g};
 return[bau([.9],0),bau(lagen,1)]};
// Strähne entlang der Punkte P, halbe Breite b, Wölbung d
export const strang=(P,b,d,c,{voll=.78,spalten=4,keim=Math.random()*9,wurzel=9,aus,einzel,stufen}={})=>{const K=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),m=stufen||Math.max(8,P.length*2+1),pos=[],nor=[],A=[],Tg=[],F=[],I=[],o=new T.Vector3(),q=new T.Vector3(),au=new T.Vector3(),N=spalten+1;let vq=null;
 for(let i=0;i<=m;i++){const t=i/m,p=K.getPoint(t),h=K.getTangent(t);aus?au.set(...aus):au.set(p.x,Math.max(0,p.y-.15)*1.4,p.z+.01).normalize();q.crossVectors(h,au);if(q.lengthSq()<1e-6&&vq)q.copy(vq);q.normalize();if(vq&&q.dot(vq)<0)q.negate();vq=q.clone();o.crossVectors(q,h).normalize();if(o.dot(au)<0)o.negate();const e=clamp((t-voll)/(1-voll),0,1),r=Math.max(.1,Math.min(1,Math.sqrt(t*wurzel)))*(1-e*e*(einzel?.9:.62));
  for(let k=0;k<N;k++){const w=k/spalten*2-1,B=w*b*r,D=d*r*(1-w*w);pos.push(p.x+q.x*B+o.x*D,p.y+q.y*B+o.y*D,p.z+q.z*B+o.z*D);const nx=o.x+q.x*w*.42,ny=o.y+q.y*w*.42,nz=o.z+q.z*w*.42,l=Math.hypot(nx,ny,nz)||1;nor.push(nx/l,ny/l,nz/l);A.push(t,w,keim,einzel?0:1);Tg.push(h.x,h.y,h.z,0);F.push(c.r,c.g,c.b)}}
 for(let i=0;i<m;i++)for(let k=0;k<spalten;k++){const a=i*N+k;I.push(a,a+1,a+N+1,a,a+N+1,a+N)}const g=new T.BufferGeometry();for(const[n,v,s]of[['position',pos,3],['normal',nor,3],['color',F,3],['gA',A,4],['gC',Tg,4]])g.setAttribute(n,new T.Float32BufferAttribute(v,s));g.setIndex(I);return g.toNonIndexed()};
// Kopfhaut unter langem Haar und Dutt: gleiche Zeichnung, aber geschlossen. tg(x,y,z) gibt die Haarrichtung, quer(x,y,z) die Lage quer dazu
export const mitHaar=(g,quer,tg)=>{const p=g.attributes.position,n=p.count,A=new Float32Array(n*4),B=new Float32Array(n*4);for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=tg(x,y,z);A.set([.6,quer(x,y,z),.37,0],i*4);B.set([d[0],d[1],d[2],0],i*4)}g.setAttribute('gA',new T.BufferAttribute(A,4));g.setAttribute('gC',new T.BufferAttribute(B,4));return g};
// Lagen für kurzes Haar und Bart. ri: Wuchsrichtung in Ruhelage, fein: Haare je Meter quer
export const kurzM=(n,lang,ri,fall,fein=2600)=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),v=q=>q.map(x=>x.toFixed(4)).join(','),R=new T.Vector3(...ri).normalize(),a=new T.Vector3().crossVectors(R,Math.abs(R.x)>.8?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize(),b=new T.Vector3().crossVectors(R,a);m.userData.ohneSchatten=true;saumR(m);m.customProgramCacheKey=()=>'kurz5'+n;
 m.onBeforeCompile=s=>{s.vertexShader='attribute float schale,dichte;attribute vec3 ruhe;varying float vS,vD;varying vec3 vR,vTg;\n'+s.vertexShader.replace('#include <begin_vertex>',`vS=schale;vD=dichte;vR=ruhe;vec3 rn=normalize(normal);vec3 transformed=position+(rn*${lang.toFixed(4)}+vec3(${v(fall)})*schale)*schale;`).replace('#include <project_vertex>','#include <project_vertex>\nvec4 gC=vec4('+v(R.toArray())+',0.);'+TANG);
  s.fragmentShader='varying float vS,vD;varying vec3 vR,vTg;float sH=.5,gzH=.7;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec3 r=vR;r+=.0010*sin(vR.yzx*170.+vR.zxy*73.);float A=dot(r,vec3(${v(a.toArray())})),B=dot(r,vec3(${v(b.toArray())})),C=dot(r,vec3(${v(R.toArray())}));float h=clamp(vS/max(vD,.02),0.,1.),px=length(fwidth(vR));
   // Haare als Striche in Wuchsrichtung, in drei Feinheiten; was kleiner als ein Bildpunkt wäre, wird zum ruhigen Mittelwert
   float f1=${fein.toFixed(1)},f2=f1*2.6,g=hn(vec3(A*f1*.16,B*f1*.16,C*f1*.05)+7.),s1=ruh(hn(vec3(A*f1,B*f1,C*f1*.07-h*.5)),px*f1*.7),s2=ruh(hn(vec3(A*f2,B*f2,C*f2*.05-h*.8)+3.),px*f2*.7);float s=.42*s1+.38*s2+.20*g;sH=s;
   float D=clamp(vD,0.,1.),innen=smoothstep(.02,.70,D);
   // Jede Lage deckt ein Stück; zusammen ergibt das eine geschlossene Fläche mit weichem Saum
   float unten=innen*(.62+.38*smoothstep(.30,.62,s+D*.35)),oben=innen*smoothstep(.40+.34*h-.16*D,.74+.30*h-.16*D,s+.06);float deck=vS<=.002?unten:oben*mix(.85,.42,h);if(deck<.004)discard;diffuseColor.a*=clamp(deck,0.,1.);
   diffuseColor.rgb*=mix(.58,1.10,h)*(.72+.56*smoothstep(.25,.75,s));}`).replace('#include <lights_fragment_end>',GLANZ);s.fragmentShader=HELL(s.fragmentShader)};return m};
// Herabhängendes Haar als geschlossene Fläche: pfad(q) gibt für die Lage q (0 bis 1, quer) die Punkte vom Scheitel bis zur Spitze
export const vorhang=(pfad,{N=26,M=44,breit=.2,dick=.006,keim=0,locke=.35,farbe,rand=[.03,.03],spitze=.035,lagen=[.95,1.06],u0=0})=>{const G=[];for(let j=0;j<=M;j++){const q=j/M,K=new T.CatmullRomCurve3(pfad(q).map(p=>new T.Vector3(...p))),L=K.getLength(),R=[];for(let i=0;i<=N;i++){const t=(i/N)**.92,p=K.getPoint(t),h=K.getTangent(t),au=new T.Vector3(p.x,Math.max(0,p.y-.15)*1.4,p.z+.01).normalize();au.addScaledVector(h,-au.dot(h)).normalize();const seit=Math.min(rand[0]?q/rand[0]:1,rand[1]?(1-q)/rand[1]:1),ende=(1-t)*L/spitze,z=1+.35*Math.sin(q*61+keim)+.22*Math.sin(q*149+keim*2);R.push([[p.x,p.y,p.z],[au.x,au.y,au.z],{u:u0+q*breit,v:t*L,t:[h.x,h.y,h.z],d:Math.min(1,Math.max(0,seit*.9+.1))*clamp(ende*z+.02,0,1),h:dick*Math.min(1,Math.sqrt(t*9+.12))*(1-.55*clamp(1-ende,0,1))*(.45+.55*clamp(seit*.5,0,1))}])}G.push(R)}
 return haarkörper({ort:(i,j)=>G[j][i],N,M,offen:1,keim,locke,farbe,lagen})};
// Rundes Haarbündel (Zopf) um eine Mittellinie P, dick(t) = Halbmesser; am Ende lösen sich die Haare auf
export const bündel=(P,dick,{N=30,M=20,keim=0,farbe,ende=.05,lagen=[1,1.8]})=>{const K=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),L=K.getLength(),W=2*Math.PI*.082,R=[];const x0=new T.Vector3(1,0,0);for(let i=0;i<=N;i++){const t=i/N,p=K.getPoint(t),h=K.getTangent(t),b=new T.Vector3().crossVectors(h,x0).normalize(),a=new T.Vector3().crossVectors(b,h).normalize();R.push([t,p,h,a,b])}
 return haarkörper({ort:(i,j)=>{const[t,p,h,a,b]=R[i],w=(j%M)/M*6.2832,r=dick(t)*(1+.10*Math.sin(w*3+t*5+keim)+.05*Math.sin(w*7-t*9)),c=Math.cos(w),s=Math.sin(w)*.82,n=[0,1,2].map(q=>a.getComponent(q)*c+b.getComponent(q)*s),l=Math.hypot(...n);return[[p.x+n[0]*r,p.y+n[1]*r,p.z+n[2]*r],n.map(q=>q/l),{u:(w>Math.PI?w-6.2832:w)/6.2832*W*.62,v:t*L,t:[h.x,h.y,h.z],d:Math.min(1,Math.max(0,(1-t)*L/ende*(1+.4*Math.sin(w*5+keim)))),h:.0016}]},N,M,keim,locke:.4,farbe,lagen})};
