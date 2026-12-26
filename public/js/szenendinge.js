// Ausgearbeitete Dinge für die Nacht in der Praxis: Fensterbild, Jacke, Koffer, Spritzen, Lampe, Tuch
import {T,halo,C} from './kern.js';import {mensch,LEUTE} from './menschen.js';
export const st=(c,r=.8,x={})=>new T.MeshStandardMaterial({color:c,roughness:r,...x}),PI=Math.PI;
export const nimm=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(geo,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=q.receiveShadow=true;g.add(q);return q};
// Kasten mit runden Kanten
export const rund=(w,h,d,r=.01,n=3)=>{const s=new T.Shape(),a=w/2-r,b=d/2-r;s.moveTo(-a,-d/2);s.lineTo(a,-d/2);s.absarc(a,-b,r,-PI/2,0);s.lineTo(w/2,b);s.absarc(a,b,r,0,PI/2);s.lineTo(-a,d/2);s.absarc(-a,b,r,PI/2,PI);s.lineTo(-w/2,-b);s.absarc(-a,-b,r,PI,PI*1.5);const e=Math.min(r*.6,h*.3);return new T.ExtrudeGeometry(s,{depth:h-2*e,bevelEnabled:true,bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:n,curveSegments:5}).translate(0,0,e).rotateX(-PI/2)};
export const dreh=(p,n=24)=>new T.LatheGeometry(p.map(q=>new T.Vector2(q[0],q[1])),n);
export const rohr=(p,r,n=30,k=8)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q))),n,r,k);
// Stofffläche aus einer Funktion (u,v) → [x,y,z], mit Farbe je Punkt
export const flaeche=(U,V,fn,farbe)=>{const p=[],c=[],id=[],q=new T.Color();for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){p.push(...fn(i/U,j/V));q.set(farbe(i/U,j/V)).toArray(c,c.length)}for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,b=a+1,d=a+U+1,e=d+1;id.push(a,d,b,b,d,e)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(id);g.computeVertexNormals();return g};
let web=null;const gewebe=()=>{if(web)return web;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');for(let i=0;i<64;i++)for(let j=0;j<64;j++){const v=150+((i+j)%4<2?34:0)+Math.random()*50|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i,j,1,1)}web=new T.CanvasTexture(c);web.wrapS=web.wrapT=T.RepeatWrapping;return web};
export const stoffM=(r=.95)=>new T.MeshStandardMaterial({vertexColors:true,roughness:r,side:T.DoubleSide});
export const heller=(c,f)=>'#'+C(c).multiplyScalar(f).getHexString();
const knit=(x,z,s=1)=>(Math.sin(x*23+z*11+s)*Math.sin(z*17-x*7+s*2)+.6*Math.sin(x*41-z*29+s*3))*.5;
// ---------- Fensterbild: dieselbe Figur wie im Spiel, von hinten beleuchtet und durch nasses Glas gesehen ----------
export function schattenbild(R3,wer='falkP'){const m=mensch(LEUTE[wer]),S=new T.Scene(),u=m.userData;S.background=new T.Color('#fff');u.trägt=1;S.add(m);for(let i=0;i<50;i++)u.tick(i*.04,0);S.overrideMaterial=new T.MeshBasicMaterial({color:'#000',side:T.DoubleSide});
 const b=new T.Group();REQ2.bündel(b,{kurz:1});b.position.set(0,1.2,.3);b.rotation.y=.1;m.add(b);m.rotation.y=.5;m.rotation.x=.05;m.position.x=-.16;m.position.y=-.11;
 const K=new T.OrthographicCamera(-.56,.56,2.0,.88,.1,10);K.position.set(0,0,5);K.updateMatrixWorld();const rt=new T.WebGLRenderTarget(384,384,{samples:4}),alt=R3.getRenderTarget(),sa=R3.shadowMap.autoUpdate;R3.shadowMap.autoUpdate=false;const tm=R3.toneMapping;R3.toneMapping=T.NoToneMapping;R3.setRenderTarget(rt);R3.render(S,K);R3.setRenderTarget(alt);R3.toneMapping=tm;R3.shadowMap.autoUpdate=sa;
 const M=new T.ShaderMaterial({uniforms:{b:{value:rt.texture},t:{value:0},k:{value:0},e:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`precision highp float;uniform sampler2D b;uniform float t,k,e;varying vec2 v;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float mk(vec2 p){p=(p-vec2(.5,.45))/(1.+.05*k)+vec2(.5,.45)-vec2(.0,-.012*k);p.x+=.007*sin(t*.7)+.004*sin(t*1.9);p.y+=.004*sin(t*1.1);if(p.x<0.||p.x>1.||p.y>1.)return 0.;p.y=max(p.y,0.);return 1.-texture2D(b,p).r;}
void main(){vec2 u=v,q=u+.022*vec2(n(u*17.+vec2(0.,t*.05))-.5,n(u*15.+9.)-.5);float s=0.,w=0.;for(int i=0;i<44;i++){float a=float(i)*2.39996,r=sqrt(float(i)+.5)*.0118;float g=exp(-float(i)*.045);s+=mk(q+vec2(cos(a),sin(a))*r)*g;w+=g;}s/=w;
 float la=exp(-6.5*length((u-vec2(.77,.74))*vec2(1.,.85)));vec3 c=mix(vec3(.012,.022,.038),vec3(.03,.05,.078),u.y+.25*n(u*vec2(3.,2.)+t*.03));
 float st=0.;st=max(st,smoothstep(.035,.02,abs(u.x-.1-.02*n(vec2(u.y*5.,1.)))));st=max(st,smoothstep(.022,.012,abs(u.x-.93-.02*n(vec2(u.y*6.,4.)))));c*=1.-.5*st;c+=vec3(.95,.6,.28)*la*.55+vec3(.4,.3,.18)*exp(-2.6*length(u-vec2(.77,.74)))*.2;
 s*=e*(.92+.08*n(u*5.+t*.1));vec3 f=vec3(.006,.009,.013)+vec3(.012,.014,.017)*u.y;c=mix(c,f,smoothstep(.02,1.02,s)*.86);c+=vec3(.75,.5,.27)*s*(1.-s)*.05*smoothstep(.2,.9,u.x);
 float ha=exp(-70.*dot(u-vec2(.42,.7),u-vec2(.42,.7)))*(.32+.2*sin(t*1.7))*e;c=mix(c,vec3(.07,.09,.11),ha*.4);
 vec2 g=vec2(u.x*17.,u.y*7.+floor(u.x*17.)*.37+t*.02*h(vec2(floor(u.x*17.),3.)));vec2 z=fract(g)-.5;float d=h(floor(g));float tr=smoothstep(.17,.05,length(z*vec2(.55,1.3)-vec2((d-.5)*.4,0.)))*step(.62,d);c+=vec3(.3,.31,.32)*tr*(.05+la*.5)*smoothstep(-.1,.2,z.y);
 c+=(h(u*700.+t)-.5)*.006;gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`});
 const p=new T.Mesh(new T.PlaneGeometry(1.06,1.11),M);p.userData.da=M.uniforms.e;p.userData.k0=-9;p.userData.klopf=()=>p.userData.k0=performance.now()/1000;p.onBeforeRender=()=>{const t=performance.now()/1000,z=t-p.userData.k0;M.uniforms.t.value=t%600;M.uniforms.k.value=z<1?[0,.22,.42].reduce((s,a)=>s+Math.max(0,Math.sin(Math.min(1,Math.max(0,(z-a)/.2))*PI)),0):0};return p}
// ---------- Jacke, aufgeschlagen auf dem Tisch. Innen gestepptes Futter, Ärmel, Kragen, Reißverschluss ----------
const AU='#46535c',FU='#4a3a33';
const uebertisch=(x,y,z,k=.405)=>{if(z<=k)return[x,y,z];const d=z-k,r=.018;return[x,y-Math.max(0,d-r)-Math.min(d,r)*.4,k+Math.min(d,r)+.012*Math.sin(x*21)*Math.min(1,d*9)]};
function jacke(g){const M=stoffM();
 // Rumpf mit beiden Vorderteilen
 const br=v=>.5+.045*Math.sin(v*2.6)+.02*Math.sin(v*9);nimm(g,flaeche(72,44,(u,v)=>{const s=u*2-1,z=-.31+v*.84,hals=Math.max(0,1-Math.abs(s)*3.2)*.05*(1-v)**6,a=Math.abs(s),x=s*(br(v)+.02*Math.sin(v*13+s*4)),arm=Math.max(0,1-((v-.16)/.13)**2)*Math.max(0,a-.86)*.45;const st=.0055*(Math.min(1,Math.abs(Math.sin(v*PI*9))*3)-.4)*(a<.92?1.6:.2),y=.009+st+knit(x*1.1,z,1)*.006+(a>.93?.006:0);return uebertisch(x-Math.sign(s)*arm,y,z+hals)},(u,v)=>{const a=Math.abs(u*2-1);return a>.945||v>.965||v<.03?AU:Math.abs(Math.sin(v*PI*9))<.14?heller(FU,.62):heller(FU,.93+.1*knit(u*3,v*3))}),M);
 for(const s of[-1,1]){// Reißverschluss
  nimm(g,flaeche(3,40,(u,v)=>{const z=-.24+v*.74,q=(z+.31)/.84;return uebertisch(s*(br(q)+.02*Math.sin(q*13+s*4)-.012+u*.012),.019+knit(z*2,s)*.004,z)},(u,v)=>Math.floor(v*80)%2?'#b8a878':'#6a5f44'),M);
  // Ärmel, flach gefallen und nach vorn geknickt
  const A=[[s*.4,-.2],[s*.57,-.15],[s*.68,.01],[s*.65,.2],[s*.6,.37],[s*.58,.52]],K=new T.CatmullRomCurve3(A.map(q=>new T.Vector3(q[0],0,q[1])));
  nimm(g,flaeche(16,52,(u,v)=>{const p=K.getPoint(v),t=K.getTangent(v),w=u*PI*2,b=.092-.03*v,nx=t.z,nz=-t.x,q=Math.cos(w)*b,h=Math.max(0,Math.sin(w)),f=.8+.35*Math.sin(v*31+Math.cos(w)*2)+.2*Math.sin(v*17);return uebertisch(p.x+nx*q,.006+h*.032*f*(1-.3*v)+.004*(1-h),p.z+nz*q)},(u,v)=>v>.93?'#2a3138':v>.6&&v<.655?'#c9d0ce':heller(AU,.92+.14*Math.sin(v*31+Math.cos(u*6.28)*2))),M)}
 // Kragen mit Kapuze dahinter
 nimm(g,flaeche(40,8,(u,v)=>{const s=u*2-1;return[s*.2,.012+Math.sin(v*PI)*.03+.004*Math.sin(s*14),-.3-v*.085*(1-.35*s*s)]},(u,v)=>heller(AU,v<.5?.8:1.05)),M);
 nimm(g,flaeche(24,3,(u,v)=>[(u-.5)*.09,.021,-.25+v*.04],()=>'#e4e0d2'),M);nimm(g,flaeche(24,2,(u,v)=>[(u-.5)*.07,.0225,-.235+v*.006],()=>'#3a4a66'),M);
 // Dienstabzeichen am Ärmel
 nimm(g,flaeche(16,6,(u,v)=>{const a=u*PI*2;return[.685+Math.cos(a)*.03*v,.046,.02+Math.sin(a)*.036*v]},(u,v)=>v>.8?'#c9a24a':v>.45?'#22395a':'#c9ccc4'),M)}
// Zum Bündel geschlagen: Die Jacke ist um den Inhalt gewickelt, die Ärmel sind vorn verknotet
function bündel(g,o={}){const M=stoffM(.93),KA=.12,KB=1.42;
 // Oberfläche: gewickelter Stoff, dessen Falten auf den Knoten zulaufen; unten vom Gewicht ausgebeult
 const O=(a,b,h=0)=>{const s=Math.sin(b),da=Math.atan2(Math.sin(a-KA),Math.cos(a-KA)),db=(b-KB)*1.15,r=Math.hypot(da,db),w=Math.atan2(db,da),na=Math.min(1,r*2.2)*Math.exp(-r*.75),fa=(1-Math.abs(Math.sin(w*5.5+Math.sin(r*3)*.7)))**1.6*.05*na+(1-Math.abs(Math.sin(w*9+1.3+r)))**2*.022*na,wu=.018*Math.sin(a*3+b*2.4)+.012*Math.sin(a*7-b*5),f=1+fa+wu-.05*Math.exp(-r*r*5)+h;
  const ko=1+.10*Math.sin(a+.4);return[Math.sin(a)*s*.188*f*ko,.128-(-Math.cos(b))*.118*f*(b>1.57?.92:1.02)+.012*Math.sin(a*2)*s,Math.cos(a)*s*.142*f]};
 const nass=(a,b)=>.86-.22*Math.max(0,b-1.9)+.09*Math.sin(a*5+b*3)*Math.sin(b*9)+.05*Math.sin(a*17);
 nimm(g,flaeche(120,64,(u,v)=>O(u*PI*2,.02+v*(PI-.04)),(u,v)=>heller(AU,nass(u*PI*2,v*PI))),M);
 // Überschlag mit Reißverschluss, schräg über das Bündel; an der Kante schaut das Futter heraus
 const bahn=(v,q)=>[-1.75+v*3.6,.62+.5*v+.16*Math.sin(v*5)+q];
 nimm(g,flaeche(9,90,(u,v)=>{const[a,b]=bahn(v,-.34+u*.34);return O(a,b,.028*Math.sin(Math.min(1,u*1.25)*PI*.62)+.012)},(u,v)=>heller(AU,1.0-.1*(1-u)+.06*Math.sin(v*40))),M);
 nimm(g,flaeche(4,90,(u,v)=>{const[a,b]=bahn(v,-.006+u*.05);return O(a,b,.043-.03*u)},(u,v)=>u<.6?(Math.floor(v*95)%2?'#b9aa7c':'#75694a'):FU),M);
 // Ärmel: laufen von hinten um das Bündel und treffen sich im Knoten
 const rohr=(K,R,L,fn,c)=>nimm(g,flaeche(18,L,(u,v)=>{const p=K.getPoint(v),t=K.getTangent(v),n=new T.Vector3(p.x,p.y-.12,p.z*1.7).normalize(),q=new T.Vector3().crossVectors(t,n).normalize(),w=u*PI*2,[r1,r2]=R(v,w);n.crossVectors(q,t);return[p.x+q.x*Math.cos(w)*r1+n.x*Math.sin(w)*r2,p.y+q.y*Math.cos(w)*r1+n.y*Math.sin(w)*r2,p.z+q.z*Math.cos(w)*r1+n.z*Math.sin(w)*r2]},c),M);
 for(const s of[-1,1]){const P=[];for(let i=0;i<=8;i++){const v=i/8,a=KA+s*(2.5*(1-v)+.10),b=KB+.16*(1-v)*s+.20*Math.sin(v*PI)*(s>0?1:-.6);P.push(new T.Vector3(...O(a,b,.045)))}rohr(new T.CatmullRomCurve3(P),(v,w)=>[(.043-.016*v)*(1+.10*Math.sin(v*38+Math.cos(w)*2)),(.021-.002*v)*(1+.12*Math.sin(v*38))],70,0,(u,v)=>heller(AU,.94+.14*Math.sin(v*38+Math.cos(u*6.28)*2)))}
 const Kn=O(KA,KB,.05);// Knoten: drei gepresste Wülste
 for(const[x,y,z,a,b,c,r]of[[0,0,.012,.034,.026,.022,.5],[-.016,.012,.004,.026,.018,.018,-.6],[.018,-.012,.004,.027,.018,.018,-.5]]){const G=new T.SphereGeometry(1,26,18),p=G.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),f=1+.08*Math.sin(X*7+Y*9)+.05*Math.sin(Y*17+Z*5);p.setXYZ(i,X*a*f,Y*b*f,Z*c*f)}G.rotateZ(r);G.computeVertexNormals();const F=new Float32Array(p.count*3),q=new T.Color(AU).multiplyScalar(.92);for(let i=0;i<p.count;i++)q.toArray(F,i*3);G.setAttribute('color',new T.BufferAttribute(F,3));nimm(g,G,M,Kn[0]+x,Kn[1]+y,Kn[2]+z)}
 // Zwei kurze Ärmelenden mit Bündchen und Reflexstreifen hängen aus dem Knoten
 for(const[s,l]of[[-1,.125],[1,.165]]){const K=new T.CatmullRomCurve3([[0,-.004,.012],[s*.03,-.024,.026],[s*.052,-.064,.022],[s*.058,-.064-l*.45,.006],[s*.054,-.064-l,-.012]].map(q=>new T.Vector3(Kn[0]+q[0],Kn[1]+q[1],Kn[2]+q[2])));rohr(K,(v,w)=>[(.018+.018*Math.min(1,v*2.2))*(1+.07*Math.sin(v*26+Math.cos(w)*2)),.012+.007*v],40,0,(u,v)=>v>.88?'#2a3138':v>.56&&v<.66?'#98a09f':heller(AU,.93+.12*Math.sin(v*26)))}
 if(!o.kurz)for(let i=0;i<4;i++)nimm(g,new T.SphereGeometry(.0045,8,8).scale(1,1.7,1),st('#a8c4cc',.08,{transparent:true,opacity:.7}),-.09+i*.05,-.002-(i%2)*.008,.03+i*.012)}
