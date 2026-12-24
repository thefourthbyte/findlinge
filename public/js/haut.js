// Haut ohne Fell: Lurche, Echsen, Schlangen, Fische, Würmer, Kerbtiere. Dazu Flügel, Flossen und Irrlichtflammen
import {T} from './kern.js';
export const TYP={lurch:0,echse:1,schlange:2,fisch:3,wurm:4,chitin:5,glatt:6};
const RAUSCH=`float uh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float un(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(uh(i),uh(i+vec3(1,0,0)),f.x),mix(uh(i+vec3(0,1,0)),uh(i+vec3(1,1,0)),f.x),f.y),mix(mix(uh(i+vec3(0,0,1)),uh(i+vec3(1,0,1)),f.x),mix(uh(i+vec3(0,1,1)),uh(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// gB: x Höhe der Körpermitte, y Radius, z Glutschwelle · gC Glutfarbe
export const hautM=Object.keys(TYP).map((n,ty)=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.4,side:T.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 ruhe;attribute vec4 gB;attribute vec3 gC;varying vec3 uR;varying vec4 uB;varying vec3 uC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nuR=ruhe;uB=gB;uC=gC;');
 s.fragmentShader='varying vec3 uR;varying vec4 uB;varying vec3 uC;float uRo,uMe,uRand,uGl;vec3 uG;\n'+RAUSCH+`
