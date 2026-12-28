// Hände: eine gemeinsame, einmal modellierte Form (handform.js), je Hand 15 Gelenke, dazu Haltungen und Griffe.
// Achsen der Hand: l vom Handgelenk zur Fingerspitze, q zur Daumenseite, d zur Handfläche
import {T,C,clamp} from './kern.js';import {FORM as F} from './handform.js';import {zeug} from './stoff.js';
const roh=(s,A)=>{const q=atob(s),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);return new A(u.buffer)},P=roh(F.p,Uint16Array),N=roh(F.no,Int8Array),TR=roh(F.t,Uint16Array),RO=roh(F.r,Uint8Array),SCH=roh(F.c,Uint8Array),IX=roh(F.i,Uint8Array),GW=roh(F.w,Uint8Array),n=F.n,k3=F.sp/65535,S=F.S,G=F.g;
export const FN=['f0a','f0b','f0c','f1a','f1b','f1c','f2a','f2b','f2c','f3a','f3b','f3c','da','db','dc'];
const JP=[...G.f.flatMap(f=>f.slice(0,3)),...G.d.slice(0,3)];
// Knochen anlegen: X = Mitte der Hand quer zum Körper, g = Größe
export function handKnochen(r,e,s,X,g){const w=(p)=>[X-s*p[2]*S*g,.887-p[0]*S*g,.01+p[1]*S*g];FN.forEach((f,i)=>{r.kn(f+e,(i%3?FN[i-1]:'hand')+e,...w(JP[i]));r.k[f+e].frei=1})}
// Haut über die Knochen legen
export function baueHand(r,mat,o,e,s,X,hs){const Hs=o.handschuh,g=hs*S*(Hs?1.045:1),H=C(o.haut),rot=H.clone().multiply(C('#ffb9a6')).multiplyScalar(1.02),nagel=H.clone().multiplyScalar(1.3).lerp(C('#eec4b4'),.42),dun=H.clone().multiply(C('#a8685a')),m=Hs?F.haut:n,p=new Float32Array(m*3),no=new Float32Array(m*3),c=new Float32Array(m*3),t=C(Hs||'#fff'),si=new Uint16Array(m*4),sw=new Float32Array(m*4),K=['hand',...FN].map(b=>r.k[b+e].i),dick=Hs?.0009:(o.frau?-.0006:o.kind?-.0003:(o.w>1.08?.0006:.0001)),alt=o.traurig||/^#[b-f][0-9a-f][b-f]/i.test(o.haar||'')?.3:0;
 for(let i=0;i<m;i++){const N3=[N[i*3]/127,N[i*3+1]/127,N[i*3+2]/127],v=[0,1,2].map(a=>F.lo[a]+P[i*3+a]*k3+N3[a]*dick/hs);p[i*3]=X-s*v[2]*g;p[i*3+1]=.887-v[0]*g;p[i*3+2]=.01+v[1]*g;no[i*3]=-s*N3[2];no[i*3+1]=-N3[0];no[i*3+2]=N3[1];
  if(Hs)t.set(Hs).multiplyScalar(1-.4*SCH[i]/255);else if(i<F.haut)t.copy(H).lerp(rot,.62*RO[i]/255).lerp(dun,clamp(SCH[i]/255*(.62+alt),0,.9));else t.copy(nagel);t.toArray(c,i*3);for(let a=0;a<4;a++){si[i*4+a]=K[IX[i*4+a]];sw[i*4+a]=GW[i*4+a]/255}
  // Was im Ärmel steckt, gehört zum Unterarm: So sticht der Handansatz beim Abwinkeln nicht durch den Bund
  const q=clamp((.006-v[0])/.026,0,1);if(q>0){for(let a=0;a<4;a++)sw[i*4+a]*=1-q;let a=3;for(let b=0;b<4;b++)if(sw[i*4+b]<=.001){a=b;break}si[i*4+a]=r.k['ell'+e].i;sw[i*4+a]=q}}
 const I=[];for(let i=0;i<TR.length;i+=3){const[a,b,d]=[TR[i],TR[i+1],TR[i+2]];if(Hs&&a>=m)continue;s<0?I.push(a,d,b):I.push(a,b,d)}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(p,3));q.setAttribute('normal',new T.BufferAttribute(no,3));q.setIndex(I);zeug(q,'#fff',{t:Hs?o.hsart||'leder':'haut'});q.attributes.color.array.set(c);q.attributes.normal.array.set(no);r.zuFest(mat,q,si,sw)}
