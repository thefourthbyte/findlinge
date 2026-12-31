// Jens’ Wunde nähen: eigene Nahaufnahme mit wirklichen Händen, Nadelhalter, Pinzette, gebogener Nadel und Faden.
// Jeder Stich geht durch beide Wundränder, wird durchgezogen, geknotet und gekürzt. Dabei schließt sich die Wunde Stück für Stück.
import {T,C,hh,clamp} from './kern.js';import {Rig} from './rig.js';import {handKnochen,baueHand,bewegeHand,handOrt,handAchse,umgreife,GRIFF} from './haende.js';import {gitter,zeug,stoffM} from './stoff.js';
const {sin,cos,PI,abs,min,max,exp,sqrt}=Math,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mi=(a,b,t)=>a+(b-a)*t;
const X0=-.215,X1=.141,N=7;
// Unterarm: Querschnitt und Lage. h über der Mitte, q quer (positiv zum Betrachter hin)
const ry=x=>mi(.047,.0225,st(-.14,.15,x))+.002*sin(x*22+1),rz=x=>mi(.053,.031,st(-.12,.15,x))+.0015*sin(x*17),cy=x=>.045-.010*st(-.1,.15,x);
const auf=(x,f,d=0)=>{const a=ry(x)+d,b=rz(x)+d;return[x,cy(x)+cos(f)*a,sin(f)*b]};
// Mittellinie der Wunde: x und Winkel um den Arm
const WX=t=>mi(-.064,.056,t),WF=t=>.30-.52*t+.07*sin(t*7.2)+.05*sin(t*15);
const wP=(t,d=0,h=0)=>{const x=WX(t),e=.004,x2=WX(t+e),f=WF(t),r=rz(x),tx=x2-x,tz=(WF(t+e)-f)*r,l=Math.hypot(tx,tz);return V(...auf(x-tz/l*d,f+tx/l*d/r,h))};
const TS=Array.from({length:N},(_,i)=>.10+.80*i/(N-1));
let W=null;
// Weiche Farbe ohne ctx.filter (fehlt in Safari): gezeichnet wird außerhalb, zu sehen ist nur der weiche Schatten
const weich=(g,px,col,fn)=>{g.save();g.shadowColor=col;g.shadowBlur=px*2;g.shadowOffsetX=6000;g.fillStyle=g.strokeStyle='#000';const m=g.getTransform();g.setTransform(1,0,0,1,-6000,0);g.transform(m.a,m.b,m.c,m.d,m.e,m.f);fn(g);g.restore()};
function malHaut(){const w=2048,h=1024,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),B=document.createElement('canvas');B.width=1024;B.height=512;const b=B.getContext('2d'),PX=x=>(x-X0)/(X1-X0)*w,PY=f=>(f/PI*.5+.5)*h;
 g.fillStyle='#c4917a';g.fillRect(0,0,w,h);b.fillStyle='#808080';b.fillRect(0,0,1024,512);
 for(let i=0;i<620;i++){const x=hh(i,1)*w,y=hh(i,2)*h,r=30+hh(i,3)*120,k=hh(i,4),q=g.createRadialGradient(x,y,0,x,y,r),f=k<.34?'150,84,66':k<.68?'214,164,136':'186,128,104';q.addColorStop(0,`rgba(${f},.10)`);q.addColorStop(1,`rgba(${f},0)`);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
 // Adern
 g.lineCap='round';for(let i=0;i<5;i++){let x=PX(-.13),y=PY(-.9+i*.42);g.beginPath();g.moveTo(x,y);for(let k=1;k<16;k++){x+=w/18;y+=(hh(i*20+k,7)-.5)*34;g.lineTo(x,y)}g.strokeStyle='rgba(88,104,112,.13)';g.lineWidth=11;g.stroke();g.strokeStyle='rgba(88,104,112,.10)';g.lineWidth=5;g.stroke()}
 // Poren und feine Hautlinien
 for(let i=0;i<15000;i++){const x=hh(i,11)*1024,y=hh(i,12)*512,k=hh(i,13);b.fillStyle=k<.6?'rgba(40,40,40,.32)':'rgba(214,214,214,.25)';b.beginPath();b.ellipse(x,y,.6+k*1.1,.5+k*.7,k*3,0,7);b.fill()}
 for(let i=0;i<900;i++){const x=hh(i,14)*1024,y=hh(i,15)*512,a=hh(i,16)>.5?.5:-.5;b.strokeStyle='rgba(60,60,60,.22)';b.lineWidth=.7;b.beginPath();b.moveTo(x,y);b.lineTo(x+cos(a)*9,y+sin(a)*9);b.stroke()}
 // Desinfiziert: gelbbraunes Jod mit weichem Rand
 const m=[PX(-.004),PY(.02)];for(const[rx,ry_,a]of[[560,250,.30],[500,215,.26],[430,180,.20]])weich(g,9,`rgba(146,78,20,${a})`,()=>{g.translate(...m);g.rotate(-.05);g.beginPath();for(let i=0;i<=60;i++){const q=i/60*2*PI,f=1+.07*sin(q*3+rx)+.05*sin(q*7+1)+.03*sin(q*13);g.lineTo(cos(q)*rx*f,sin(q)*ry_*f)}g.fill()});
 for(let i=0;i<9;i++){const y=PY(-.62+i*.16);g.strokeStyle='rgba(120,58,14,.10)';g.lineWidth=16;g.beginPath();g.moveTo(PX(-.09),y);g.bezierCurveTo(PX(-.03),y-22,PX(.03),y+20,PX(.085),y-6);g.stroke()}
 // Rötung um die Wunde, verlaufenes und angetrocknetes Blut
 const lin=(o,wd,col,bl)=>weich(g,bl,col,()=>{g.lineWidth=wd;g.beginPath();for(let i=0;i<=40;i++){const t=i/40,x=WX(t),r=rz(x);g.lineTo(PX(x),PY(WF(t)+o/r))}g.stroke()});
 lin(0,86,'rgba(176,40,28,.20)',20);lin(0,46,'rgba(170,28,22,.32)',10);lin(0,24,'rgba(140,14,14,.45)',4);
 for(let i=0;i<7;i++){const t=[.14,.27,.33,.52,.61,.80,.90][i]+.03*hh(i,31),x=PX(WX(t)),y0=PY(WF(t)),L=40+hh(i,32)*hh(i,32)*300,q=3+hh(i,33)*9;g.beginPath();g.moveTo(x-q,y0);for(let k=0;k<=10;k++)g.lineTo(x-q*(1-k/16)+sin(k*.8+i)*(2+k*.8),y0+L*k/10);g.ellipse(x+sin(8+i)*10,y0+L,q*.62,q*.8,0,PI,0,true);for(let k=10;k>=0;k--)g.lineTo(x+q*(1-k/16)+sin(k*.8+i)*(2+k*.8),y0+L*k/10);g.fillStyle=`rgba(${104+hh(i,34)*24|0},12,12,.80)`;g.fill()}
 for(let i=0;i<70;i++){const t=hh(i,41),x=PX(WX(t))+(hh(i,42)-.5)*190,y=PY(WF(t))+(hh(i,43)-.42)*220;g.fillStyle=`rgba(116,16,14,${.35+hh(i,44)*.4})`;g.beginPath();g.ellipse(x,y,1.4+hh(i,45)*4.2,1.2+hh(i,46)*3,hh(i,47)*3,0,7);g.fill()}
 // Zwei flachere Kratzer daneben, schon verkrustet
 for(const[o,a,e]of[[-.021,.10,.84],[.023,.20,.96]]){for(const[wd,col,bl]of[[34,'rgba(170,40,30,.24)',9],[9,'rgba(112,14,12,.92)',.8],[4.5,'rgba(56,6,8,.95)',.4]])weich(g,bl,col,()=>{g.lineWidth=wd;g.setLineDash(bl<1?[90,5,46,3,130,8]:[]);g.beginPath();for(let i=0;i<=30;i++){const t=mi(a,e,i/30),x=WX(t),r=rz(x);g.lineTo(PX(x),PY(WF(t)+o/r+.012*sin(i*1.7)))}g.stroke()});for(let i=0;i<14;i++){const t=mi(a,e,hh(i,51+o*99)),x=WX(t),r=rz(x);g.fillStyle='rgba(66,8,8,.85)';g.beginPath();g.ellipse(PX(x),PY(WF(t)+o/r),4+hh(i,52)*7,2.4+hh(i,53)*3,-.2,0,7);g.fill()}}
 // Härchen
 for(let i=0;i<2600;i++){const x=hh(i,61)*w,f=(hh(i,62)*2-1)*2.4,y=PY(f),t=clamp((x/w*(X1-X0)+X0+.064)/.12,0,1),nah=abs(f-WF(t))*.045;if(nah<.007)continue;const l=9+hh(i,63)*20,a=.35+(hh(i,64)-.5)*.9;g.strokeStyle=`rgba(${70+hh(i,65)*50|0},${48+hh(i,66)*30|0},34,${.20+hh(i,67)*.26})`;g.lineWidth=.8+hh(i,68)*.7;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.6,y+a*l*.3,x+l,y+a*l*.8);g.stroke()}
 const t=new T.CanvasTexture(c),u=new T.CanvasTexture(B);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return[t,u]}