// Zellen: x Abstand zum nächsten Kern, y Abstand zur Grenze, z Zufall
vec3 zelle(vec3 p){vec3 b=floor(p-.5);float a=9.,c=9.,h=0.;for(int i=0;i<8;i++){vec3 o=vec3(mod(float(i),2.),mod(floor(float(i)*.5),2.),floor(float(i)*.25)),q=b+o;vec3 k=q+.5+.62*(vec3(uh(q),uh(q+17.3),uh(q+41.7))-.5);float d=distance(k,p);if(d<a){c=a;a=d;h=uh(q+7.);}else if(d<c)c=d;}return vec3(a,c-a,h);}
vec3 rauten(vec3 p){float w=atan(p.x,p.y-uB.x)*max(uB.y,.02);vec2 g=vec2(w*1.25+p.z,w*1.25-p.z)/.0165,i=floor(g),f=fract(g)-.5;float r=max(abs(f.x),abs(f.y));return vec3(r,.5-r,uh(vec3(i,3.)));}
vec3 schuppe(vec3 p){vec2 g=vec2(p.z/.021,p.y/.026);float best=0.;vec3 o=vec3(1.,0.,.5);for(int k=0;k<2;k++){float r=floor(g.x)+1.-float(k);float yy=g.y+.5*mod(r,2.),c=floor(yy)+.5;vec2 d=vec2((g.x-r)*-1.,yy-c);float l=length(vec2(d.x*.72,d.y));if(l<.62&&d.x>-.2){o=vec3(l/.62,.62-l,uh(vec3(r,c,5.)));if(k==1)return o;best=1.;}}return o;}
float hoehe(vec3 p){
`+[`float a=smoothstep(.5,.0,zelle(p*64.).x),b=zelle(p*21.+5.).x;return .0013*a+.0052*smoothstep(.34,.05,b)*step(.35,un(p*9.+3.))+.0022*un(p*30.);`,
`float a=zelle(p*vec3(64.,64.,46.)).y;return .0021*smoothstep(.0,.3,a)+.0015*un(p*22.);`,
`vec3 r=rauten(p);return .0016*smoothstep(.0,.2,r.y)+.0007*smoothstep(.06,.0,abs(r.x-.1));`,
`vec3 r=schuppe(p);return .0024*(1.-r.x*r.x)*smoothstep(.34,.3,p.z);`,
`float q=sin(p.z*430.+un(p*30.)*1.4);return .0011*q+.0012*un(p*60.);`,
`return .0012*un(p*46.)-.0011*smoothstep(.3,.1,zelle(p*95.).x);`,`return .0013*un(p*40.);`][ty]+`}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 c=diffuseColor.rgb,p=uR;float fw=length(fwidth(uR)),nah=clamp(1.35-fw*95.,0.,1.);float e=.0012+fw*.5,h0=hoehe(p);uG=vec3(hoehe(p+vec3(e,0,0))-h0,hoehe(p+vec3(0,e,0))-h0,hoehe(p+vec3(0,0,e))-h0)/e*nah;uRo=.42;uMe=0.;uRand=.3;uGl=0.;float gro=un(p*7.),fein=un(p*34.);
`+[`float b=zelle(p*21.+5.).x,w=smoothstep(.34,.1,b)*step(.35,un(p*9.+3.));c*=.72+.56*gro;c=mix(c,c*.42,smoothstep(.55,.68,un(p*13.+20.)+.25*fein-.1)*.75);c=mix(c,c*1.55+.012,w*.55);c*=1.-.25*nah*smoothstep(.25,.5,zelle(p*64.).x);uRo=mix(.2,.48,un(p*26.+8.));uRand=.42;`,
`vec3 z=zelle(p*vec3(64.,64.,46.));c*=.74+.5*gro;c=mix(c,c*.45,smoothstep(.52,.62,un(vec3(p.x*8.,p.y*8.,p.z*15.)+9.))*.6);c*=mix(1.,(.8+.45*z.z)*mix(.38,1.,smoothstep(.02,.16,z.y)),nah);uRo=.34+.2*z.z;uRand=.3;float ma=smoothstep(uB.z-.03,uB.z+.14,un(p*vec3(11.,11.,8.)+2.)*.8+.2*z.z);uGl=ma*(1.-smoothstep(.0,.13,z.y))+ma*ma*.05*z.z;`,
`vec3 r=rauten(p);c*=.8+.35*gro;c*=mix(1.,(.78+.44*r.z)*mix(.4,1.,smoothstep(.01,.1,r.y)),nah);uRo=.3;uRand=.35;`,
`vec3 r=schuppe(p);float k=smoothstep(.34,.3,p.z);c*=.78+.4*gro;c*=mix(1.,(.8+.4*r.z)*mix(1.18,.5,smoothstep(.55,1.,r.x)),nah*k);c=mix(c,c*.45,smoothstep(.006,.002,abs(p.y-.425-.03*p.z))*k*.6);vec3 si=.5+.5*cos(vec3(0.,2.1,4.2)+dot(normalize(vViewPosition),normalize(vNormal))*7.+p.z*9.);c+=c*si*.35*k;uRo=.24;uMe=.28*k;uRand=.4;`,
`float q=sin(p.z*430.+un(p*30.)*1.4);c*=.86+.22*gro;c*=1.+.13*q*nah;c=mix(c,c*vec3(1.2,.78,.74),smoothstep(.5,.75,un(p*18.)));uRo=.22+.14*fein;uRand=.55;`,
`c*=.8+.36*gro;c*=1.-.3*nah*smoothstep(.3,.1,zelle(p*95.).x);uRo=.2+.16*fein;uRand=.5;`,`c*=.72+.5*gro;c=mix(c,c*.5,smoothstep(.55,.66,un(p*vec3(14.,14.,9.)+4.)+.2*fein-.08)*.7);uRo=.16+.12*fein;uRand=.6;`][ty]+(ty==1?'':'if(uB.z<1.5){vec3 z=zelle(p*30.);float f=step(uB.z,z.z);uGl=smoothstep(.24,.14,z.x)*f;c=mix(c,c*.35,smoothstep(.4,.26,z.x)*f);}')+`
 diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=uRo;').replace('#include <metalnessmap_fragment>','float metalnessFactor=uMe;').replace('#include <normal_fragment_maps>',`{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);float hx=dot(uG,dFdx(uR)),hy=dot(uG,dFdy(uR));vec3 a=cross(py,normal),b=cross(normal,px);float dt=dot(px,a)*faceDirection;normal=normalize(abs(dt)*normal-sign(dt)*(hx*a+hy*b));}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float rd=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);totalEmissiveRadiance+=(diffuseColor.rgb*1.1+vec3(.05,.065,.075))*rd*uRand;totalEmissiveRadiance+=uC*uGl;}`)};m.customProgramCacheKey=()=>'haut'+n;return m});