// ---------- Transponder: Glasröhrchen mit Kupferspule auf Ferritkern und Schaltkreis, dazu Pinzette auf Mull ----------
let druck=null;const DR=()=>{if(druck)return druck;const c=document.createElement('canvas');c.width=512;c.height=96;const x=c.getContext('2d');x.font='600 60px "Barlow Condensed",sans-serif';x.fillStyle='#f4efe2';x.strokeStyle='#1a1410';x.lineWidth=9;x.lineJoin='round';x.textAlign='center';x.strokeText('NW-K 0417',256,68);x.fillText('NW-K 0417',256,68);druck=new T.CanvasTexture(c);druck.colorSpace=T.SRGBColorSpace;return druck};
function transponder(g){const glas=new T.MeshPhysicalMaterial({color:'#e4f1f0',roughness:.03,transparent:true,opacity:.26,depthWrite:false,clearcoat:1}),kup=st('#c4702e',.3,{metalness:.75}),kup2=st('#7d3f16',.4,{metalness:.6}),fer=st('#26292b',.7),R=.0088,L=.052,s=new T.Group();
 const Z=(r,l,x,m,n=28)=>nimm(s,new T.CylinderGeometry(r,r,l,n),m,x,0,0,0,0,PI/2);
 Z(.0036,.030,-.008,fer);Z(.0052,.021,-.008,kup2);for(let i=0;i<22;i++)nimm(s,new T.TorusGeometry(.0053,.00052,8,28),i%2?kup:kup2,-.018+i*.00095,0,0,0,PI/2);
 nimm(s,new T.BoxGeometry(.0145,.0012,.0098),st('#1f6b45',.45),.0145,-.0004,0);nimm(s,new T.BoxGeometry(.0062,.0026,.0062),st('#15181a',.35),.0148,.0014,0);nimm(s,new T.BoxGeometry(.0018,.0014,.0036),st('#c9b48a',.4),.0098,.0009,.0022);for(const z of[-.0038,.0038])for(let i=0;i<4;i++)nimm(s,new T.BoxGeometry(.0010,.0006,.0017),st('#e0b64a',.2,{metalness:.9}),.0124+i*.0016,.0005,z);for(const z of[-.003,.003])nimm(s,new T.CylinderGeometry(.0003,.0003,.007,6),kup,.0055,.0012,z,0,0,PI/2);
 nimm(s,new T.CapsuleGeometry(R,L-2*R,14,36),glas,0,0,0,0,0,PI/2).castShadow=false;nimm(s,new T.CapsuleGeometry(R*.9,L-2*R-.002,12,30),new T.MeshPhysicalMaterial({color:'#bfe0dc',roughness:.05,transparent:true,opacity:.10,depthWrite:false}),0,0,0,0,0,PI/2).castShadow=false;
 nimm(s,new T.CapsuleGeometry(.0009,.034,6,10),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}),-.002,R*.80,-R*.50,0,0,PI/2).castShadow=false;
 s.position.set(.040,.0165,.012);s.rotation.y=.18;g.add(s);
 const tx=nimm(s,new T.PlaneGeometry(.030,.0057),new T.MeshBasicMaterial({map:DR(),transparent:true,depthWrite:false}),-.006,R*.62,R*.86,-.62,0,0);tx.castShadow=false;tx.renderOrder=3}
