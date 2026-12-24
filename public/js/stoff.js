// Stoffe für Kleidung, Schuhe und Haut: Falten, Nähte und Gewebe entstehen je Bildpunkt aus der Ruhelage
import {T,C} from './kern.js';
export const ST={wolle:0,jeans:1,strick:2,leder:3,nylon:4,tuch:5,gummi:6,haut:7,tarn:8,bund:9,wild:10};
export const stoffM=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide});stoffM.userData.index=1;
stoffM.onBeforeCompile=s=>{s.vertexShader='attribute vec3 ruhe;attribute vec4 gA,gB;varying vec3 kR;varying vec4 kA,kB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nkR=ruhe;kA=gA;kB=gB;');
 s.fragmentShader=`varying vec3 kR;varying vec4 kA,kB;
float kh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float kn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float grat(float n){n=1.-abs(2.*n-1.);return n*n;}
// Höhe der Falten in Metern: y gestaucht, z fallend
float falte(vec3 p){float t=kA.x,h=0.;if(kA.y>.01){float w=(p.x-kB.x)*9.+(p.z-kB.y)*7.;h+=kA.y*(.0062*grat(kn(vec3(p.x*6.,p.y*27.+w*.9,p.z*6.)))+.0022*grat(kn(vec3(p.x*11.+7.,p.y*52.-w*1.7,p.z*11.))));}
 if(kA.z>.01)h+=kA.z*(.009*kn(vec3(p.x*24.,p.y*2.6,p.z*24.))+.004*kn(vec3(p.x*52.,p.y*5.,p.z*52.)));
 if(t<6.5||t>7.5)h+=.0016*kn(p*vec3(9.,13.,9.)+p.yzx*4.);
 if(t>6.5&&t<7.5)h+=.00012*kn(p*vec3(420.,620.,420.))+.0005*kn(p*vec3(70.,45.,90.));
 if(t>2.5&&t<3.5)h+=.0002*kn(p*240.)+.0007*grat(kn(p*vec3(26.,40.,26.)));if(t>3.5&&t<4.5)h+=.0008*grat(kn(p*vec3(18.,44.,18.)+p.zxy*9.));return h;}
vec3 gG;float gH;\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float kt=kA.x,fw=length(fwidth(kR));gH=falte(kR);{float e=.0016;gG=vec3(falte(kR+vec3(e,0,0)),falte(kR+vec3(0,e,0)),falte(kR+vec3(0,0,e)));gG=(gG-gH)/e;}
 float wi=atan(kR.x-kB.x,kR.z-kB.y),bog=wi*length(kR.xz-kB.xy);float nah1=clamp(1.-fw/.0011,0.,1.),nah2=clamp(1.-fw/.0032,0.,1.);
 vec3 kc=diffuseColor.rgb;float tief=clamp(gH/.012,0.,1.);if(kt<6.5||kt>7.5)kc*=mix(.8,1.08,smoothstep(.0,.55,tief));float gm=kn(kR*vec3(700.,700.,700.));
 if(kt<.5){kc*=1.+(gm-.5)*.5*nah1+(kn(kR*230.)-.5)*.2*nah2;}
 else if(kt<1.5){float ab=kn(kR*vec3(19.,8.,19.));kc*=.84+.5*ab*ab;kc=mix(kc,kc*1.55+.035,smoothstep(.55,.95,tief)*.4);kc*=1.+.3*nah1*sin((bog+kR.y)*3600.)*.8+(gm-.5)*.34*nah1;}
 else if(kt<2.5){float sp=bog*150.,re=kR.y*165.+abs(fract(sp)-.5)*1.5,m=abs(fract(re)-.5)*2.,k=abs(fract(sp)-.5)*2.;kc*=mix(1.,.66+.5*m*(1.-.6*pow(k,4.)),nah2);}
 else if(kt<3.5)kc*=.9+.2*kn(kR*120.);
 else if(kt<4.5)kc*=1.+(gm-.5)*.08*nah1;
 else if(kt<5.5)kc*=1.+.13*nah1*sin(bog*3000.)*sin(kR.y*3000.)+(kn(kR*300.)-.5)*.08*nah2;
 else if(kt<6.5)kc*=.94+.12*kn(kR*60.);
 else if(kt<7.5){kc*=.93+.14*kn(kR*vec3(70.,50.,70.));kc=mix(kc,kc*vec3(1.05,.9,.86),.5*kn(kR*34.));}
 else if(kt<8.5){float a=kn(kR*vec3(21.,17.,21.)+3.)+.35*kn(kR*70.),b=kn(kR*vec3(26.,20.,26.)+19.)+.3*kn(kR*80.);kc=mix(kc,vec3(.022,.03,.014),smoothstep(.76,.79,a));kc=mix(kc,vec3(.105,.062,.03),smoothstep(.76,.79,b));kc=mix(kc,vec3(.2,.19,.1),smoothstep(.86,.89,kn(kR*31.+41.)+.25*kn(kR*90.)));kc*=1.+(gm-.5)*.2*nah1;}
 else if(kt<9.5)kc*=mix(1.,.62+.5*abs(sin(bog*560.)),nah2);
 else kc*=1.+(gm-.5)*.3*nah1+(kn(kR*90.)-.5)*.25;
 if(kB.z>.01){float d=min(abs(abs(wi)-1.5708),9.)*length(kR.xz-kB.xy);kc*=1.-.5*kB.z*(1.-smoothstep(.0006,.0022+fw,d));if(kB.z>.8){float st=step(.35,fract(kR.y*330.))*nah2;float q=min(abs(d-.0045),9.);kc=mix(kc,vec3(.42,.2,.06),st*.8*(1.-smoothstep(.0005,.0011,q))*step(0.,wi*kB.w));}}
 {float sch=smoothstep(.3,.0,kR.y)*step(kt,9.8)*smoothstep(.42,.8,kn(kR*vec3(38.,30.,38.))+.35*smoothstep(.09,.0,kR.y));if(kt>6.5&&kt<7.5)sch=0.;if((kt>2.5&&kt<3.5)||kt>5.5)sch*=.35;kc=mix(kc,vec3(.13,.095,.062),sch*.38);}
 diffuseColor.rgb=kc;`).replace('#include <roughnessmap_fragment>',`float roughnessFactor=kt<.5?.96:kt<2.5?.93:kt<3.5?.42+.16*kn(kR*60.):kt<4.5?.5:kt<5.5?.86:kt<6.5?.4:kt<7.5?.56:.92;roughnessFactor=clamp(roughnessFactor-kA.w*.3,.12,1.);`).replace('#include <normal_fragment_maps>',`{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),rx=dFdx(kR),ry=dFdy(kR);float hx=dot(gG,rx),hy=dot(gG,ry);vec3 a=cross(py,normal),b=cross(normal,px);float dt=dot(px,a)*faceDirection;vec3 g=sign(dt)*(hx*a+hy*b);normal=normalize(abs(dt)*normal-clamp(1.-fw/.012,.0,1.)*g);}`)};