// Arm als dichtes Netz, oben an der Wunde am dichtesten. offen(t): 1 klaffend … 0 geschlossen
function armNetz(){const U=300,K=132,P=[],uv=[],D=[],I=[],xs=[];for(let i=0;i<=U;i++){const u=i/U;xs.push(u<.2?mi(X0,-.075,u/.2):u<.86?mi(-.075,.068,(u-.2)/.66):mi(.068,X1,(u-.86)/.14))}
 const fs=[];for(let k=0;k<=K;k++){const v=k/K*2-1;fs.push(PI*(.34*v+.66*v*v*v))}
 for(const x of xs)for(const f of fs){const t=(x-WX(0))/(WX(1)-WX(0)),tc=clamp(t,0,1),e=.01,r=rz(x),m=(WF(tc+e)-WF(tc-e))*r/((WX(1)-WX(0))*2*e),dq=(f-WF(tc))*r,d=dq/sqrt(1+m*m),ü=t<0?-t*.12:t>1?(t-1)*.12:0;P.push(...auf(x,f));uv.push((x-X0)/(X1-X0),1-(f/PI*.5+.5));D.push(tc,Math.hypot(d,ü)*(d<0?-1:1),x,f)}
 for(let i=0;i<U;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k,b=a+1,c=a+K+1,d=c+1;I.push(a,b,d,a,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(P.length).fill(1),3));g.setIndex(I);g.computeVertexNormals();const nah=[];for(let i=0;i<D.length/4;i++)if(abs(D[i*4+1])<.026&&cos(D[i*4+3])>.2)nah.push(i);return{g,D,nah}}
function forme(o){const{g,D,nah}=W.arm,p=g.attributes.position,c=g.attributes.color;for(const i of nah){const t=D[i*4],d=D[i*4+1],x=D[i*4+2],f=D[i*4+3],a=abs(d),e=sin(PI*clamp(t,.0,1)),of=o(t),w=.0052*Math.pow(max(0,e),.65)*of+.00055*st(0,.12,e),in_=1-clamp(a/max(1e-5,w),0,1),tief=-(.0120*of+.0010)*Math.pow(in_,.45)*st(0,.2,e),lippe=(.0017*of+.0007)*exp(-(((a-w-.0012)/.0026)**2))*st(0,.15,e);p.setXYZ(i,...auf(x,f,tief+lippe));
  if(a<w){const k=st(0,.30,in_),n=.8+.4*hh(i,3);c.setXYZ(i,mi(.50,.055,k)*n,mi(.07,.003,k)*n,mi(.07,.004,k)*n)}else{const k=exp(-((a-w)/.0024));c.setXYZ(i,1+.16*k,1-.44*k,1-.42*k)}}
 p.needsUpdate=c.needsUpdate=true;g.computeVertexNormals()}