function chip(g){const M=stoffM(1);// Mull mit Webstruktur und ein paar Flecken
 nimm(g,flaeche(110,80,(u,v)=>{const x=(u-.5)*.27,z=(v-.5)*.2;return[x+.006*Math.sin(v*9),.0035+.004*Math.max(0,knit(x*3,z*3,2))+.012*Math.max(0,Math.abs(u-.5)*2-.82)*(1+Math.sin(v*11)),z+.005*Math.sin(u*8)]},(u,v)=>{const w=Math.atan2(v-.36,u-.62),d=Math.hypot((u-.62)*1.3,v-.36)*(1+.13*Math.sin(w*3+1)+.07*Math.sin(w*7)),e=Math.hypot(u-.3,(v-.68)*1.2),q=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};return new T.Color((Math.floor(u*110)+Math.floor(v*80))%2?'#e6e4db':'#d8d6cc').lerp(new T.Color('#9c4a40'),.8*q(.13,.055,d)+.18*q(.17,.12,d)+.7*q(.05,.03,e))}),M);transponder(g);
 pinzette(g,-.052,-.030,-.36)}
// Anatomische Pinzette, liegt auf der Seite: zwei gefederte Schenkel, hinten verschweißt, Griffrillen, feine geschlossene Spitzen
function pinzette(g,X,Z,ry){const S=st('#d3dadc',.32,{metalness:.38}),S2=st('#808b91',.5,{metalness:.3}),p=new T.Group(),W=kurveP([[0,.0036],[.12,.0044],[.4,.0054],[.62,.0048],[.85,.0021],[1,.0011]]),D=kurveP([[0,.0013],[.3,.0012],[.6,.0014],[1,.0008]]),M=kurveP([[0,.0009],[.08,.0013],[.42,.0086],[.62,.0078],[.86,.0036],[1,.0015]]),L=.122,x=v=>-L/2+v*L;
 for(const s of[-1,1]){nimm(p,flaeche(16,60,(u,k)=>{const e=k<.02?0:k>.98?0:1,v=Math.min(1,Math.max(0,(k-.02)/.96)),a=u*PI*2,c=Math.cos(a),q=Math.sin(a);return[x(v),.0062+Math.sign(c)*Math.abs(c)**.6*W(v)*e,s*M(v)+Math.sign(q)*Math.abs(q)**.6*D(v)*e]},()=>'#ffffff'),S);
  for(let i=0;i<9;i++){const v=.36+i*.027,h=.004,n=Math.atan2(s*(M(v+h)-M(v-h)),2*h*L);nimm(p,rund(.0013,W(v)*1.86,.0009,.0003),S2,x(v),.0062-W(v)*.93,s*(M(v)+D(v)),0,-n)}}
 nimm(p,rund(.012,.0084,.0062,.0016),S,x(.035),.0062-.0042,0);p.position.set(X,.0046,Z);p.rotation.y=ry;g.add(p)}