// ---------- Haltungen ----------
// 18 Werte: je Finger Grund-, Mittel-, Endgelenk (Beugung gegenüber der Ruheform), Daumen dreimal, Daumen vor die Handfläche, Spreizung, frei
const RB=G.fb.map(b=>b.map(x=>x*Math.PI/180));
// Alte Kurzform [Zeigefinger Grund, Spitze, übrige Grund, Spitze, Daumen] in eine natürliche Kaskade übersetzen
export function aus5([a,b,c,d,z]){const o=new Array(18).fill(0),lo=[a,c,c+.05*(c>.1?1:0),c+.10*(c>.1?1:0)],hi=[b,d,d+.05*(d>.1?1:0),d+.08*(d>.1?1:0)];for(let i=0;i<4;i++){o[i*3]=Math.max(-.42,lo[i]-RB[i][0]);o[i*3+1]=Math.max(-.40,hi[i]*1.02-RB[i][1]+.06);o[i*3+2]=Math.max(-.22,hi[i]*.62-RB[i][2]+.05)}
 o[12]=z>0?z*.42:z*.8;o[13]=z>0?z*.55:z*.45;o[14]=z>0?z*.7:z*.35;o[15]=z>0?z*.62:0;const auf=1-clamp((a+b+c+d)/2.2,0,1);o[16]=.05*auf-.035*(1-auf);return o}
// Griff um etwas Rundes: Die Finger schließen sich Glied für Glied, bis sie anliegen
const v3=(a)=>new T.Vector3(...a),FJ=G.f.map(f=>f.map(v3)),FA=G.fa.map(v3),DJ=G.d.map(v3),DA=G.da.map(v3),DV=(()=>{const t=DJ[1].clone().sub(DJ[0]).normalize();return new T.Vector3().crossVectors(t,new T.Vector3(0,-.12,1)).normalize()})();
const spreiz=(i,w)=>[1,.12,-.75,-1.7][i]*w,achD=new T.Vector3(0,0,1),qa=new T.Quaternion(),qb=new T.Quaternion();
// Lage der Fingerglieder für Beugungen a (Handachsen)
export function lage(i,a,sp=0){const J=i<4?FJ[i]:DJ,A=i<4?[FA[i],FA[i],FA[i]]:DA,o=[J[0].clone()],q=new T.Quaternion();if(i<4)q.setFromAxisAngle(achD,spreiz(i,sp));else q.setFromAxisAngle(DV,a[3]||0);for(let j=0;j<3;j++){q.multiply(qb.setFromAxisAngle(A[j],a[j]));o.push(o[j].clone().add(J[j+1].clone().sub(J[j]).applyQuaternion(q)))}return o}
const abst=(a,b,c,u,h)=>{let m=9;for(let k=0;k<=6;k++){const p=a.clone().lerp(b,k/6).sub(c),x=clamp(p.dot(u),-h,h);m=Math.min(m,p.addScaledVector(u,-x).length())}return m},segAb=(a,b,c,d)=>{let m=9;for(let i=0;i<=5;i++)for(let k=0;k<=5;k++)m=Math.min(m,a.clone().lerp(b,i/5).distanceTo(c.clone().lerp(d,k/5)));return m};
export function umgreife({c,u,R,h=.2,max=[1.25,1.75,1.0],von=[-.25,-.3,-.15],daumen,sp=-.02,finger=[1,1,1,1],lose=0}){const o=new Array(18).fill(0),cc=v3(c),uu=v3(u).normalize();o[16]=sp;const L=[];
 for(let i=0;i<4;i++){const a=von.slice(),fr=G.fr[i];for(let j=0;j<3;j++){const mx=max[j]*finger[i];while(a[j]<mx){a[j]+=.045;const p=lage(i,a,sp);let zu=false;for(let k=j;k<3;k++){const r=(fr[k]+fr[k+1])/2*(k==2?.96:.94);if(abst(p[k],p[k+1],cc,uu,h)<R+r-.0006){zu=true;break}}if(zu){a[j]-=.03;break}}}for(let j=0;j<3;j++)o[i*3+j]=a[j]-lose*.12;L.push(lage(i,a,sp))}
 // Daumen: von außen heran, bis er am Gegenstand oder auf dem Zeigefinger liegt
 const D=daumen||{},a=[-.12,-.25,-.2,D.vor??.55],mx=D.max||[.75,.95,.9];const stößt=k0=>{const p=lage(4,a);for(let k=k0;k<3;k++){const r=(G.dr[k]+G.dr[k+1])/2*.93;if(abst(p[k],p[k+1],cc,uu,h)<R+r-.0004)return true;if(k>0)for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(segAb(p[k],p[k+1],L[i][j],L[i][j+1])<r+(G.fr[i][j]+G.fr[i][j+1])/2*.9)return true}return false};
 for(let j=0;j<3;j++)while(a[j]<mx[j]){a[j]+=.05;if(stößt(j)){a[j]-=.04;break}}for(let j=0;j<4;j++)o[12+j]=a[j];return o}