const metall=(c='#c9ced0',r=.22)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:.78,envMapIntensity:2.4,emissive:'#31383b',emissiveIntensity:.20}),fadenM=new T.MeshStandardMaterial({color:'#16245c',roughness:.35,emissive:'#0c1436',emissiveIntensity:.6});
const rohr=(P,r,n=40,s=6)=>new T.TubeGeometry(new T.CatmullRomCurve3(P.map(q=>q.isVector3?q:V(...q))),n,r,s,false);
// Werkzeuge: Spitze im Ursprung, Griff entlang +y
function nadelhalter(){const G=new T.Group(),m=metall(),gold=metall('#b8923e',.28),a=(g,q=m)=>{const o=new T.Mesh(g,q);o.castShadow=true;G.add(o)};for(const s of[-1,1]){const g=new T.BoxGeometry(.0030,.021,.0046,1,6,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.0105,k=mi(.42,1,st(0,.018,y));p.setXYZ(i,p.getX(i)*k+s*.0016*k,y,p.getZ(i)*k)}g.computeVertexNormals();a(g);
  a(rohr([[s*.0022,.027,0],[-s*.0040,.060,.0004*s],[-s*.0060,.105,.0004*s],[-s*.0072,.158,0],[-s*.0086,.167,0],[-s*.0112,.1722,0]],.0021,30,8));a(new T.TorusGeometry(.0112,.0021,10,30).scale(1,1.22,1).translate(-s*.0195,.1805,0),gold);a(rohr([[-s*.0068,.152,0],[-s*.0020,.1535,0],[s*.0012,.1525,0]],.0014,10,6))}
 a(new T.CylinderGeometry(.0052,.0052,.0058,20).rotateX(PI/2).translate(0,.0255,0));a(new T.CylinderGeometry(.0024,.0024,.0068,14).rotateX(PI/2).translate(0,.0255,0),metall('#8f9698',.3));return G}