const kurveP=P=>v=>{for(let i=1;i<P.length;i++)if(v<=P[i][0]){const a=P[i-1],b=P[i],t=(v-a[0])/(b[0]-a[0]),q=t*t*(3-2*t);return a[1]+(b[1]-a[1])*q}return P.at(-1)[1]};
// ---------- Spritze: Zylinder mit Teilstrichen, Kolben, Flügeln und Kanüle. Liegt entlang x, Nadel links ----------
let skala=null;const SK=()=>{if(skala)return skala;const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.clearRect(0,0,512,128);x.fillStyle='#1c2430';for(let i=0;i<=20;i++){const l=i%5==0?52:i%5==0?40:28;x.fillRect(24+i*23,36,i%5==0?5:3,l)}x.font='700 34px "Barlow Condensed",sans-serif';x.textAlign='center';for(let i=1;i<=4;i++)x.fillText(String(i*5),26+i*115,118);skala=new T.CanvasTexture(c);skala.colorSpace=T.SRGBColorSpace;return skala};
function spritze(g,o={}){const s=new T.Group(),k=o.k||1,glas=new T.MeshPhysicalMaterial({color:'#dfeef0',roughness:.06,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide}),weiss=st('#f1f3ef',.42),stahl=st('#cfd6d8',.2,{metalness:.8}),fl=st(o.c||'#e0a02c',.15,{transparent:true,opacity:.86,emissive:o.c||'#e0a02c',emissiveIntensity:.12});
 const Z=(r1,r2,l,x,m,n=20)=>nimm(s,new T.CylinderGeometry(r1,r2,l,n),m,x,0,0,0,0,PI/2);
 Z(.0105,.0105,.082,0,glas).castShadow=false;Z(.0092,.0092,.05,-.0145,fl).castShadow=false;Z(.0096,.0096,.007,.014,st('#1d2124',.7));Z(.0088,.0088,.004,.0195,weiss);
 for(const r of[0,PI/2])nimm(s,new T.BoxGeometry(.062,.0155,.0022),weiss,.05,0,0,r);Z(.0135,.0135,.0032,.082,weiss);
 nimm(s,rund(.004,.007,.042,.0018),weiss,.041,-.0035,0);Z(.0052,.0098,.007,-.0445,glas);Z(.0036,.0036,.009,-.0515,weiss);Z(.0052,.0044,.017,-.063,st('#2f7f9c',.35));for(let i=0;i<4;i++)nimm(s,new T.BoxGeometry(.012,.0012,.0118),st('#2f7f9c',.35),-.063,0,0,i*PI/4);
 if(o.kappe)Z(.0042,.005,.045,-.09,new T.MeshPhysicalMaterial({color:'#bfe0ea',roughness:.12,transparent:true,opacity:.62}));else Z(.00075,.00075,.042,-.092,stahl,8);
 const sk=new T.Mesh(new T.CylinderGeometry(.01075,.01075,.07,16,1,true,-.75,1.5).rotateZ(PI/2),new T.MeshBasicMaterial({map:SK(),transparent:true,depthWrite:false}));{const p=sk.geometry.attributes.position,uv=sk.geometry.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,.5-p.getX(i)/.07*-1,.5-p.getZ(i)/.0147*.5)}sk.rotation.x=-.4;s.add(sk);
 s.scale.setScalar(k);s.position.y=.014*k;g.add(s)}