// Handfläche bei l=.08 liegt etwa .013 vor der Mittelebene
const flä=.0128;export const rund=(R,l=.082,neig=.26,o={})=>({c:[l,-.001,flä+R],u:[neig,1,o.t||0],R,...o});
const merk=new Map(),aus=(k,f)=>{if(!merk.has(k))merk.set(k,f());return merk.get(k)};
export const GRIFF={
 // Daumen liegt gestreckt oben auf dem Rohr, am Schalter
 lampeT:()=>aus('lampeT',()=>umgreife(rund(.0165,.083,.34,{daumen:{vor:.30,max:[.30,.35,.25]}}))),
 lampe:()=>aus('lampe',()=>umgreife(rund(.0165,.083,.34,{daumen:{vor:-.1,max:[1.0,1.2,1.1]}}))),
 henkel:(R=.009)=>aus('h'+R,()=>{const o=umgreife({c:[.116,-.001,.0150+R],u:[.06,1,0],R,max:[.55,1.75,1.05],von:[-.05,-.2,-.1],daumen:{vor:.62}});o.splice(12,4,.30,.42,.40,.34);return o}),
 rund:R=>aus('r'+R.toFixed(3),()=>umgreife(rund(R,R>.026?.086:.083,R>.026?.16:.24,{daumen:{vor:R>.026?.95:.7}}))),
 // Papier, Mappe: gestreckte Finger dahinter, Daumen davor
 blatt:(dick=.002)=>aus('b'+dick,()=>{const o=[-.24,-.30,-.17,-.24,-.33,-.17,-.26,-.36,-.18,-.28,-.36,-.18,.20,.10,.05,.50,-.012,0];const p=o.slice(12,16),zi=lage(0,o.slice(0,3)),d0=G.fr[0][1]+G.dr[2]+dick;for(let w=0;w<40;w++){const D=lage(4,p);if(segAb(D[2],D[3],zi[0].clone().lerp(zi[1],.4),zi[2])<d0+.0008)break;p[0]+=.025;p[3]+=.006}o.splice(12,4,...p);return o}),
 // Verletzter Unterarm im Ärmel, von unten gestützt: Er liegt der Länge nach in der Hand, der Daumen fasst vorn herum
 arm:()=>aus('arm',()=>umgreife({c:[.070,0,.0128+.0505],u:[1,-.05,0],R:.0505,h:.3,max:[.8,.9,.6],von:[-.42,-.35,-.2],sp:.03,daumen:{vor:-.45,max:[.6,.7,.6]}})),
 // Kleines auf der offenen Hand
 schale:()=>[-.16,-.20,-.10,-.17,-.24,-.10,-.17,-.24,-.10,-.16,-.22,-.08,-.10,.05,.05,.18,.03,0],
 // Zwischen Daumen und zwei Fingerspitzen, wie eine Spritze oder ein Stift
 spitz:R=>aus('s'+R.toFixed(3),()=>{const o=umgreife({c:[.132,.0135,.0400],u:[-.10,1,.05],R,max:[1.2,1.3,.55],von:[.30,.25,.05],daumen:{vor:.80,max:[.5,.6,.45]}});o.splice(6,6,.55,.75,.35,.62,.82,.38);return o}),
 // Telefon am Ohr: Zeigefinger lang auf der Rückseite, die übrigen und der Daumen an den Kanten
 hörer:()=>[.06,.02,.0,.16,.20,.10,.24,.34,.16,.36,.48,.22,.05,.10,.15,.70,.03,0],
 // Flache Hand unter oder an einer Last
 flach:()=>[-.27,-.37,-.22,-.28,-.40,-.22,-.31,-.43,-.23,-.35,-.44,-.24,-.20,-.05,0,.12,.03,0],
 // Hand unter etwas Weichem: Finger folgen der Rundung
 stütz:()=>[.12,.10,.02,.18,.14,.04,.24,.18,.06,.32,.22,.08,-.05,.10,.10,.40,.03,0],
 klinke:()=>aus('k',()=>umgreife({c:[.094,-.001,.0225],u:[.05,1,0],R:.0095,max:[1.0,1.6,1.0],daumen:{vor:.60}})),
 auflegen:()=>[-.02,-.12,-.08,.00,-.14,-.08,.03,-.14,-.08,.07,-.12,-.06,-.12,.0,.0,.22,.035,0],
 abzug:()=>aus('a',()=>{const o=umgreife(rund(.0165,.083,.34,{daumen:{vor:.65}})).slice();o[0]=.05;o[1]=.35;o[2]=.12;return o})};