function pinzette(){const G=new T.Group(),m=metall('#bcc3c6',.26);for(const s of[-1,1]){const P=[];for(let i=0;i<=16;i++){const y=i/16*.150;P.push([y,s*(.0006+.0072*sin(PI*Math.pow(y/.150,.72))),mi(.0011,.0047,st(0,.05,y))])}const g=gitter(16,8,(u,v)=>{const[y,x,w]=P[Math.round(u*16)],a=v*2*PI;return[x+cos(a)*.0009,y,sin(a)*w]});const o=new T.Mesh(g,m);o.material.side=T.DoubleSide;o.castShadow=true;G.add(o);for(let i=0;i<7;i++){const y=.074+i*.0042;const q=new T.Mesh(new T.BoxGeometry(.0005,.0012,.0074),metall('#7f878a',.4));q.position.set(s*(.0006+.0072*sin(PI*Math.pow(y/.150,.72))+.0010),y,0);G.add(q)}}const e=new T.Mesh(new T.BoxGeometry(.0036,.010,.0092),m);e.position.y=.149;G.add(e);return G}
// Einzelne Hand mit Ärmel, gesteuert über Griffpunkt und Werkzeugachse
// Abdecktuch: Gewebe, Webstreifen, frisches und angetrocknetes Blut
const tuchBild=()=>{const c=document.createElement('canvas');c.width=2048;c.height=1452;const g=c.getContext('2d'),X=x=>(x+.62)/1.24*2048,Z=z=>(z+.46)/.88*1452;g.fillStyle='#2f6d69';g.fillRect(0,0,2048,1452);for(let i=0;i<260;i++){const x=hh(i,1)*2048,y=hh(i,2)*1452,r=40+hh(i,3)*170,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,hh(i,4)>.5?'rgba(20,52,50,.16)':'rgba(92,150,142,.10)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
 const fleck=(x,z,R,n,col,s)=>weich(g,n,col,()=>{g.beginPath();for(let i=0;i<=70;i++){const a=i/70*2*PI,r=R*(1+.22*sin(a*2+s)+.13*sin(a*5+s*3)+.07*sin(a*11+s*7)+.05*sin(a*23+s));g.lineTo(X(x)+cos(a)*r*1.25,Z(z)+sin(a)*r)}g.closePath();g.fill()});
 for(const[x,z,R,s]of[[-.012,.080,46,1],[.028,.074,24,4],[-.060,.088,30,7],[.012,.108,11,2]]){fleck(x,z,R*1.16,7,'rgba(58,18,16,.75)',s);fleck(x,z,R,1.6,'rgba(84,12,11,.92)',s);fleck(x,z,R*.62,9,'rgba(38,5,6,.75)',s+1)}for(let i=0;i<46;i++)fleck(-.05+(hh(i,5)-.5)*.26,.095+(hh(i,6)-.3)*.13,1.5+hh(i,7)*5,.8,'rgba(84,12,11,.85)',i);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const webe=()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#777';g.fillRect(0,0,64,64);for(let i=0;i<64;i+=4)for(let j=0;j<64;j+=4){g.fillStyle=(i+j)/4&1?'#999':'#555';g.fillRect(i,j,3,3)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(60,44);return t};
class Hand{constructor(e,o,griff,u,c,ärmel){const r=this.r=new Rig(),s=e=='L'?-1:1;this.e=e;r.kn('ell'+e,null,0,1.135,-.004).kn('hand'+e,'ell'+e,0,.885,.008);const g=o.frau?.9:1;this.g_=g;handKnochen(r,e,s,0,g);baueHand(r,stoffM,o,e,s,0,g);
  // Unterarm ohne Lücke: Stulpe des Handschuhs mit Rollrand, Haut, hochgeschobener Ärmel. q: Radius nach Höhe, dazu Falten
  if(ärmel)for(const{c:c1,t,y0,y1,R,f,n=22,e:fl=()=>.86}of ärmel)r.zu(stoffM,zeug(gitter(56,n,(a,b)=>{const w=-a*2*PI,y=mi(y0,y1,b),q=(R(b)+(f?f(w,b):0))*g;return[cos(w)*q*fl(b),y,.010-.004*st(.93,1.05,y)+sin(w)*q]},1),c1,{t,k:.35}),'ell'+e);
  this.o=r.fertig();this.o.traverse(m=>{m.castShadow=m.receiveShadow=true;m.frustumCulled=false});this.u={hg:g};bewegeHand(r,this.u,e,griff,1,1);this.c=handOrt(c,g,e);const a=handAchse(u,e),b=handAchse([0,0,1],e);b.addScaledVector(a,-b.dot(a)).normalize();this.M=new T.Matrix4().makeBasis(a,b,V().crossVectors(a,b)).invert();this.q=new T.Quaternion();this.m=new T.Matrix4()}
 // P Griffpunkt, A Werkzeugachse (vom Griff zur Spitze), I wohin die Handfläche zeigen soll
 setz(P,A,I){const a=A.clone().normalize(),b=I.clone().addScaledVector(a,-I.dot(a)).normalize();this.m.makeBasis(a,b,V().crossVectors(a,b)).multiply(this.M);this.q.setFromRotationMatrix(this.m);this.o.quaternion.copy(this.q);this.o.position.copy(P).sub(this.c.clone().applyQuaternion(this.q)).sub(V(0,.885,.008).applyQuaternion(this.q))}}
// Jens’ Armbanduhr: verkratzter Stahl, schwarzes Zifferblatt mit Leuchtzahlen, gewölbtes Glas, genähtes Lederband mit Schlaufe
function armbanduhr(zeit){const G=new T.Group(),X=.1365,stahl=new T.MeshStandardMaterial({color:'#b9bfc1',roughness:.24,metalness:1}),matt=new T.MeshStandardMaterial({color:'#9aa1a4',roughness:.46,metalness:1}),add=(p,g,m)=>{const q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=true;p.add(q);return q};
 // Band: folgt dem Handgelenk, am Gehäuse dick und breit, unten schmaler
 const f0=-.10,by=a=>{const d=abs(Math.atan2(sin(a-f0),cos(a-f0)));return{b:mi(.0100,.0082,st(.4,2.6,d)),h:mi(.0021,.0012,st(.35,1.5,d)),d}},band=gitter(150,20,(u,v)=>{const a=f0+.36+u*(2*PI-.72),{b,h}=by(a),k=v*2*PI,c=cos(k),s=sin(k),q=X+Math.sign(c)*Math.pow(abs(c),.42)*b,w=1-.35*Math.pow(abs(c),6);return auf(q,a,.0016+h*(.5+.5*Math.sign(s)*Math.pow(abs(s),.6))*w+.0004*sin(a*9))});
 const lc=document.createElement('canvas');lc.width=1024;lc.height=256;{const g=lc.getContext('2d');g.fillStyle='#4a2d1b';g.fillRect(0,0,1024,256);for(let i=0;i<2600;i++){const x=hh(i,1)*1024,y=hh(i,2)*256,k=hh(i,3);g.fillStyle=k<.5?'rgba(24,12,6,.22)':'rgba(140,92,56,.14)';g.beginPath();g.ellipse(x,y,1+k*7,1+k*2,hh(i,4)*3,0,7);g.fill()}for(let i=0;i<60;i++){g.strokeStyle='rgba(20,10,5,.35)';g.lineWidth=.8+hh(i,5);const x=hh(i,6)*1024;g.beginPath();g.moveTo(x,hh(i,7)*256);g.lineTo(x+(hh(i,8)-.5)*14,hh(i,9)*256);g.stroke()}}
 const lt=new T.CanvasTexture(lc);lt.colorSpace=T.SRGBColorSpace;const uv=new Float32Array(band.attributes.position.count*2);{const n=band.attributes.position.count/21;for(let i=0;i<n;i++)for(let k=0;k<=20;k++)uv.set([i/(n-1)*2,k/20*2],(i*21+k)*2)}band.setAttribute('uv',new T.BufferAttribute(uv,2));lt.wrapS=lt.wrapT=T.RepeatWrapping;add(G,band,new T.MeshStandardMaterial({map:lt,roughness:.62,side:T.DoubleSide,bumpMap:lt,bumpScale:.5}));
 // Naht beidseits und Schlaufe
 const garn=new T.MeshStandardMaterial({color:'#c9b48a',roughness:.8});for(const s of[-1,1])for(let i=0;i<26;i++){const a=f0+s*(.44+i*.062),{b,h}=by(a);for(const e of[-1,1]){const p=auf(X+e*b*.78,a,.0018+h),q=auf(X+e*b*.78,a+s*.036,.0018+h);add(G,rohr([p,[(p[0]+q[0])/2,(p[1]+q[1])/2+.0002,(p[2]+q[2])/2],q],.00026,5,5),garn)}}
 {const a=f0+.86,g=gitter(14,20,(u,v)=>{const k=v*2*PI,c=cos(k),s=sin(k),{b,h}=by(a);return auf(X+Math.sign(c)*Math.pow(abs(c),.4)*(b+.0009),a+(u-.5)*.13,.0010+(h+.0018)*(.5+.5*Math.sign(s)*Math.pow(abs(s),.5))+.0004*sin(u*PI))});g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2).fill(.3),2));add(G,g,new T.MeshStandardMaterial({map:lt,roughness:.5,side:T.DoubleSide}))}
 // Gehäuse sitzt auf dem Handrücken, leicht zum Betrachter geneigt
 const U=new T.Group(),p=auf(X,f0,.0030);U.position.set(...p);U.rotation.set(-f0*-1.0+.06,0,0);G.add(U);const R=.0188,lat=P=>new T.LatheGeometry(P.map(q=>new T.Vector2(...q)),72);
 add(U,lat([[.0001,-.0008],[R*.90,-.0008],[R*.985,.0004],[R,.0016],[R,.0050],[R*.985,.0058]]),matt);add(U,lat([[R*.985,.0056],[R*.975,.0068],[R*.90,.0078],[R*.845,.0079],[R*.825,.0072],[R*.82,.0058]]),stahl);
 // Drehbare Lünette mit Kerben
 for(let i=0;i<60;i++){const a=i/60*2*PI,q=add(U,new T.CylinderGeometry(.00052,.00052,.0016,6),matt);q.position.set(cos(a)*R*.985,.0060,sin(a)*R*.985)}
 for(const s of[-1,1])for(const e of[-1,1]){const q=add(U,new T.CapsuleGeometry(.0016,.0052,4,10).rotateX(PI/2),stahl);q.position.set(e*.0110,-.0002,s*(R+.0006));q.rotation.x=s*.80;const st_=add(U,new T.CylinderGeometry(.0007,.0007,.0208,8).rotateZ(PI/2),stahl);st_.position.set(0,-.0050,s*(R+.0030))}
 // Krone mit Riffelung und Schutz
 {const k=add(U,new T.CylinderGeometry(.0026,.0026,.0030,24).rotateZ(PI/2),stahl);k.position.set(R+.0022,.0030,0);for(let i=0;i<20;i++){const a=i/20*2*PI,q=add(U,new T.BoxGeometry(.0026,.0004,.0004),matt);q.position.set(R+.0022,.0030+cos(a)*.0026,sin(a)*.0026);q.rotation.x=a}for(const s of[-1,1]){const q=add(U,new T.SphereGeometry(.0024,12,8).scale(1,.8,1),matt);q.position.set(R+.0004,.0028,s*.0040)}}
 // Zifferblatt
 const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d'),M=512;{const v=g.createRadialGradient(M,M,80,M,M,512);v.addColorStop(0,'#1d2326');v.addColorStop(1,'#0b0e10');g.fillStyle=v;g.fillRect(0,0,1024,1024);g.save();g.translate(M,M);for(let i=0;i<720;i++){g.rotate(PI/360);g.fillStyle=`rgba(255,255,255,${.012+.012*hh(i,3)})`;g.fillRect(0,-.6,500,1.2)}g.restore();
  for(let i=0;i<60;i++){const a=i/60*2*PI;g.save();g.translate(M,M);g.rotate(a);g.fillStyle=i%5?'#aab0ae':'#e9e4cc';g.fillRect(i%5?-2:-5,-486,i%5?4:10,i%5?24:40);g.restore()}
  g.textAlign='center';g.textBaseline='middle';for(let h=1;h<=12;h++){if(h==3)continue;const a=h/12*2*PI,x=M+sin(a)*352,y=M-cos(a)*352;g.font=`600 ${h%3?92:118}px "Barlow Condensed",sans-serif`;g.fillStyle='#dfe3c2';g.fillText(h,x,y+4)}
  g.fillStyle='#e7e3d4';g.fillRect(M+286,M-46,112,92);g.strokeStyle='#6a7072';g.lineWidth=5;g.strokeRect(M+286,M-46,112,92);g.fillStyle='#17191a';g.font='600 78px "Barlow Condensed",sans-serif';g.fillText('5',M+342,M+5);
  g.fillStyle='#cfd3cc';g.font='600 44px "Barlow Condensed",sans-serif';g.fillText('NEISSE',M,M-168);g.font='500 27px "Barlow Condensed",sans-serif';g.fillStyle='#9ba19e';g.fillText('Automatik',M,M-130);g.fillText('wasserdicht',M,M+206);g.fillStyle='#b5442e';g.fillText('100 m',M,M+238)}
 const ct=new T.CanvasTexture(c);ct.colorSpace=T.SRGBColorSpace;ct.anisotropy=8;const zb=add(U,new T.CircleGeometry(R*.83,60).rotateX(-PI/2),new T.MeshStandardMaterial({map:ct,roughness:.6,emissive:'#fff',emissiveMap:ct,emissiveIntensity:.16}));zb.position.y=.0056;
 // Zeiger, 12 Uhr zeigt vom Betrachter weg
 const leucht=new T.MeshStandardMaterial({color:'#e6e9c6',roughness:.5,emissive:'#5a6040',emissiveIntensity:.5}),zeiger=(l,b,w,y,m,sch=.0024)=>{const q=new T.Group(),sh=new T.Shape();sh.moveTo(-b*.55,-sch);sh.lineTo(-b,l*.55);sh.lineTo(0,l);sh.lineTo(b,l*.55);sh.lineTo(b*.55,-sch);sh.closePath();const e=add(q,new T.ExtrudeGeometry(sh,{depth:.00022,bevelEnabled:false}).rotateX(-PI/2),m);if(m===stahl){const i=new T.Shape();i.moveTo(-b*.36,l*.18);i.lineTo(-b*.62,l*.56);i.lineTo(0,l*.86);i.lineTo(b*.62,l*.56);i.lineTo(b*.36,l*.18);i.closePath();add(q,new T.ShapeGeometry(i).rotateX(-PI/2).translate(0,.00026,0),leucht)}q.position.y=y;q.rotation.y=-w;U.add(q);return q};
 const h=zeit%12,mn=zeit%1;zeiger(R*.46,.00125,h/12*2*PI,.00585,stahl);zeiger(R*.70,.00100,mn*2*PI,.00615,stahl);const sek=zeiger(R*.76,.00028,0,.00645,new T.MeshStandardMaterial({color:'#c8482c',roughness:.4}),.0052);add(U,new T.CylinderGeometry(.0009,.0009,.0011,16),stahl).position.y=.0063;
 // Gewölbtes Glas mit feinen Kratzern
 const gl=new T.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.10,roughness:.03,metalness:0,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:2.6,depthWrite:false}),gq=new T.Mesh(new T.SphereGeometry(R*2.3,48,12,0,2*PI,0,Math.asin(.835/2.3)),gl);gq.position.y=.0079-R*2.3*Math.cos(Math.asin(.835/2.3));gq.renderOrder=3;U.add(gq);
 return{o:G,sek}}