// ---------- Tierarztkoffer: Lederbeschlag, Messingecken, Samteinsatz, Fächer ----------
function koffer(g,o={}){const L=st('#5a3520',.55),LD=st('#3d2314',.6),ME=st('#c9a24a',.28,{metalness:.75}),S1=st('#3f5148',.98),S2=st('#4c6156',.98),ch=st('#d5dadb',.18,{metalness:.8}),w=.5,d=.34,h=.11;
 for(const[x,z,a,b]of[[0,d/2-.008,w,.016],[0,-d/2+.008,w,.016],[-w/2+.008,0,.016,d],[w/2-.008,0,.016,d]])nimm(g,rund(a,h,b,.006),L,x,0,z);nimm(g,rund(w-.01,.012,d-.01,.01),LD,0,0,0);
 // Naht am Rand
 for(let i=0;i<34;i++){nimm(g,new T.BoxGeometry(.008,.0015,.0015),st('#d8b888',.8),-w/2+.02+i*(w-.04)/33,h*.86,d/2+.0008);nimm(g,new T.BoxGeometry(.008,.0015,.0015),st('#d8b888',.8),-w/2+.02+i*(w-.04)/33,h*.14,d/2+.0008)}
 for(const x of[-1,1])for(const z of[-1,1])nimm(g,rund(.042,.034,.042,.012),ME,x*(w/2-.017),-.001,z*(d/2-.017));
 nimm(g,rund(w-.034,.07,d-.034,.012),S1,0,.008,0);for(const x of[-.06,.1])nimm(g,rund(.008,.026,d-.05,.003),S2,x,.072,0);nimm(g,rund(.15,.026,.008,.003),S2,-.142,.072,.03);
 // Deckel mit Taschen, Schlaufen, Kreuz
 const D=new T.Group();D.position.set(0,h-.004,-d/2+.004);D.rotation.x=-.24;g.add(D);nimm(D,rund(w,.036,d,.016),L,0,d/2,-.018,PI/2).castShadow=true;nimm(D,rund(w-.036,.006,d-.036,.012),S1,0,d/2,.0185,PI/2);for(const x of[-1,1])nimm(D,rund(.042,.02,.042,.012),ME,x*(w/2-.017),d-.017,.004,PI/2);
 nimm(D,flaeche(40,10,(u,v)=>[(u-.5)*.42,.03+v*.115,.022+.012*Math.sin(v*PI*.9)+.004*Math.sin(u*PI*6)],(u,v)=>v>.9?'#2f3d36':'#4c6156'),stoffM());
 for(const[x,c]of[[-.15,'#ece8dc'],[-.05,'#ece8dc'],[.05,'#c9b48a']]){nimm(D,new T.CylinderGeometry(.03,.03,.052,24),st(c,.95),x,.155,.036);nimm(D,new T.CylinderGeometry(.011,.011,.053,14),st('#b8b0a0',.95),x,.155,.036)}
 for(const s of[-1,1])nimm(D,rohr([[.13+s*.012,.155,.032],[.13+s*.004,.2,.034],[.13-s*.006,.24,.034],[.13-s*.012,.275,.034]],.0028),ch);for(const s of[-1,1])nimm(D,new T.TorusGeometry(.012,.0028,8,18),ch,.13+s*.014,.145,.032);
 nimm(D,rund(.075,.003,.075,.036),st('#ece8dc',.6),-.13,.262,.023,PI/2);nimm(D,rund(.014,.003,.05,.002),st('#2f7a56',.6),-.13,.262,.026,PI/2);nimm(D,rund(.05,.003,.014,.002),st('#2f7a56',.6),-.13,.262,.0262,PI/2);
 for(const s of[-1,1]){nimm(g,rohr([[s*(w/2-.012),h,-d/2+.12],[s*(w/2-.012),h+.07,-d/2+.1],[s*(w/2-.014),h+.17,-d/2+.0]],.0022),ME)}
 // Ampullen und Flaschen links
 const V=(x,z,r,H,c,et,de)=>{nimm(g,dreh([[0,0],[r,0],[r,H*.72],[r*.55,H*.84],[r*.55,H*.94],[0,H*.94]]),new T.MeshPhysicalMaterial({color:c,roughness:.1,transparent:true,opacity:.82}),x,.074,z);nimm(g,new T.CylinderGeometry(r*.66,r*.66,H*.14,18),st(de,.35,{metalness:.3}),x,.074+H*.99,z);const e=nimm(g,new T.CylinderGeometry(r*1.012,r*1.012,H*.4,20,1,true,-1.3,2.6),st(et,.9),x,.074+H*.36,z);const b=nimm(g,new T.CylinderGeometry(r*1.02,r*1.02,H*.08,20,1,true,-1,2),st('#a8322a',.9),x,.074+H*.45,z)};
 V(-.205,-.1,.019,.07,'#8a4a1c','#ece6d4','#c9ccc8');V(-.158,-.1,.019,.07,'#8a4a1c','#ece6d4','#c9ccc8');V(-.108,-.1,.016,.055,'#dfeef0','#cfe0e8','#3a6f9c');V(-.205,-.045,.016,.055,'#dfeef0','#cfe0e8','#3a6f9c');V(-.16,-.045,.022,.08,'#4a6a3c','#e8e0c0','#2a2c2e');V(-.105,-.04,.014,.045,'#dfeef0','#ece6d4','#a8322a');
 nimm(g,rund(.12,.035,.07,.006),st('#e8e6dc',.8),-.15,.074,.088);nimm(g,rund(.06,.002,.022,.002),st('#2f7a56',.8),-.15,.1092,.088);nimm(g,rund(.122,.012,.014,.003),st('#5a7f9c',.8),-.15,.085,.117);
 // Mitte: zwei Spritzen in ihren Mulden, groß genug zum Erkennen
 for(let i=0;i<2;i++){const z=-.062+i*.085;nimm(g,rund(.045,.004,.24,.02),st('#2c3a33',1),.02,.076,z+.0,0,0,0).scale.set(3.05,1,.17);const q=new T.Group();spritze(q,{k:.82,kappe:1});q.position.set(.028,.082,z);g.add(q)}
 // Rechts: Stethoskop
 nimm(g,rohr([[.17,.086,.115],[.2,.088,.06],[.212,.088,-.02],[.19,.09,-.09],[.15,.09,-.1],[.128,.09,-.04],[.14,.09,.03],[.175,.092,.05],[.19,.094,.0],[.172,.094,-.05]],.0052,70),st('#23292d',.45));nimm(g,dreh([[0,0],[.024,0],[.026,.006],[.02,.012],[.008,.02],[0,.022]]),ch,.17,.083,.118);nimm(g,rohr([[.172,.094,-.05],[.15,.1,-.075],[.136,.104,-.12]],.0026),ch);nimm(g,rohr([[.172,.094,-.05],[.19,.1,-.08],[.206,.104,-.12]],.0026),ch)}