stoffM.customProgramCacheKey=()=>'stoff3';
// Fläche aus Funktion fn(u,v): zu = in u geschlossen
export function gitter(U,V,fn,zu){const p=[],I=[],n=zu?U:U+1;for(let i=0;i<n;i++)for(let k=0;k<=V;k++)p.push(...fn(i/U,k/V,i,k));for(let i=0;i<U;i++)for(let k=0;k<V;k++){const a=i*(V+1)+k,b=a+1,d=((i+1)%n)*(V+1)+k,e=d+1;I.push(a,d,e,a,e,b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(I);g.computeVertexNormals();return g}
// Schlauch entlang von Punkten [x,y,z,r1,r2]; rück = Richtung von r2
export function schlauch(P,n,rück){const V3=T.Vector3,Q=P.map(q=>new V3(q[0],q[1],q[2])),B=new V3(...rück),ri=P.map((_,i)=>{const t=Q[Math.min(P.length-1,i+1)].clone().sub(Q[Math.max(0,i-1)]).normalize(),a=new V3().crossVectors(t,B).normalize();return[a,new V3().crossVectors(a,t).normalize()]});return gitter(n,P.length-1,(u,_,i,k)=>{const w=u*Math.PI*2,q=P[k],[a,b]=ri[k],c=Math.cos(w)*q[3],s=Math.sin(w)*(q[4]??q[3]);return[q[0]+a.x*c+b.x*s,q[1]+a.y*c+b.y*s,q[2]+a.z*c+b.z*s]},1)}
// Glatte Zwischenwerte: L = [[y,a,b,…],…] nach y geordnet
export function kurve(L){const auf=L[0][0]<L.at(-1)[0],R=auf?L:[...L].reverse();return y=>{let i=0;while(i<R.length-2&&y>R[i+1][0])i++;const a=R[Math.max(0,i-1)],b=R[i],c=R[i+1],d=R[Math.min(R.length-1,i+2)],h=c[0]-b[0],t=Math.min(1,Math.max(0,(y-b[0])/h)),t2=t*t,t3=t2*t;return b.slice(1).map((_,q)=>{q++;const m1=(c[q]-a[q])/((c[0]-a[0])||1)*h,m2=(d[q]-b[q])/((d[0]-b[0])||1)*h;return(2*t3-3*t2+1)*b[q]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*c[q]+(t3-t2)*m2})}}
// Einkleiden: Farbe und Stoffwerte an eine Fläche hängen. w: t Stoff, k Stauchung, d Fall, g Glanz, c Mitte [x,z], n Naht, s Seite
export function zeug(g,farbe,w={}){const p=g.attributes.position,n=p.count,F=new Float32Array(n*3),A=new Float32Array(n*4),B=new Float32Array(n*4),c=C(farbe),t=new T.Color(),ty=ST[w.t]??5,m=w.c||[0,0];for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=w.f&&w.f(x,y,z);q?t.set(q):t.copy(c);t.toArray(F,i*3);A[i*4]=ty;A[i*4+1]=typeof w.k=='function'?w.k(x,y,z):w.k||0;A[i*4+2]=typeof w.d=='function'?w.d(x,y,z):w.d||0;A[i*4+3]=w.g||0;B.set([m[0],m[1],w.n||0,w.s||1],i*4)}
 g.setAttribute('color',new T.BufferAttribute(F,3));g.setAttribute('gA',new T.BufferAttribute(A,4));g.setAttribute('gB',new T.BufferAttribute(B,4));g.setAttribute('ruhe',p.clone());return g}