// Weiche Lichtflächen, die sich in Stahl, Glas und Handschuhen spiegeln
function spiegelung(R){try{const e=new T.Scene();e.background=new T.Color('#1b2022');const p=(w,h,x,y,z,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};p(3.2,1.4,-.5,4,1.4,'#fff2dd',7);p(1.2,3,-4,2,-1.5,'#a9c6d8',2.4);p(1,2.4,4,1.6,-2,'#c3d2d8',1.5);p(9,2,0,-.6,-5,'#2f4a3a',.8);p(12,12,0,-4,0,'#2a2418',.5);const g=new T.PMREMGenerator(R),t=g.fromScene(e,.03);g.dispose();return t}catch{return null}}
function baue(o){const S=new T.Scene();S.background=new T.Color('#060807');const K=new T.PerspectiveCamera(17.5,2,.05,8);
 S.add(new T.HemisphereLight('#a9b7bd','#4a3a2a',1.15));const l=new T.SpotLight('#fff1dc',3.0,2.4,.36,.85,1.1);l.position.set(-.04,.95,.16);l.target.position.set(0,.03,0);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.camera.near=.25;l.shadow.camera.far=1.5;l.shadow.bias=-.0004;l.shadow.normalBias=.0012;l.shadow.radius=4;S.add(l,l.target);const l2=new T.PointLight('#9fc0d6',.10,2,1.6);l2.position.set(.5,.35,-.45);S.add(l2);
 const add=(g,m,x={})=>{const q=new T.Mesh(g,m);q.castShadow=x.s!==0;q.receiveShadow=true;S.add(q);return q};
 W={S,K,l};const[map,bump]=malHaut();W.arm=armNetz();add(W.arm.g,new T.MeshPhysicalMaterial({map,bumpMap:bump,bumpScale:.9,vertexColors:true,roughness:.52,clearcoat:.16,clearcoatRoughness:.45,sheen:.25,sheenColor:new T.Color('#ffb59a'),sheenRoughness:.6}));
 // Jens’ Hand liegt entspannt
 {const J=new Hand('L',{haut:'#c4917a',haar:'#5a4636',w:1.08},GRIFF.stütz(),[1,0,0],[0,0,0]);J.o.quaternion.copy(new T.Quaternion());J.setz(V(.146,cy(.15)+.0005,0),V(1,-.10,.04),V(0,-1,.05));S.add(J.o)}
 {const U=armbanduhr(o.zeit??12.33);W.uhr=U;S.add(U.o)}
 // Zerrissener, hochgeschobener Ärmel: außen nass vom Blut, innen Futter
 const rand=a=>-.098+.016*sin(a*2+.6)+.010*sin(a*5+1)+.007*sin(a*9)+(hh(Math.round(a*14),9)-.5)*.012,ärm=(R,c,t,i)=>add(zeug(gitter(110,40,(u,v)=>{const a=u*2*PI,e=rand(a),x=mi(-.36,e,Math.pow(v,.8)),f=.0042*sin(x*120+sin(a*2)*2.2)*(1-st(-.12,-.10,x)*.5)+.0030*sin(x*61+a*3)+.0018*sin(a*7+x*90),q=1.10+.10*st(-.12,-.32,x);return[x,cy(max(x,X0))+cos(a)*(ry(max(x,X0))*q+R+f),sin(a)*(rz(max(x,X0))*q+R+f)]},1),c,{t,k:.35,f:i?null:(x,y,z)=>{const n=st(-.215,-.115,x+.022*sin(z*70)+.014*sin(z*190+y*60)),m=C(c).lerp(C('#4a0b08'),n*.93);return m}}),stoffM);ärm(.0055,'#a85f22','nylon');ärm(.0030,'#3a2a20','tuch',1);
 for(let i=0;i<34;i++){const a=hh(i,71)*2*PI,e=rand(a),x=e+.001,p=auf(x,a,.009),L=.006+hh(i,72)*.013;add(rohr([p,[p[0]+L*.5,p[1]+.001,p[2]+(hh(i,73)-.5)*.006],[p[0]+L,p[1]-.003*hh(i,74),p[2]+(hh(i,75)-.5)*.012]],.00028,8,4),new T.MeshStandardMaterial({color:hh(i,76)>.5?'#6a2412':'#8a4a22',roughness:.9}),{s:0})}
 // Abdecktuch auf einem Baumstamm, darunter Waldboden
 {const g=gitter(150,100,(u,v)=>{const x=mi(-.62,.62,u),z=mi(-.46,.42,v),r=Math.hypot(x*.55,z),n=.0105*sin(x*17+z*9)*st(.05,.2,abs(z))+.006*sin(x*31-z*22+1)*st(.05,.16,abs(z))+.0035*sin(z*55+x*13)*st(.06,.2,abs(z));let y=-.004+n-.16*Math.pow(max(0,r-.30),1.5)*4;y+=.010*exp(-(((abs(z)-.062)/.022)**2))*(1+.4*sin(x*23));return[x,y,z]}),p=g.attributes.position,uv=new Float32Array(p.count*2);for(let k=0;k<p.count;k++)uv.set([(p.getX(k)+.62)/1.24,1-(p.getZ(k)+.46)/.88],k*2);g.setAttribute('uv',new T.BufferAttribute(uv,2));add(g,new T.MeshStandardMaterial({map:tuchBild(),roughness:.95,bumpMap:webe(),bumpScale:.6,side:T.DoubleSide}),{s:0})}
 {const g=new T.PlaneGeometry(3,2.4,60,48).rotateX(-PI/2),p=g.attributes.position,c=new Float32Array(p.count*3),F=['#2e2a1c','#3c3520','#25301c','#4a3a1e'].map(C);for(let i=0;i<p.count;i++){p.setY(i,-.42+hh(i,81)*.05);const q=F[hh(i,82)*4|0];c.set([q.r*.7,q.g*.7,q.b*.7],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();add(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true}),{s:0})}
 // Tupfer, blutig, und Fadenpackung auf dem Tuch
 for(const[x,z,r,b]of[[.215,-.085,.4,1],[.250,-.055,1.1,0]]){const g=gitter(14,14,(u,v)=>[(u-.5)*.052,.004+.0022*sin(u*9+b)*cos(v*7)+.0014*sin(v*17),(v-.5)*.050]);const q=add(zeug(g,'#e4dfd2',{t:'tuch',f:b?(x,y,z)=>{const n=st(.020,.004,Math.hypot(x+.003,z-.002)+.003*sin(x*400));return n>0?C('#e4dfd2').lerp(C('#7c1010'),n):null}:null}),stoffM);q.material=stoffM;q.position.set(x,.002,z);q.rotation.y=r}
 const hs={handschuh:'#4a86b4',haut:'#c39a80',haar:'#222',frau:o.frau,hsart:'gummi'},arm=[
  // Die Stulpe wächst aus dem Handgelenk heraus: unten steckt ihr Rand in der Hand, oben rollt sie sich um
  {c:'#4a86b4',t:'gummi',y0:.893,y1:.990,n:44,e:b=>mi(.705,.86,st(0,.9,b)),R:b=>mi(.0236,.0277,st(0,.055,b))+.0085*st(.05,1,b),f:(w,b)=>(.0010*sin(b*29+sin(w*2)*1.6)+.0006*sin(b*63+w*3))*st(.10,.40,b)*(1-st(.86,.95,b))+.0019*exp(-(((b-.962)/.020)**2))},
  {c:'#3f789f',t:'gummi',y0:.990,y1:.966,n:6,R:b=>.0366-.0032*b},
  {c:'#c39a80',t:'haut',y0:.958,y1:1.22,n:20,R:b=>mi(.0325,.0455,st(0,.8,b)),f:(w,b)=>.0009*sin(w*2+1)},
  {c:o.mantel,t:'wolle',y0:1.062,y1:1.46,n:44,R:b=>.0570+.004*b,f:(w,b)=>(.0040*sin(b*44+sin(w*2+1)*1.9)+.0024*sin(b*83-w*3+2))*(1-.6*st(.3,1,b))-.0050*(1-st(0,.05,b))},
  {c:o.mantel,t:'wolle',y0:1.064,y1:1.11,n:5,R:b=>.0520-.0010*b}];
 // Nadelhalter liegt schräg in der Handfläche, die hinteren drei Finger halten ihn, der Zeigefinger führt ihn auf dem Schaft, der Daumen drückt von der Seite
 const uR=[.822,.561,-.10],cR=[.072,-.003,.0225],hR=[-.306,.153,.14,.395,1.77,.225,1.37,1.245,-.135,1.37,.84,-.135,.21,.509,.284,-.239,.120,0];/* die Knochen heißen nach der Bildseite: L ist die rechte Hand */W.R=new Hand('L',hs,hR,uR,cR,arm);
 // Pinzette wie ein Stift: Daumen und Zeigefinger liegen sich an den Flanken gegenüber, der Mittelfinger stützt, das Ende ruht auf der Schwimmhaut
 const uL=[.617,-.173,.768],cL=[.1057,.0188,.0705],hL=[.298,.865,.595,.385,.916,.493,.60,.98,.46,.72,1.08,.48,.096,.411,.308,.482,0,0];W.L=new Hand('R',hs,hL,uL,cL,arm);S.add(W.R.o,W.L.o);
 W.nh=nadelhalter();W.pz=pinzette();S.add(W.nh,W.pz);
 // Nadel: Bogen von 137°, Spitze läuft spitz zu
 {const R=.0092,n=30,P=[],I=[];for(let i=0;i<=n;i++){const a=-2.4*i/n,d=.00062*st(0,.28,i/n)+.00006;for(let j=0;j<7;j++){const b=j/7*2*PI;P.push(cos(a)*(R+cos(b)*d),sin(a)*(R+cos(b)*d),sin(b)*d)}}for(let i=0;i<n;i++)for(let j=0;j<7;j++){const a=i*7+j,b=i*7+(j+1)%7;I.push(a,b,b+7,a,b+7,a+7)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();W.nadel=add(g,metall('#e2e6e8',.16));W.nadel.material.side=T.DoubleSide;W.nR=R}
 W.faden=add(new T.BufferGeometry(),fadenM);W.faden2=add(new T.BufferGeometry(),fadenM);W.st=[];W.schritt=-1;
 // Rahmen je Stich: quer n (zum Betrachter hin positiv), hoch y, längs a
 W.F=TS.map(t=>{const m=wP(t,0,0),u=wP(t,-.006,0),d=wP(t,.006,0),n=d.clone().sub(u).normalize(),a=wP(min(1,t+.02)).sub(wP(max(0,t-.02))).normalize(),h=V().crossVectors(a,n).normalize();if(h.y<0)h.negate();a.crossVectors(n,h).normalize();return{t,m,u,d,n,h,a}});return W}
function fertigStich(i){const F=W.F[i],G=new T.Group(),a=(g)=>{const q=new T.Mesh(g,fadenM);q.castShadow=true;G.add(q)},p=(n,h,l=0)=>F.m.clone().addScaledVector(F.n,n).addScaledVector(F.h,h).addScaledVector(F.a,l),k=.0040;a(rohr([p(-.0058,-.0014),p(-.0050,.0004),p(-.0018,.0017),p(.0018,.0017),p(.0050,.0004),p(.0058,-.0014)],.00050,18,7));
 a(rohr([p(k-.0012,.0016,-.0012),p(k-.0002,.0029,-.0002),p(k+.0012,.0021,.0010),p(k+.0002,.0011,.0012),p(k-.0010,.0021,.0002),p(k+.0004,.0031,-.0010),p(k+.0012,.0017,-.0012)],.00052,26,7));for(const s of[-1,1]){const w=hh(i,90+s);a(rohr([p(k,.0022),p(k+.0024,.0040,s*.0026),p(k+.0052+w*.0014,.0046+w*.001,s*(.0050+w*.0016))],.00046,10,6))}W.S.add(G);return G}
const kurve=(m,P,r=.00046)=>{const g=rohr(P,r,46,6);m.geometry.dispose();m.geometry=g;m.visible=true};
const _q=new T.Quaternion(),_m=new T.Matrix4();
function werkzeug(o,P,A,seite){const y=A.clone().negate().normalize(),x=seite.clone().addScaledVector(y,-seite.dot(y)).normalize();_m.makeBasis(x,y,V().crossVectors(x,y));o.quaternion.setFromRotationMatrix(_m);o.position.copy(P)}
export const NAHT={an:0,
 start(o={}){try{if(!W)baue(o)}catch(e){console.error(e);return false}for(const q of W.st)W.S.remove(q);W.st=[];W.i=0;W.f=0;W.z=0;W.weg=0;this.an=1;this.nr=(this.nr||0)+1;W.letzt=-1;this.stell(0);return true},
 weg(){this.an=0},
 frei(){if(!W)return;W.env?.dispose?.();W.S.traverse(q=>{q.geometry?.dispose?.()});W=null},
 // Dauer je Stich: die ersten zwei in Ruhe, danach zügig
 tick(dt,fx){if(!this.an||!W)return;W.z+=dt;if(W.i<N){W.f+=dt/(W.i==0?3.3:W.i==1?2.5:1.45);if(W.f>=1){W.f=0;W.i++;if(W.st.length<W.i)W.st.push(fertigStich(W.i-1));fx?.()}}else W.weg=min(1,W.weg+dt/1.3);this.stell(W.f)},
 stell(f){if(W.uhr)W.uhr.sek.rotation.y=-Math.floor((W.z+17)*4)/4/60*2*PI;const i=min(W.i,N-1),F=W.F[i],alle=W.i>=N,p=(n,h,l=0)=>F.m.clone().addScaledVector(F.n,n).addScaledVector(F.h,h).addScaledVector(F.a,l),z=W.z;
  // Öffnung: Genähte Stellen sind zu, dazwischen klafft sie noch leicht
  const zu=alle?1:st(.66,.86,f),of=t=>{let o=1;for(let k=0;k<N;k++){const w=k<W.i?1:k==i&&!alle?zu:0;if(w)o=min(o,1-w*st(.115,.030,abs(t-TS[k])))}if(W.i>0&&t<TS[W.i-1])o=0;if(alle&&t>.88)o*=.0;return o};const S=W.i*9+Math.round(zu*24);if(S!==W.letzt){W.letzt=S;forme(of)}
  const heb=.0012*sin(z*2.1),R=W.nR,b=st(0,1,W.weg);
  // Nadelbogen: von der abgewandten Seite durch beide Ränder zum Betrachter
  const ce=p(0,.0036),winkel=f<.10?mi(150,196,st(0,.10,f)):f<.40?mi(196,338,st(.10,.40,f)):mi(338,400,st(.44,.56,f)),raus=st(.50,.66,f),heim=st(.90,1,f),psi=winkel/180*PI;
  const pull=V(.050,.060,.045).multiplyScalar(raus*(1-heim)),an=p(-.004,.030,.006).sub(ce).multiplyScalar(1-st(0,.10,f)),zieh=sin(PI*st(.70,.90,f)),NC=ce.clone().add(pull).add(an).add(V(.012,-.020,.018).multiplyScalar(zieh));
  _m.makeBasis(F.n.clone(),F.h.clone(),V().crossVectors(F.n,F.h));W.nadel.quaternion.setFromRotationMatrix(_m).multiply(_q.setFromAxisAngle(V(0,0,1),psi));W.nadel.position.copy(NC);const auf_=w=>V(cos(w)*R,sin(w)*R,0).applyMatrix4(_m).add(NC),schwanz=auf_(psi-2.4);
  // Der Halter fasst hinten, lässt los und greift die Spitze auf der anderen Seite
  const g0=auf_(psi-2.18),g1=auf_(psi-.42),um=st(.40,.47,f),los=sin(PI*st(.385,.485,f)),Gp=g0.lerp(g1,um).addScaledVector(F.h,.012*los).add(V(.006,.004,.008).multiplyScalar(los));
  // Knoten: Der Halter zieht nach vorn rechts, die Pinzette nach hinten
  const kn=st(.66,.76,f)*(1-heim);const RP=Gp.clone().add(V(.10,.055,.16).multiplyScalar(b)),dre=mi(-.35,.40,st(.10,.40,f))*(1-st(.42,.55,f)),RA=V(-.86,-.40+.08*dre-.05*zieh,-.20+.14*dre).normalize();
  werkzeug(W.nh,RP,RA,V(cos(dre*1.6),sin(dre*1.6),.1));W.R.setz(RP.clone().addScaledVector(RA,-.139),RA,V(-.15,-.90,-.38));
  const frei0=p(-.022,.004,-.016),lip=p(-.0072,.0042,.0025),LPz=p(-.034,.013,-.010),LP=lip.clone().lerp(LPz,st(.62,.72,f)*(1-heim)).add(V(0,heb+.001,0)).addScaledVector(F.h,.010*sin(PI*st(.60,.72,f))).add(V(-.09,.05,.15).multiplyScalar(b)),LA=V(.50,-.52,-.70).normalize();
  werkzeug(W.pz,LP,LA,V(.6,.1,.9));W.L.setz(LP.clone().addScaledVector(LA,-.088),LA,V(.45,-.78,-.20));
  // Faden: durch beide Ränder, das lose Ende bleibt hinten
  const E=p(-.0058,-.0002),Au=p(.0058,-.0002),durch=st(.30,.40,f),r=.00046;
  if(alle||heim>.55){W.faden.visible=!alle;W.faden2.visible=false;if(!alle)kurve(W.faden,[schwanz,schwanz.clone().add(V(.010,.010,.010)),schwanz.clone().add(V(.035,-.004,.022)),schwanz.clone().add(V(.060,-.030,.030))],r)}
  else if(f<.50){const L=mi(1,.55,st(.3,.5,f));kurve(W.faden,[schwanz,schwanz.clone().add(V(-.006,.008,-.004)),p(-.024,.012*L,-.018),p(-.036,.002,-.034),p(-.030,-.004,-.052)],r);W.faden2.visible=false}
  else{const G_=kn>.5?LP:frei0.clone().lerp(LP,kn*2),h=mi(.012,.0022,st(.70,.84,f)),s1=schwanz;if(f<.66){kurve(W.faden,[Au,p(.010,.004),Au.clone().lerp(s1,.5).add(V(0,.010*(1-raus),.004)),s1],r);kurve(W.faden2,[E,p(-.010,.002,-.003),p(-.016,.004,-.010),frei0],r)}else{kurve(W.faden,[Au,p(.0064,.0012),p(.002,h,.002),p(-.004,h*.9,-.002),E.clone().addScaledVector(F.h,.0014),LP],r);kurve(W.faden2,[E,p(-.0064,.0012),p(-.002,h*1.05,-.002),p(.004,h*.9,.002),Au.clone().addScaledVector(F.h,.0014),RP.clone().lerp(s1,.3)],r)}}
  W.nadel.visible=!alle;
  // Kamera: ruhig aus der Hand, folgt der Naht ein wenig und rückt am Ende heran
  const K=W.K,mx=mi(F.m.x,0,.55),n=st(0,1,b);W.kx=W.kx==null?mx:W.kx+(mx-W.kx)*.05;K.position.set(W.kx+.012+.0012*sin(z*.9),mi(.66,.58,n)+.0010*sin(z*1.3+1),mi(.40,.33,n)+.0010*sin(z*.7));K.lookAt(W.kx+.004,.052,mi(.014,.004,n))},
 zeichne(R,w,h){if(!W)return;const K=W.K;K.aspect=w/h;K.updateProjectionMatrix();if(W.env===undefined){W.env=spiegelung(R);if(W.env){W.S.environment=W.env.texture;W.S.environmentIntensity=.42}}const e=R.toneMappingExposure;R.toneMappingExposure=1.02;R.render(W.S,K);R.toneMappingExposure=e}};