// Zugeklappt, am Griff getragen. Griff liegt im Ursprung, Länge entlang z
function kofferzu(g,o={}){const L=st('#5a3520',.55),ME=st('#c9a24a',.28,{metalness:.75});nimm(g,rund(.15,.34,.5,.02),L,0,-.385,0);nimm(g,rund(.153,.34,.008,.003),st('#2c190f',.7),0,-.385,0).scale.set(1,1,1);for(const z of[-1,1]){for(const y of[-.387,-.079])nimm(g,rund(.157,.036,.036,.012),ME,0,y,z*.235);nimm(g,rund(.02,.03,.03,.004),ME,.074,-.12,z*.13)}nimm(g,rohr([[0,-.045,-.07],[0,-.012,-.064],[0,0,-.04],[0,0,.04],[0,-.012,.064],[0,-.045,.07]],.011),st('#2c190f',.6));if(o.flach){const G=new T.Group();G.add(...g.children);G.rotation.z=PI/2;G.position.set(-.21,.079,0);g.add(G)}}
// Rollwagen als Ablage
function rollwagen(g){const c=st('#b9c3c3',.35,{metalness:.35}),d=st('#8d9899',.4,{metalness:.35});for(const x of[-1,1])for(const z of[-1,1]){nimm(g,new T.CylinderGeometry(.011,.011,.8,12),c,x*.29,.47,z*.19);nimm(g,new T.CylinderGeometry(.03,.03,.022,18),st('#23282a',.7),x*.29,.032,z*.19,0,0,PI/2)}for(const y of[.32,.86]){nimm(g,rund(.64,.014,.44,.02),c,0,y,0);for(const z of[-1,1])nimm(g,rund(.64,.035,.008,.003),d,0,y,z*.216);for(const x of[-1,1])nimm(g,rund(.008,.035,.44,.003),d,x*.316,y,0)}nimm(g,rund(.3,.05,.22,.02),st('#dfe4e0',.4),-.1,.334,0);nimm(g,rund(.2,.03,.16,.01),st('#7fa4ae',.95),.18,.334,.03)}
// ---------- Taschenlampe: gerändelter Griff, Kopf mit Reflektor, Lichtkegel. Länge entlang z, leuchtet nach −z ----------
function lampe(g,o={}){const s=new T.Group(),K=st('#1f2427',.42,{metalness:.35}),K2=st('#0f1214',.6);nimm(s,new T.CylinderGeometry(.0165,.0165,.135,24),K,0,0,0,PI/2);for(let i=0;i<9;i++)nimm(s,new T.TorusGeometry(.0168,.0012,6,24),K2,0,0,-.045+i*.011);nimm(s,dreh([[0,0],[.017,0],[.019,.01],[.028,.03],[.0295,.055],[.0275,.06],[.0255,.058]]),K,0,0,-.066,-PI/2);nimm(s,new T.CylinderGeometry(.0255,.0255,.003,24),new T.MeshBasicMaterial({color:'#fff6dc'}),0,0,-.121,PI/2);nimm(s,dreh([[0,0],[.0165,0],[.0155,.008],[0,.01]]),K2,0,0,.068,PI/2);nimm(s,rund(.012,.004,.02,.004),st('#a8322a',.5),0,.016,-.035);
 const l=o.l||.62,c=new T.Mesh(new T.CylinderGeometry(.024,l*.36,l,40,1,true).translate(0,-l/2,0),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:'varying vec2 v;varying vec3 n,p;void main(){v=uv;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec2 v;varying vec3 n,p;void main(){float f=abs(dot(normalize(n),normalize(p)));gl_FragColor=vec4(vec3(1.,.9,.66)*pow(v.y,1.7)*f*f*.3,1.);}'}));c.rotation.x=PI/2;c.position.z=-.122;c.frustumCulled=false;s.add(c);s.add(halo(0,0,-.15,.32,.75,'#ffe9b8'));g.add(s)}