// Rig-Angaben in Ecken schreiben: r.hauttyp, r.hautmitte [y,Radius], r.glut {c,G,y}
export function häuten(ge,r){const p=ge.attributes.position,n=p.count,B=new Float32Array(n*4),G=new Float32Array(n*3),m=r.hautmitte||[.2,.1],g=r.glut,c=g?new T.Color(g.c).multiplyScalar(1.7):0;for(let i=0;i<n;i++){B.set([m[0],m[1],g?g.G:2,0],i*4);if(g){const k=Math.min(1,Math.max(0,(p.getY(i)-g.y)/.04));G.set([c.r*k,c.g*k,c.b*k],i*3)}}ge.setAttribute('ruhe',p.clone());ge.setAttribute('gB',new T.BufferAttribute(B,4));ge.setAttribute('gC',new T.BufferAttribute(G,3));return hautM[TYP[r.hauttyp]]}
// ---------- Flügel und Flossen. gA: x Art (0 Schuppenflügel, 1 Glasflügel, 2 Flughaut, 3 Flosse), y Spannweite, z Tiefe, w Hinterflügel · gB: Zeichnung · gC: Augenfleck ----------
const fläche=(tr)=>{const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8,transparent:tr,depthWrite:!tr});m.userData.index=1;if(tr)m.userData.ohneSchatten=true;m.onBeforeCompile=s=>{s.vertexShader='attribute vec4 gA,gB;attribute vec3 gC;varying vec4 fA,fB;varying vec3 fC;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfA=gA;fB=gB;fC=gC;');s.fragmentShader='varying vec4 fA,fB;varying vec3 fC;float fRo;vec3 fE;\n'+RAUSCH+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 c=diffuseColor.rgb,g2=fB.rgb;float u=fA.y,v=fA.z,ho=fA.w;fRo=.82;fE=vec3(0.);float fu=fwidth(u)+.002,fv=fwidth(v)+.004;float ad=0.;for(int i=1;i<8;i++){float k=float(i)/8.;float z=k+(.5-k)*(1.-u)*.5+.03*sin(u*5.+k*9.);ad=max(ad,1.-smoothstep(.0,.008+fv,abs(v-z)));}
 if(fA.x<.5){float st=un(vec3(u*150.,v*110.,ho*9.)),wo=un(vec3(u*9.,v*7.,ho*5.));float za=.018*sin(v*46.)+.03*sin(v*9.+2.);c=mix(c,g2,smoothstep(.25,.75,u*.75+.35*wo));
  c=mix(c,c*.32,smoothstep(.024,.008,abs(u+za-.34)));c=mix(c,c*.32,smoothstep(.028,.01,abs(u+za*1.4-.56)));c=mix(c,g2*1.35+.02,smoothstep(.022,.008,abs(u+za*1.4-.595))*.8);
  float ra=max(u,ho>.5?v*.98:0.);c=mix(c,c*.28,smoothstep(.86,.9,ra));float mo=length(vec2((ra-.905)*2.4,fract((ho>.5&&v>u?u:v)*8.)-.5));c=mix(c,g2*1.3,smoothstep(.2,.13,mo)*step(.86,ra)*.8);c=mix(c,g2*.5+.12,smoothstep(.965,.985,ra)*.6);
  vec2 q=(vec2(u,v)-(ho>.5?vec2(.56,.5):vec2(.7,.42)))*vec2(1.,ho>.5?.62:.5);float d=length(q);vec3 au=mix(vec3(.012),fC,smoothstep(.028,.036,d));au=mix(au,vec3(.02),smoothstep(.066,.072,d));au=mix(au,fC*1.25+.05,smoothstep(.079,.084,d));au=mix(au,vec3(.95),smoothstep(.012,.008,length(q-vec2(-.012,-.009))));c=mix(c,au,smoothstep(.1,.094,d));fE+=fC*fB.w*smoothstep(.09,.06,d)*smoothstep(.026,.04,d);
  c=mix(c,c*.6,ad*.55);c*=.74+.5*st;c*=.7+.3*smoothstep(0.,.18,u);}
 else if(fA.x<1.5){float q=0.;for(int i=0;i<2;i++){float n=i==0?13.:21.;vec2 z=vec2(u*n,v*7.+.5*mod(floor(u*n),2.));q=max(q,1.-smoothstep(.02,.05+fwidth(z.x),min(fract(z.x),1.-fract(z.x))));if(i==0)q*=step(.25,v);}float ra=1.-smoothstep(.0,.05,min(v,min(1.-v,1.-u)));float k=max(max(ad,q*.6),ra);vec3 si=.5+.5*cos(6.283*(vec3(0.,.33,.67)+u*1.4+v*1.9));float fl=(1.-smoothstep(.03,.045,abs(u-.86)))*(1.-smoothstep(.1,.16,v));c=mix(mix(g2,si,.3),c*.35,max(k,fl));diffuseColor.a=mix(.26,.94,max(k,fl));fRo=.2;}
 else if(fA.x<2.5){float n=un(vec3(u*26.,v*20.,3.)),x=abs(un(vec3(u*14.,v*12.,8.))-.5);c*=.72+.5*n;c=mix(c,c*.5,smoothstep(.035,.0,x)*.7);c=mix(c,g2,smoothstep(.93,1.,v)*.4);fRo=.55;}
 else {float n=v*fB.w,k=abs(fract(n)-.5)*2.,ra=smoothstep(.55,.95,1.-k);float kn=smoothstep(.12,.0,abs(fract(u*9.)-.5))*ra;c=mix(c*1.25,c*.42,ra);c=mix(c,c*.7,kn);c*=.8+.35*un(vec3(u*30.,v*24.,2.));c=mix(c,c*.55,smoothstep(.45,.6,un(vec3(u*6.,v*9.,4.)))*.6);diffuseColor.a=mix(mix(.86,.5,u),.97,ra);fRo=.3;}
 diffuseColor.rgb=c;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=fRo;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=fE+diffuseColor.rgb*(fA.x<.5?.08:.16);`)};m.customProgramCacheKey=()=>'fläche'+tr;return m};
export const flügelD=fläche(false),flügelT=fläche(true);
// Fläche mit u,v in die Attribute legen. w: art, hinten, f2 zweite Farbe, zahl Strahlen/Leuchten, p Fleck
export function haut(g,U,V,f,w={}){const n=g.attributes.position.count,K=new Float32Array(n*3),A=new Float32Array(n*4),B=new Float32Array(n*4),D=new Float32Array(n*3),c=new T.Color(f),b=new T.Color(w.f2||f),p=new T.Color(w.p||'#000');for(let i=0;i<n;i++){c.toArray(K,i*3);A.set([w.art||0,Math.floor(i/(V+1))/U,(i%(V+1))/V,w.hinten||0],i*4);B.set([b.r,b.g,b.b,w.zahl||0],i*4);p.toArray(D,i*3)}for(const[k,a,s]of[['color',K,3],['gA',A,4],['gB',B,4],['gC',D,3]])g.setAttribute(k,new T.BufferAttribute(a,s));return g}
// ---------- Flamme: innen hell, am Rand durchsichtig, mit aufsteigenden Schlieren ----------
export const FT={value:0};export const flammeM=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});flammeM.userData.index=1;flammeM.userData.ohneSchatten=true;
flammeM.onBeforeCompile=s=>{s.uniforms.ft=FT;s.vertexShader='attribute vec3 ruhe;attribute vec4 gA;varying vec3 lR;varying vec4 lA;varying vec3 lN,lV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlR=ruhe;lA=gA;').replace('#include <project_vertex>',`#include <project_vertex>
#ifdef USE_SKINNING
lN=transformedNormal;
#else
lN=normalMatrix*normal;
#endif
lV=-mvPosition.xyz;`);
 s.fragmentShader='uniform float ft;varying vec3 lR;varying vec4 lA;varying vec3 lN,lV;\n'+RAUSCH+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float k=abs(dot(normalize(lN),normalize(lV))),v=lA.y;float n=un(vec3(lR.x*16.,lR.y*9.-ft*1.7,lR.z*16.))*.65+un(vec3(lR.x*38.,lR.y*20.-ft*3.1,lR.z*38.))*.35;float a=pow(k,lA.z)*mix(1.,smoothstep(.2,.75,n+.35*(1.-v)),smoothstep(.1,.5,v))*(1.-smoothstep(.62,1.,v))*lA.w;diffuseColor.rgb*=.75+.8*pow(k,3.)*(1.-v);diffuseColor.a=a;`)};flammeM.customProgramCacheKey=()=>'flamme2';