// ---------- Bewegung ----------
const ziel=new Array(18);
export function bewegeHand(r,u,e,Z,dt,hart){const s=e=='L'?-1:1,f=(u.fi=u.fi||{})[e]||(u.fi[e]=Z.slice()),k=hart?1:1-Math.exp(-dt*11);for(let i=0;i<18;i++)f[i]+=(Z[i]-f[i])*k;
 // Drehachsen aus den Handachsen in die Körperachsen; links gespiegelt
 const w=(a,x,q)=>q.setFromAxisAngle(ax.set(-s*a.z,-a.x,a.y).multiplyScalar(s),x);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){const b=r.k[FN[i*3+j]+e],A=i<4?FA[i]:DA[j];w(A,f[i*3+j],b.quaternion);if(j==0)b.quaternion.premultiply(i<4?w(achD,spreiz(i,f[16]),qb):w(DV,f[15],qb))}}
const ax=new T.Vector3();
// Punkt der Hand (l,q,d) im Handknochen und Drehung, bei der die Finger nach l und die Handfläche nach d zeigen
export const handOrt=(c,g,e='L')=>{const s=e=='L'?-1:1;return new T.Vector3(-s*c[2]*S*g,.002-c[0]*S*g,.002+c[1]*S*g)};export const handAchse=(a,e='L')=>{const s=e=='L'?-1:1;return new T.Vector3(-s*a[2],-a[0],a[1]).normalize()};
const mx_=new T.Matrix4(),vx=new T.Vector3(),vy=new T.Vector3(),vz=new T.Vector3();export function handDreh(l,d,e='L',q=new T.Quaternion()){const s=e=='L'?-1:1;vy.copy(l).normalize().negate();vx.copy(d).multiplyScalar(-s);vx.addScaledVector(vy,-vx.dot(vy)).normalize();vz.crossVectors(vx,vy);return q.setFromRotationMatrix(mx_.makeBasis(vx,vy,vz))}
// Wo zwischen Daumen und Zeigefinger ein Blatt klemmt
export const klemme=()=>aus('kl',()=>{const o=GRIFF.blatt(),D=lage(4,o.slice(12,16)),Z=lage(0,o.slice(0,3),o[16]),t=D[2].clone().lerp(D[3],.62),z=Z[0].clone().lerp(Z[1],.9);let b=9,f=null;for(let j=0;j<3;j++)for(let k=0;k<=8;k++){const p=Z[j].clone().lerp(Z[j+1],k/8),d=p.distanceTo(t);if(d<b){b=d;f=p}}t.lerp(f||z,.52);return[t.x,t.y,t.z]});
// Was eine Figur in der Hand hält: Lage in der Hand (c), Handachse (ha) und Achse des Gegenstands (oa), die aufeinander liegen sollen, und Haltung der Finger
const E3=(x,y,z)=>new T.Vector3(x,y,z);export function griffAn(art,g,o={}){const k=S*g;if(art=='rund'){const R=o.r/k,c=rund(R,R>.026?.086:.083,R>.026?.16:.24);return{h:GRIFF.rund(R),c:handOrt(c.c,g),ha:handAchse(c.u),oa:E3(0,1,0),p:E3(0,o.h,0)}}
 if(art=='henkel'){const R=o.r/k;return{h:GRIFF.henkel(+R.toFixed(4)),c:handOrt([.116,-.001,.0150+R],g),ha:handAchse([.06,1,0]),oa:E3(0,0,1),p:E3(0,0,0)}}
 if(art=='spitz'){const R=o.r/k;return{h:GRIFF.spitz(R),c:handOrt([.132,.0135,.0400],g),ha:handAchse([-.10,1,.05]),oa:E3(0,1,0),fest:1,p:E3(0,o.h,0)}}
 if(art=='blatt')return{h:GRIFF.blatt(),c:handOrt(klemme(),g),ha:handAchse([-.05,.08,1]),oa:E3(0,1,0),fest:1,p:E3(o.b1,o.d||.004,o.b0)};
 if(art=='telefon')return{h:[-.10,-.16,-.10,-.06,-.12,-.08,.00,-.06,-.04,.08,.04,.02,.06,.18,.22,.62,.0,0],c:handOrt([.104,.002,.0128+.0052/k],g),ha:handAchse([0,0,1]),oa:E3(0,0,1),fest:1,p:E3(.004,-.018,0)};
 return{h:GRIFF.schale(),c:handOrt([.092,0,.0172],g),ha:handAchse([-.05,0,1]),oa:E3(0,1,0),fest:1,p:E3(0,o.h||0,0)}}