// ---------- Tuch über einem Körper: fällt aus einem Höhenfeld, das vom Tier selbst genommen wird ----------
function tuch(g,o){if(!o.feld){nimm(g,flaeche(30,24,(u,v)=>{const x=(u-.5)*(o.w||.7),z=(v-.5)*(o.d||.5);return[x,.012+knit(x*2,z*2)*.008,z]},()=>o.c||'#d9d8d0'),stoffM());return}
 const{H,nx,nz,x0,z0,q}=o.feld,D=H.slice(),sl=q*1.55;const N=(i,j)=>i<0||j<0||i>=nx||j>=nz?0:D[j*nx+i];
 for(let r=0;r<30;r++)for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=Math.max(N(i-1,j),N(i+1,j),N(i,j-1),N(i,j+1))-sl;if(a>D[j*nx+i])D[j*nx+i]=a}
 for(let r=0;r<17;r++){const E=D.slice();for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let s=0,n=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const w=2-Math.abs(a)-Math.abs(b)+1;s+=N(i+a,j+b)*w;n+=w}E[j*nx+i]=Math.max(H[j*nx+i]+.002,s/n)}D.set(E)}
 const cx=x0+nx*q/2,cz=z0+nz*q/2,hp=(x,z)=>{const a=Math.max(0,Math.min(nx-1.001,(x-x0)/q)),b=Math.max(0,Math.min(nz-1.001,(z-z0)/q)),i=a|0,j=b|0,u=a-i,v=b-j;return(N(i,j)*(1-u)+N(i+1,j)*u)*(1-v)+(N(i,j+1)*(1-u)+N(i+1,j+1)*u)*v},W=nx*q,L=nz*q;
 nimm(g,flaeche(nx*2,nz*2,(u,v)=>{const x=x0+u*W+.012*Math.sin(v*11+1),z=z0+v*L+.012*Math.sin(u*13),h=hp(x,z),a=Math.atan2(z-cz,x-cx),rad=Math.hypot((x-cx)/W,(z-cz)/L)*2,fa=Math.max(0,Math.sin(a*9+Math.sin(a*4)*1.4))*.022*Math.min(1,Math.max(0,rad-.42)*3)*(1-Math.min(1,Math.max(0,rad-1)*3)*.4);return[x,h+(h>.02?.03:.006)+fa+knit(x*3,z*3,2)*.0035,z]},(u,v)=>(v>.93&&v<.955)||(v>.965&&v<.975)?'#5f7684':'#8d908b'),stoffM(.97))}
export const REQ2={jacke,bündel,chip,spritze,koffer,kofferzu,rollwagen,lampe,tuch,spritzen(g,o){for(let i=0;i<(o.n||2);i++){const q=new T.Group();spritze(q);q.position.z=i*.055;g.add(q)}}};
