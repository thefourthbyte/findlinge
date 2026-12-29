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
// Am Hautnetz ausgerechnet: Finger, Daumen und Handballen liegen am Gegenstand an und stecken nicht darin. Je Zeile Halbmesser im Handmaß, Haltung, Tiefe des Gegenstands
const FEST={rund:[[.042,.156,.342,.124,.262,.379,.151,.194,.29,.14,-.002,.126,.12,.139,.173,.093,1.137,-.027,.0031],[.038,.156,.434,.16,.271,.467,.192,.205,.37,.182,-.003,.208,.135,.119,.19,.096,1.037,-.03,.0031],[.035,.203,.434,.186,.309,.501,.219,.22,.438,.198,.019,.246,.149,.021,.197,.099,.982,-.013,.003],[.031,.197,.563,.223,.315,.627,.237,.242,.54,.207,.033,.335,.146,-.025,.203,.1,.883,-.029,.003],[.0275,.224,.675,.159,.341,.744,.199,.279,.638,.177,.08,.391,.129,-.077,.196,.1,.807,-.027,.0029],[.024,.222,.832,.124,.371,.895,.197,.352,.778,.205,.176,.539,.178,-.106,.197,.101,.728,-.03,.0031]],lampe:[[.021,.189,.923,.076,.382,1.03,.071,.408,.936,.011,.275,.731,-.075,.094,-.236,-.191,-.079,-.029,.0031],[.0188,.242,.965,.103,.467,1.072,.072,.492,.961,.037,.371,.725,-.022,.093,-.231,-.19,-.079,-.028,.0033]],lampeT:[[.021,.192,.908,.097,.376,1.026,.1,.388,.941,.058,.273,.721,-.035,-.116,-.261,-.201,.3,-.01,.0031],[.0188,.092,1.067,.13,.331,1.149,.138,.398,1.034,.081,.308,.806,-.028,-.109,-.243,-.2,.301,.012,.0031]],henkel:[[.0128,-.178,.671,.678,-.081,.832,.729,-.131,.655,.609,-.291,.155,.288,.301,.42,.4,.34,-.03,.002],[.0115,-.168,.706,.713,-.092,.885,.76,-.147,.713,.646,-.298,.196,.318,.3,.416,.402,.338,-.03,.0023],[.0094,-.177,.782,.805,-.167,.974,.874,-.192,.811,.742,-.298,.247,.407,.3,.419,.4,.341,-.03,.0019]],klinke:[[.0095,.136,1.539,.118,.12,1.575,.202,.031,1.458,.237,-.13,1.114,.212,.779,.947,.9,.601,-.017,.0012]]},SPITZ={h:[.3754,.6823,.3459,.3847,.7009,.3456,.65,.8503,.4,.6999,.8997,.3997,.1209,.3954,.3,.6158,0,0],c:[.0911,.0465,.0637]};
const FT={},fest=(n,R)=>{const L=FEST[n],K=n+R.toFixed(4);return FT[K]||(FT[K]=(()=>{let i=0;while(i<L.length-2&&R<L[i+1][0])i++;const a=L[i],b=L[i+1]||a,w=a===b?0:Math.max(0,Math.min(1,(a[0]-R)/(a[0]-b[0])));const x=a.slice(1).map((v,j)=>v+(b[j+1]-v)*w);return{h:[...x.slice(0,17),0],d:x[17]}})())};
// Tiefe der Achse eines runden Gegenstands in der Hand
export const TIEFE=(n,R)=>flä+R+fest(n,R).d;
// Am Hautnetz ausgerechnet: Alle fünf Kuppen und der Handballen liegen an, kein Finger steckt im Gerät. w: Winkel zwischen Finger und Längsachse, c: Gerätemitte in der Hand
const TELm={h:[-.291,-.009,-.201,-.268,.063,.069,-.37,.542,.269,-.345,.364,.41,-.211,.156,.149,.216,.027,0],w:.797,c:[.128,.032,.022]},TELf={h:[-.264,-.056,-.179,-.268,.072,.08,-.336,.427,.287,-.333,.274,.316,-.268,.059,.065,.194,.051,0],w:.823,c:[.126,.034,.023]};
export const TELG=g=>g<.95?TELf:TELm;
export const GRIFF={
 // Daumen liegt gestreckt oben auf dem Rohr, am Schalter
 lampeT:(R=.0188)=>fest('lampeT',R).h,
 lampe:(R=.0188)=>fest('lampe',R).h,
 henkel:(R=.0094)=>fest('henkel',R).h,
 rund:R=>fest('rund',R).h,
 // Papier, Mappe: gestreckte Finger dahinter, Daumen davor
 blatt:(dick=.002)=>aus('b'+dick,()=>{const o=[-.24,-.30,-.17,-.24,-.33,-.17,-.26,-.36,-.18,-.28,-.36,-.18,.20,.10,.05,.50,-.012,0];const p=o.slice(12,16),zi=lage(0,o.slice(0,3)),d0=G.fr[0][1]+G.dr[2]+dick;for(let w=0;w<40;w++){const D=lage(4,p);if(segAb(D[2],D[3],zi[0].clone().lerp(zi[1],.4),zi[2])<d0+.0008)break;p[0]+=.025;p[3]+=.006}o.splice(12,4,...p);return o}),
 // Verletzter Unterarm im Ärmel, von unten gestützt: Er liegt der Länge nach in der Hand, der Daumen fasst vorn herum
 arm:()=>aus('arm',()=>umgreife({c:[.070,0,.0128+.0505],u:[1,-.05,0],R:.0505,h:.3,max:[.8,.9,.6],von:[-.42,-.35,-.2],sp:.03,daumen:{vor:-.45,max:[.6,.7,.6]}})),
 // Kleines auf der offenen Hand
 schale:()=>[-.16,-.20,-.10,-.17,-.24,-.10,-.17,-.24,-.10,-.16,-.22,-.08,-.10,.05,.05,.18,.03,0],
 // Zwischen Daumen und zwei Fingerspitzen, wie eine Spritze oder ein Stift
 spitz:()=>SPITZ.h,
 // Telefon: Es liegt schräg in der Hand. Zeigefinger auf der Rückseite, die drei anderen greifen um die eine Kante, der Daumen hält an der anderen
 hörer:g=>TELG(g).h,
 // Flache Hand unter oder an einer Last
 flach:()=>[-.27,-.37,-.22,-.28,-.40,-.22,-.31,-.43,-.23,-.35,-.44,-.24,-.20,-.05,0,.12,.03,0],
 // Hand unter etwas Weichem: Finger folgen der Rundung
 stütz:()=>[.12,.10,.02,.18,.14,.04,.24,.18,.06,.32,.22,.08,-.05,.10,.10,.40,.03,0],
 klinke:()=>fest('klinke',.0095).h,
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
const E3=(x,y,z)=>new T.Vector3(x,y,z);export function griffAn(art,g,o={}){const k=S*g;if(art=='rund'){const R=o.r/k,c=rund(R,R>.026?.086:.083,R>.026?.16:.24);c.c[2]=TIEFE('rund',R);return{h:GRIFF.rund(R),c:handOrt(c.c,g),ha:handAchse(c.u),oa:E3(0,1,0),p:E3(0,o.h,0)}}
 if(art=='henkel'){const R=o.r/k;return{h:GRIFF.henkel(R),c:handOrt([.116,-.001,.0022+TIEFE('henkel',R)],g),ha:handAchse([.06,1,0]),oa:E3(0,0,1),p:E3(0,0,0)}}
 if(art=='spitz'){return{h:GRIFF.spitz(),c:handOrt(SPITZ.c,g),ha:handAchse([-.10,1,.05]),oa:E3(-1,0,0),fest:1,p:E3(0,.0126,0)}}
 if(art=='blatt')return{h:GRIFF.blatt(),c:handOrt(klemme(),g),ha:handAchse([-.05,.08,1]),oa:E3(0,1,0),fest:1,p:E3(o.b1,o.d||.004,o.b0)};
 if(art=='telefon'){const q=TELG(g);return{h:q.h,c:handOrt(q.c,g),ha:handAchse([0,0,1]),oa:E3(0,0,1),fest:1,p:E3(0,0,0)}}
 return{h:GRIFF.schale(),c:handOrt([.092,0,.0172],g),ha:handAchse([-.05,0,1]),oa:E3(0,1,0),fest:1,p:E3(0,o.h||0,0)}}
