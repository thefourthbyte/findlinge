// Ohren, Brillen und Helme: alles, was seitlich und obenauf am Kopf sitzt. Maße in Metern, Kopf in Ruhelage (Kinn bei y = 0, Augen bei y = .1125)
import {T,M,C,clamp} from './kern.js';import {stoffM,zeug} from './stoff.js';
const PI=Math.PI,st=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)},gs=(x,b)=>Math.exp(-((x/b)**2)),V3=(...a)=>new T.Vector3(...a);
const netz=(P,I,F)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(F)g.setAttribute('color',new T.Float32BufferAttribute(F,3));g.setIndex(I);g.computeVertexNormals();return g};
const eins=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),f=c.isColor?c:C(c);for(let i=0;i<n;i++)f.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
// Profil entlang eines Wegs ziehen. P: Punkte, aus: Richtung der Breite je Punkt, w und d: halbe Breite und halbe Dicke (Zahl oder je Punkt), zu: geschlossen
const profil=(P,aus,w,d,{zu=0,n=8,e=3}={})=>{const m=P.length,pos=[],I=[],W=i=>typeof w=='function'?w(i/(m-1)):w,D=i=>typeof d=='function'?d(i/(m-1)):d;for(let i=0;i<m;i++){const a=P[zu?(i+m-1)%m:Math.max(0,i-1)],b=P[zu?(i+1)%m:Math.min(m-1,i+1)],t=b.clone().sub(a).normalize(),q=aus(i,P[i]).clone();q.addScaledVector(t,-q.dot(t)).normalize();const o=V3().crossVectors(t,q);for(let k=0;k<n;k++){const g=k/n*2*PI,c=Math.cos(g),s=Math.sin(g),r=1/(Math.abs(c)**e+Math.abs(s)**e)**(1/e),x=c*r*W(i),y=s*r*D(i);pos.push(P[i].x+q.x*x+o.x*y,P[i].y+q.y*x+o.y*y,P[i].z+q.z*x+o.z*y)}}
 for(let i=0;i<(zu?m:m-1);i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n,c=((i+1)%m)*n+k,e_=((i+1)%m)*n+(k+1)%n;I.push(a,b,e_,a,e_,c)}
 if(!zu)for(const i of[0,m-1]){const c=pos.length/3;pos.push(P[i].x,P[i].y,P[i].z);for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;i?I.push(c,a,b):I.push(c,b,a)}}
 return netz(pos,I)};
const bogen=(L,n,zu)=>new T.CatmullRomCurve3(L.map(p=>p.isVector3?p:V3(...p)),!!zu,'centripetal').getPoints(n);
const klotz=(x,y,z,b,h,t,r=0)=>{const s=new T.SphereGeometry(1,14,10),p=s.attributes.position;for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],k=1/(Math.abs(v[0])**5+Math.abs(v[1])**5+Math.abs(v[2])**5)**.2;p.setXYZ(i,v[0]*k*b/2,v[1]*k*h/2,v[2]*k*t/2)}if(r)s.rotateY(r);s.translate(x,y,z);s.computeVertexNormals();return s};
// Lage auf der Kopfseite: Breite des Kopfs auf Höhe y in der Tiefe z
const breite=(punkt,q)=>(y,z)=>{let a=0,b=PI;for(let i=0;i<14;i++){const m=(a+b)/2;punkt(y,m,q)[2]>z?a=m:b=m}return Math.abs(punkt(y,(a+b)/2,q)[0])};

// ---------- Ohr ----------
// Umriss in Millimetern (vorn +, oben +), rundherum ab dem vorderen Ansatz der Ohrkrempe. Von der Mitte der Muschel aus läuft das Profil bis zum Rand und hinten zum Kopf zurück
const UMRISS=[[8.6,12],[8.8,19.5],[5,26.6],[-2.5,30.6],[-10.5,29.4],[-16.8,23.4],[-19.4,14.5],[-18.6,5],[-15.4,-4.5],[-11.2,-13],[-8.2,-20.5],[-4.6,-27],[.4,-30],[5,-27.4],[7.6,-21],[9.2,-13],[11,-5],[11.4,2],[9.8,7.4]],MITTE=[.5,-1.5];
const RAND=new T.CatmullRomCurve3(UMRISS.map(p=>V3(p[0],p[1],0)),true,'centripetal').getSpacedPoints(54).slice(0,54).map(p=>[p.x,p.y]);
const VORN=[.10,.22,.33,.42,.49,.55,.61,.67,.73,.785,.835,.88,.92,.955,.982,1],HINTEN=[.986,.94,.86,.75,.62];
const linie=(a,b,x0,y0,x1,y1)=>{const dx=x1-x0,dy=y1-y0,t=clamp(((a-x0)*dx+(b-y0)*dy)/(dx*dx+dy*dy),0,1);return[Math.hypot(a-x0-dx*t,b-y0-dy*t),t]};
const höhe=(a,b,r)=>{const flach=clamp(10.5-a,0,31)*.44,oben=st(8.5,13.5,b)*st(-4,5,a)*3.6,läpp=st(-13,-20,b),vorn=st(2,6,a)*st(11.5,8,b),krempe=(1-läpp)*(1-vorn),hin=st(6,-1,a);let h=flach+oben;
 h+=krempe*(3.5*gs(r-.925,.062)-1.9*gs(r-.80,.060));// Krempe und Rinne davor
 const ant=hin*st(-17,-11,b)*st(17,9,b);h+=3.7*ant*gs(r-.625,.088);// innere Leiste
 {const[d1,t1]=linie(a,b,-9.2,8,-6.5,22),[d2,t2]=linie(a,b,-8.6,8.5,5.5,14.5);h+=3.0*gs(d1,2.5)*(1-.6*t1)+2.7*gs(d2,2.1)*(1-.45*t2)*(1-krempe*st(.86,.95,r))}// die beiden Schenkel, dazwischen die Grube
 h-=(5.6+1.2*st(8,-6,b))*(1-st(.36,.60,r))*st(16,10,b);// Muschel
 {const[d,t]=linie(a,b,9.5,8.5,-2.5,2.2);h+=3.4*gs(d,1.9)*(1-t)**.7*(1-st(.93,1,r)*.6)}// Wurzel der Krempe
 h+=6.3*gs((a-8.4)/3.1,1)*gs((b+1.2)/4.7,1)+3.4*gs((a+.2)/4.3,1)*gs((b+12.6)/2.9,1)-1.6*gs((a-5.6)/2.3,1)*gs((b+10.4)/2.4,1);// Höcker vor dem Gehörgang, Gegenhöcker, Kerbe
 h+=läpp*(2.2*gs(Math.hypot((a-.2)/7,(b+21.5)/7),1));return h};
export function ohr(s,{q,punkt,H,rot,dun}){const g=(q.k?.90:q.w?.93:1)*(1+.07*(q.alt||0)),B=breite(punkt,q),P=[],F=[],I=[],n=RAND.length,z=t=>t,R=[...VORN.map(r=>[r,0]),...HINTEN.map(r=>[r,1])],V=R.length,x0=y=>punkt(y,PI/2,q)[0],farb=C('#000');
 const legt=(a,b,h)=>{const y=.1105+b*g/1000,zz=-.0062+(a-b*.13)*g/1000,k=st(-6,7,a),X=Math.min(x0(y),x0(.1105)+.0015)*(1-k)+B(y,zz)*k;P.push(s*(X+h*g/1000),y,zz)};
 const tief=(a,b,r)=>{const m=(1-st(.34,.60,r))*st(15,9,b),k=gs(Math.hypot((a-5.4)/2.9,(b+.4)/3.6),1),rinne=gs(r-.79,.05)*(1-st(-13,-20,b))*(1-st(2,6,a)*st(11.5,8,b));return[Math.min(1,.62*m+.42*rinne),k]};
 legt(MITTE[0],MITTE[1],Math.max(.5,höhe(MITTE[0],MITTE[1],0)));{const[m,k]=tief(MITTE[0],MITTE[1],0);farb.copy(H).lerp(rot,.3).lerp(dun.clone().lerp(rot,.4),m).toArray(F,0)}
 for(let i=0;i<n;i++){const[ra,rb]=RAND[i];let hr=0;for(const[r,hint]of R){const a=MITTE[0]+(ra-MITTE[0])*r,b=MITTE[1]+(rb-MITTE[1])*r,fest=st(3.5,8,ra)*st(11.8,9,rb);let h;if(!hint){h=Math.max(.45,höhe(a,b,r));h=h*(1-fest*st(.86,1,r))-1.6*fest*st(.86,1,r);if(r==1){h-=.9*(1-fest);hr=h}}else h=hr-(hr+4.6)*st(1.01,.66,r)-1.2*st(1,.95,r);legt(a,b,h);const j=F.length,[m,k]=hint?[.35,0]:tief(a,b,r);farb.copy(H).lerp(rot,.20+.26*gs(r-.93,.07)*(hint?0:1)+.10*st(-15,-24,b));farb.lerp(dun.clone().lerp(rot,.40),m);farb.lerp(C('#2a0f0b'),.86*k*(hint?0:1));farb.toArray(F,j)}}
 const id=(i,k)=>1+(i%n)*V+k,f=(a,b,c)=>s<0?I.push(a,b,c):I.push(a,c,b);for(let i=0;i<n;i++){f(0,id(i,0),id(i+1,0));for(let k=0;k<V-1;k++){f(id(i,k),id(i,k+1),id(i+1,k+1));f(id(i,k),id(i+1,k+1),id(i+1,k))}}
 return netz(P,I,F).toNonIndexed()}

// ---------- Brille ----------
const rahmenM=new T.MeshStandardMaterial({vertexColors:true,roughness:.30,metalness:.55}),hornM=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.0});
const glasM=new T.MeshStandardMaterial({color:'#dfeaee',roughness:.06,metalness:0,transparent:true,opacity:.1,depthWrite:false,side:T.DoubleSide});glasM.userData.ohneSchatten=true;glasM.userData.index=1;
// Glas: fast unsichtbar, nur Glanzlichter und der flache Blickwinkel zeigen es
glasM.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 sp_=reflectedLight.directSpecular+reflectedLight.indirectSpecular;float gz_=clamp(max(sp_.r,max(sp_.g,sp_.b)),0.,1.),fr_=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);gl_FragColor=vec4(mix(vec3(.62,.70,.74)*.35,sp_+vec3(.25),clamp(gz_*1.6,0.,1.)),clamp(.03+.20*fr_+gz_*.75,0.,.8));}`)};glasM.customProgramCacheKey=()=>'glas1';
export function brille({q,punkt,farbe,rund,rein,frau}){const B=breite(punkt,q),gz=(X,Y)=>punkt(Y,Math.asin(clamp(X/.0715,-1,1))*.98,q)[2],c=C(farbe),metall=rund,hell=c.clone().lerp(C('#ffffff'),.12),mat=metall?rahmenM:hornM,ko=.97*(q.w||q.k?.96:1);
 const rx=(rund?.0212:.0232)*ko,ry=(rund?.0196:.0166)*ko,w=metall?.00105:.00155,d=metall?.00120:.0019,cy=.1125-.0020,cx=Math.max(q.ab+.0006,.0086+rx+w),N=44;
 // Umriss des Glases: rund mit flacherer Oberkante oder abgerundetes Rechteck, bei Frauen außen leicht hochgezogen
 const form=a=>{const co=Math.cos(a),si=Math.sin(a);if(rund)return[co*rx*(1+.03*si),si*ry*(si>0?.96:1.02)];const k=1/(Math.abs(co)**3.6+Math.abs(si)**3.6)**(1/3.6);return[co*k*rx*(si<0?1-.07*si*si:1),si*k*ry+(frau?.0026*st(.2,1,co)*st(-.4,.8,si):0)]};
 const wölb=(x,y)=>-2.5*x*x+(y-cy)*.13;let z0=.0795+.0098;
 for(let i=0;i<N;i++){const[a,b]=form(i/N*2*PI),x=cx+a,y=cy+b;if(x<.0125&&b<.004)continue;z0=Math.max(z0,gz(x,y)+.0026+d-wölb(x,y))}
 const Z=(x,y)=>z0+wölb(x,y),nase=y=>punkt(y,0,q)[2];let xb=0;
 for(const s of[-1,1]){const P=[],mitte=V3(s*cx,cy,Z(cx,cy));for(let i=0;i<N;i++){const[a,b]=form(i/N*2*PI);P.push(V3(s*(cx+a),cy+b,Z(cx+a,cy+b)))}
  rein(mat,eins(profil(P,(i,p)=>p.clone().sub(mitte),w,d,{zu:1,n:8,e:metall?2:4}),c),'kopf');
  {const pos=[mitte.x,mitte.y,mitte.z+.0011],I=[];for(const r of[.5,1])for(const p of P){const x=mitte.x+(p.x-mitte.x)*r,y=mitte.y+(p.y-mitte.y)*r;pos.push(x,y,Z(Math.abs(x),y)+.0011*(1-r*r))}for(let i=0;i<N;i++){const j=(i+1)%N;I.push(0,1+i,1+j,1+i,1+N+i,1+N+j,1+i,1+N+j,1+j)}if(s<0)for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];rein(glasM,netz(pos,I),'kopf')}
  // Backe und Scharnier: vom oberen äußeren Rand nach hinten
  const ae=rund?.36:.42,[ea,eb]=form(ae),ex=cx+ea,ey=cy+eb,ez=Z(ex,ey),zs=ez-.0085;xb=Math.max(ex+(metall?.0034:.0030),B(ey,zs)+.0032);
  {const L=bogen([[s*(ex-.0004),ey,ez],[s*(ex+(xb-ex)*.62),ey+.0002,ez-.0008],[s*xb,ey,ez-.0042],[s*xb,ey,zs]],12);rein(mat,eins(profil(L,()=>V3(0,1,0),metall?.0013:t=>.0030-.0006*t,metall?.0010:.0013,{n:8,e:4}),c),'kopf')}
  rein(rahmenM,eins(klotz(s*(xb-.0008),ey,zs+.0004,.0022,metall?.0034:.0048,.0042),metall?hell:'#8b8d8c'),'kopf');rein(rahmenM,eins(new T.CylinderGeometry(.0005,.0005,.0044,8).translate(s*(xb-.0014),ey,zs+.0004).toNonIndexed(),'#b9bab6'),'kopf');
  // Bügel: gerade bis zum Ohransatz, über dem Ohr abgeknickt, dahinter am Kopf entlang nach unten
  const go=(q.k?.90:q.w?.93:1)*(1+.07*(q.alt||0)),yb_=b=>.1105+b*go/1000,yo=yb_(15.8),über=(y,z,m)=>[s*Math.max(m,B(y,z)+.0028),y,z],K=[[s*xb,ey,zs]],zo=.0022;for(let i=1;i<=5;i++){const t=i/5,y=ey+(yo-ey)*t,zz=zs+(zo-zs)*t;K.push(über(y,zz,xb+(B(yo,zo)+.0026-xb)*t))}
  for(const[y,zz]of[[yb_(15.6),-.0040],[yb_(14.2),-.0118],[yb_(8.5),-.0182],[yb_(-.5),-.0208],[yb_(-10),-.0212]])K.push([s*(B(y,zz)+.0026),y,zz]);const L=bogen(K,40);
  rein(mat,eins(profil(L,(i,p)=>V3(0,.82,-.57*st(.0,-.02,p.z)-.05),t=>metall?.00115+.0007*st(.60,.72,t):.0024-.0007*st(0,.4,t)+.0005*st(.7,.9,t),t=>metall?.0008+.0007*st(.60,.72,t):.00105,{n:8,e:metall?2.4:4}),c),'kopf');
  if(metall){const E=L.slice(27);rein(hornM,eins(profil(E,()=>V3(0,.82,-.4),t=>.0021+.0004*st(.3,1,t),.0016,{n:8,e:2.4}),c.clone().multiplyScalar(.7)),'kopf')}
  // Nasenpolster an der Nasenflanke, bei Draht mit dünnem Steg
  {const y=cy-.0056,x=metall?.0083:.0089,fz=gz(x,y),g=new T.SphereGeometry(1,12,10).scale(.0011,.0046,.0027).rotateX(-.22).rotateZ(s*.20).rotateY(-s*.95).translate(s*(x+.0009),y,fz+.0010);rein(hornM,eins(g.toNonIndexed(),metall?'#cfc6b6':c),'kopf');const[ia,ib]=form(PI+(metall?.12:.2)),R0=[s*(cx+ia),cy+ib,Z(cx+ia,cy+ib)];rein(mat,eins(profil(bogen([R0,[s*(cx+ia-.0010),cy+ib-.0018,R0[2]-.0036],[s*(x+.0020),y+.0002,fz+.0022]],8),()=>V3(0,1,0),metall?.0005:.0014,metall?.0005:.0012,{n:6,e:2}),c),'kopf')}}
 // Steg über den Nasenrücken, mit Luft darunter
 {const[ia,ib]=form(PI-(rund?.52:.62)),x=cx+ia,y=cy+ib,z=Z(x,y),ym=y+(metall?.0030:.0016),zm=Math.max(z+.0012,nase(ym)+.0016+d);rein(mat,eins(profil(bogen([[-x,y,z],[-x*.55,y+(ym-y)*.75,z+(zm-z)*.72],[0,ym,zm],[x*.55,y+(ym-y)*.75,z+(zm-z)*.72],[x,y,z]],20),()=>V3(0,1,0),metall?.0011:.0023,metall?.0011:.0019,{n:8,e:metall?2:4}),c),'kopf')}}

// ---------- Gefechtshelm ----------
const YC=.158,TOP=.262,RX=.1035,RZ=.1255,ZM=-.0085,SAUM=[[0,.1545],[.35,.1540],[.72,.1505],[1.0,.1395],[1.28,.1215],[1.6,.1135],[2.1,.1080],[2.6,.0985],[PI,.0935]];
const saumY=f=>{f=Math.abs(f);if(f>PI)f=2*PI-f;let i=0;while(i<SAUM.length-2&&f>SAUM[i+1][0])i++;const[a,b]=SAUM[i],[c,d]=SAUM[i+1];return b+(d-b)*st(0,1,(f-a)/(c-a))*.6+(d-b)*(f-a)/(c-a)*.4};
// Punkt der Helmschale: f = Winkel ab vorn, y = Höhe, h = Abstand nach außen
const schale=(f,y,h=0)=>{const k=clamp((y-YC)/(TOP-YC),0,1),r=y>YC?Math.sqrt(Math.max(0,1-k**2.35)):1+.10*((YC-y)/.06)**1.5*.4,yb=saumY(f),sch=gs(y-yb,.010),a=((f%(2*PI))+3*PI)%(2*PI)-PI,ohr_=.0045*gs(Math.abs(a)-1.5,.34)*(1-st(YC,YC+.045,y)),R=r+.028*sch*(1+.6*st(.7,0,Math.abs(a)));const sx=Math.sin(f),cz=Math.cos(f),x=sx*(RX*R+ohr_),z=cz*RZ*R+ZM;const nx=sx/RX,nz=cz/RZ,ny=y>YC?1.15*k**1.35/(Math.max(.12,r)*(TOP-YC)):0,l=Math.hypot(nx,nz,ny)||1;return[x+nx/l*h,y+ny/l*h,z+nz/l*h]};
const fläche=(U,V,fn,zu)=>{const P=[],I=[],n=zu?U:U+1;for(let i=0;i<n;i++)for(let k=0;k<=V;k++)P.push(...fn(i/U,k/V));for(let i=0;i<U;i++)for(let k=0;k<V;k++){const a=i*(V+1)+k,b=a+1,d=((i+1)%n)*(V+1)+k,e=d+1;I.push(a,d,e,a,e,b)}return netz(P,I)};
export function gefechtshelm({q,punkt,farbe,o,rein}){const c=C(farbe),dk=c.clone().multiplyScalar(.62),stoff=(g,f,w)=>rein(stoffM,zeug(g,f,{c:[0,ZM],...w}),'kopf'),hart=(g,f)=>rein(hornM,eins(g,f),'kopf'),matt=(g,f)=>rein(M.glatt,eins(g,f),'kopf');
 const beule=(f,y)=>.0009*Math.sin(f*5+y*60)+.0007*Math.sin(f*11-y*90+1.3)+.0006*Math.sin(f*3+y*140);
 // Schale mit Tarnbezug: Der Stoff liegt leicht wellig auf und schlägt um den Rand nach innen
 stoff(fläche(64,24,(u,w)=>{const f=u*2*PI,yb=saumY(f),t=w,y=yb+(TOP-yb)*Math.sin(t*PI/2);return schale(f,Math.min(TOP,y),t<1?beule(f,y)*st(1,.8,t)*st(0,.12,t):0)},1),c,{t:'tarn',k:.10,d:.12});
 // Umschlag und Saum mit Naht
 {const L=[];for(let i=0;i<72;i++){const f=i/72*2*PI,p=schale(f,saumY(f));L.push(V3(p[0],p[1]-.0004,p[2]))}stoff(profil(L,()=>V3(0,1,0),.0036,.0027,{zu:1,n:8,e:2.4}),c.clone().multiplyScalar(.72),{t:'tarn',k:.2});
  stoff(fläche(72,3,(u,w)=>{const f=u*2*PI;return schale(f,saumY(f)+.0085+w*.0016,.0010)},1),dk,{t:'bund'})}
 // Innen: Schaumpolster und Lederband
 matt(fläche(48,8,(u,w)=>{const f=-u*2*PI,yb=saumY(f);return schale(f,yb+(TOP-.012-yb)*w,-.0062)},1),'#191a16');
 {const L=[];for(let i=0;i<44;i++){const f=i/44*2*PI,y=.1565-.012*st(.9,2.4,Math.min(f,2*PI-f)),p=punkt(y,f>PI?f-2*PI:f,q),l=Math.hypot(p[0],p[2]);L.push(V3(p[0]*(1+.0042/l),y,p[2]*(1+.0042/l)))}hart(profil(L,()=>V3(0,1,0),.0105,.0016,{zu:1,n:8,e:4}),'#2a2018')}
 for(const f of[-.42,.42,-1.05,1.05,2.4,-2.4,PI]){const p=schale(f,saumY(f)+.026,-.0085);matt(klotz(p[0],p[1],p[2],.030,.034,.011,f),'#23241f')}
 // Umlaufendes Gummiband mit Schlaufen, hinten zwei Leuchtmarken
 const yb_=f=>{const a=Math.min(f,2*PI-f);return .1800-.0155*st(.5,1.7,a)-.0110*st(1.7,2.9,a)};
 stoff(fläche(72,4,(u,w)=>{const f=u*2*PI,k=Math.sin(w*PI);return schale(f,yb_(f)-.0095+w*.019,.0006+.0020*k**.4)},1),'#2b2f20',{t:'bund',k:.05});
 for(let i=0;i<20;i++){const f=(i+.5)/20*2*PI,b=.020;if(o.helmzeug!='halter'||Math.min(f,2*PI-f)>.35)stoff(fläche(2,4,(u,w)=>schale(f+(u-.5)*b,yb_(f)-.0112+w*.0224,.0028+.0004*Math.sin(w*PI))),'#23271a',{t:'bund'})}
 for(const s of[-1,1])matt(fläche(4,2,(u,w)=>schale(PI+s*.15+(u-.5)*.16,yb_(PI)-.0060+w*.012,.0036)),'#aeb98c');
 // Zwei Längsnähte des Bezugs
 for(const s of[-1,1]){const L=[];for(let i=0;i<=26;i++){const t=i/26,x=s*.036,z=.108-.222*t,zz=(z-ZM)/RZ,xx=x/RX,r=Math.min(.999,Math.hypot(xx,zz)),y=YC+(TOP-YC)*(1-r*r)**(1/2.35),f=Math.atan2(xx,zz);L.push(V3(...schale(f,y,.0006)))}stoff(profil(L,()=>V3(1,0,0),.0017,.0011,{n:6,e:2}),dk,{t:'tuch'})}
 // Schrauben der Trageriemen
 for(const f of[-.98,.98,-2.25,2.25]){const p=schale(f,saumY(f)+.0205,.0012),g=new T.CylinderGeometry(.0050,.0056,.0026,16).rotateX(PI/2).rotateY(f).translate(...p);rein(rahmenM,eins(g.toNonIndexed(),'#33362c'),'kopf');rein(rahmenM,eins(new T.BoxGeometry(.0062,.0009,.0008).rotateY(f).translate(...schale(f,saumY(f)+.0205,.0028)).toNonIndexed(),'#14150f'),'kopf')}
 if(o.helmzeug=='halter'){// Halterung für das Nachtsichtgerät: Platte, Schuh, Schrauben; seitlich Schienen
  const y0=.1905;hart(fläche(8,8,(u,w)=>{const a=(u-.5)*2,v=(w-.5)*2,f=a*.158*(1-.16*(v+1)/2);return schale(f,y0+v*.0175,.0046-.0030*Math.max(st(.82,1,Math.abs(a)),st(.82,1,Math.abs(v))))}),'#1c1e1a');
  hart(fläche(6,6,(u,w)=>{const a=(u-.5)*2,v=(w-.5)*2;return schale(a*.082,y0-.001+v*.0118,.0078-.0036*Math.max(st(.75,1,Math.abs(a)),st(.75,1,Math.abs(v))))}),'#2a2c27');hart(fläche(4,4,(u,w)=>schale((u-.5)*.085,y0-.006+w*.010,.0083)),'#0b0c0a');
  for(const[a,v]of[[-.125,-.0125],[.125,-.0125],[0,.0145]]){const p=schale(a,y0+v,.0052);rein(rahmenM,eins(new T.CylinderGeometry(.0019,.0019,.0014,10).rotateX(PI/2-.35).translate(...p).toNonIndexed(),'#6e706a'),'kopf')}
  for(const s of[-1,1]){const yS=f=>.1560-.0085*st(1,1.9,f);hart(fläche(26,6,(u,w)=>{const f=.98+(s>0?u:1-u)*.98,v=(w-.5)*2;return schale(s*f,yS(f)+v*.0080*(1-.35*st(.85,1,Math.abs(u*2-1))),.0058-.0034*st(.7,1,Math.abs(v)))}),'#20221d');for(const v of[-1,1]){const L=[];for(let i=0;i<=22;i++){const f=1.02+i/22*.90;L.push(V3(...schale(s*f,yS(f)+v*.0046,.0062)))}hart(profil(L,()=>V3(0,1,0),.0013,.0011,{n:6,e:4}),'#2d302a')}for(let i=0;i<5;i++){const f=1.10+i*.18;hart(fläche(2,2,(u,w)=>schale(s*f+(u-.5)*.05,yS(f)-.0022+w*.0044,.0061)),'#0b0c0a')}}}
 if(o.helmzeug=='schutzbrille'){// Schutzbrille, hochgeschoben und mit breitem Band um den Helm
  const y0=.2010,hh=.0245,W=.66,kante=(a)=>1/(Math.abs(Math.cos(a))**3.4+Math.abs(Math.sin(a))**3.4)**(1/3.4),ort=(a,r,h)=>{const k=kante(a),x=Math.cos(a)*k*r,y=Math.sin(a)*k*r;return schale(x*W,y0+y*hh-.0075*gs(x,.16)*st(0,-1,y)*-1,h)};
  hart(fläche(56,7,(u,w)=>{const a=u*2*PI;return ort(a,1.02-.24*w,[.0010,.0105,.0150,.0162,.0160,.0140,.0105,.0100][Math.round(w*7)])},1),'#26282a');
  rein(rahmenM,eins(fläche(40,6,(u,w)=>ort(u*2*PI,.80*(1-w)+.001,.0112+.0034*w),1),'#3a2f22'),'kopf');
  stoff(fläche(60,4,(u,w)=>{const f=W*.98+u*(2*PI-2*W*.98),a=Math.min(f,2*PI-f);return schale(f,y0-.022*st(.7,2.4,a)-.0125+w*.025,.0040+.0016*Math.sin(w*PI)**.5)}),'#1f211d',{t:'bund',k:.06});
  for(const s of[-1,1]){const p=schale(s*(W+.02),y0,.0085);hart(klotz(p[0],p[1],p[2],.020,.027,.008,s*(W+.02)),'#303235')}}
 if(o.flagge){const[a,b,k]=o.flagge;for(const s of[1])stoff(fläche(10,8,(u,w)=>schale(s*(1.32+u*.34),.1835+w*.0205,.0032)),'#fff',{t:'tuch',f:(x,y)=>y>.1835+(k?.0137:.0104)?a:y>.1835+(k?.0068:0)?b:k})}
 // Trageriemen: vorn und hinten je einer, unter dem Ohr am Schieber zusammen, Kinnschale
 const ab=o.bart?.0030+.0030*(o.bartl||1):.0014,auf=(y,a,h=0)=>{const p=punkt(y,a,q),l=Math.hypot(p[0],p[2])||1;return V3(p[0]*(1+(ab+h)/l),y-(ab+h)*.9*(1-st(.0,.02,y)),p[2]*(1+(ab+h)/l))},GU='#2c3022';
 for(const s of[-1,1]){const kn=auf(.052,s*1.36,.0016),band=(L,b=.0072)=>stoff(profil(L,(i,p)=>{const t=L[Math.min(L.length-1,i+1)].clone().sub(L[Math.max(0,i-1)]);return V3(p.x,0,p.z+.01).cross(t)},b,.0011,{n:8,e:5}),GU,{t:'bund'});
  const v0=schale(s*.98,saumY(.98)+.004,-.0070),h0=schale(s*2.25,saumY(2.25)+.004,-.0070);
  band(bogen([V3(...v0),auf(.118,s*1.13,.0012),auf(.085,s*1.24,.0012),kn],16));band(bogen([V3(...h0),V3(...h0).lerp(kn,.45).multiply(V3(1.02,1,1)),auf(.066,s*1.72,.0022),kn],16));
  band(bogen([kn,auf(.036,s*1.20,.0010),auf(.022,s*1.00,.0010),auf(.0135,s*.70,.0012)],14),.0068);
  const w=Math.atan2(kn.x,kn.z);hart(klotz(kn.x*1.015,kn.y,kn.z*1.015,.0200,.0170,.0048,w),'#1a1b18');for(const d of[-.0036,.0036])hart(klotz(kn.x*1.045,kn.y+d,kn.z*1.045,.0150,.0024,.0022,w),'#34362f');
  const u=auf(.027,s*1.09,.0030);hart(klotz(u.x,u.y,u.z,.0130,.0125,.0036,Math.atan2(u.x,u.z)),'#1a1b18')}
 // Kinnschale: gepolstert, unter dem Kinn herum
 stoff(fläche(20,10,(u,w)=>{const a=(u-.5)*1.62,v=w,rand=Math.max(st(.80,1,Math.abs(u*2-1)),st(.78,1,Math.abs(v*2-1))),y=.0015+v*.0255*(1-.30*Math.abs(u*2-1)**2),p=auf(y,a,.0044-.0040*rand);if(v<.12){p.z-=.004*(1-v/.12);p.y-=.0012}return[p.x,p.y,p.z]}),'#25281c',{t:'tuch',k:.1})}

// ---------- Schutzhelm für Bau und Forst ----------
export function schutzhelm({q,punkt,farbe,o,rein}){const c=C(farbe),dk=c.clone().multiplyScalar(.72),YH=.150,TH=.2545,ax=.0985,az=.1190,zm=-.0075,rand=f=>{const a=Math.abs(((f%(2*PI))+3*PI)%(2*PI)-PI);return .1515-.0035*st(.9,1.7,a)-.010*st(1.9,PI,a)};
 // Schale mit drei Längsrippen und Regenrinne über den Schläfen
 const P=(f,y,h=0)=>{const k=clamp((y-YH)/(TH-YH),0,1),R=Math.sqrt(Math.max(0,1-k**2.15)),sx=Math.sin(f),cz=Math.cos(f),x=sx*ax*R,z=cz*az*R,ny=1.1*k**1.15/(Math.max(.12,R)*(TH-YH)),nx=sx/ax,nz=cz/az,l=Math.hypot(nx,ny,nz)||1;let r=h;if(h>=0&&k>.10){const e=st(.10,.32,k);r+=e*(.0030*st(.0115,.0085,Math.abs(x))+.0022*st(.0060,.0032,Math.abs(Math.abs(x)-.0255)))*st(-.098,-.070,z)*st(.112,.086,z)}return[x+nx/l*r,y+ny/l*r,z+nz/l*r+zm]};
 rein(M.glattn,eins(fläche(72,26,(u,w)=>{const f=u*2*PI,yb=rand(f);return P(f,yb+(TH-yb)*Math.sin(w*PI/2),0)},1),c),'kopf');
 // Schirm vorn, umlaufende Krempe
 const kr=f=>{const a=Math.min(f,2*PI-f);return .0050+.0300*Math.max(0,Math.cos(Math.min(PI/2,a*1.12)))**1.25+.0035*st(2.2,PI,a)};
 rein(M.glattn,eins(fläche(72,6,(u,w)=>{const f=u*2*PI,p=P(f,rand(f)+.0010,0),b=kr(f)*w,a=Math.min(f,2*PI-f),l=Math.hypot(Math.sin(f),Math.cos(f));return[p[0]+Math.sin(f)*b,p[1]+.0010-b*.24-.0012*w*w+.0006*Math.sin(w*PI),p[2]+Math.cos(f)*b]},1),c),'kopf');
 {const L=[];for(let i=0;i<72;i++){const f=i/72*2*PI,p=P(f,rand(f)+.0010,0),b=kr(f);L.push(V3(p[0]+Math.sin(f)*b,p[1]-.0010-b*.24,p[2]+Math.cos(f)*b))}rein(M.glattn,eins(profil(L,()=>V3(0,1,0),.0024,.0014,{zu:1,n:8,e:2.4}),dk),'kopf')}
 rein(M.glatt,eins(fläche(72,4,(u,w)=>{const f=-u*2*PI,F=((f%(2*PI))+2*PI)%(2*PI),p=P(F,rand(F)+.0010,0),b=kr(F)*(w);return[p[0]+Math.sin(F)*b,p[1]-.0012-b*.24,p[2]+Math.cos(F)*b]},1),dk),'kopf');
 // Innen: Tragekörbchen mit Schweißband
 rein(M.glatt,eins(fläche(40,8,(u,w)=>{const f=-u*2*PI;return P(f,rand(f)+(TH-.010-rand(f))*w,-.0040)},1),dk.clone().multiplyScalar(.6)),'kopf');
 {const L=[];for(let i=0;i<44;i++){const f=i/44*2*PI,p=punkt(.1530,f>PI?f-2*PI:f,q),l=Math.hypot(p[0],p[2]);L.push(V3(p[0]*(1+.0045/l),.1530,p[2]*(1+.0045/l)))}rein(M.glatt,eins(profil(L,()=>V3(0,1,0),.0095,.0014,{zu:1,n:8,e:4}),'#22252a'),'kopf')}
 // Seitliche Aufnahme für Gehörschutz, Lüftungsschlitze, Schild vorn
 for(const s of[-1,1]){const p=P(s*1.45,.1600,.0010);rein(M.glattn,eins(klotz(p[0],p[1],p[2],.026,.0135,.0062,s*1.45),dk),'kopf');const e=P(s*1.45,.1600,.0042);rein(M.glatt,eins(klotz(e[0],e[1],e[2],.0155,.0052,.0026,s*1.45),'#121314'),'kopf');for(let i=0;i<3;i++){const L=[];for(let k=0;k<=6;k++)L.push(V3(...P(s*(1.05+i*.30)+s*k*.022,.2020+k*.0012,.0004)));rein(M.glatt,eins(profil(L,()=>V3(0,1,0),.0021,.0008,{n:8,e:2.4}),'#15171a'),'kopf')}}
 rein(M.glatt,eins(fläche(10,6,(u,w)=>{const a=(u-.5)*2,v=(w-.5)*2;return P(a*.17,.1790+v*.0105,.0020-.0016*Math.max(st(.86,1,Math.abs(a)),st(.80,1,Math.abs(v))))}),'#e9e6dc'),'kopf');
 rein(M.glatt,eins(fläche(8,2,(u,w)=>P((u-.5)*.22,.1815+(w-.5)*.0040,.0024)),'#3b5a3a'),'kopf');rein(M.glatt,eins(fläche(8,2,(u,w)=>P((u-.5)*.16,.1745+(w-.5)*.0026,.0024)),'#6a6c66'),'kopf');
 // Kinnriemen: vor dem Ohr eng an Wange und Kiefer, in einem Stück unter dem Kinn durch, seitlich eine Schnalle
 const ab=o.bart?.0035+.0035*(o.bartl||1):.0016,seite=s=>[[.150,1.34],[.120,1.30],[.090,1.24],[.060,1.16],[.038,1.08],[.021,1.02],[.010,.98],[.004,.92]].map(([y,a])=>{const p=punkt(y,a,q),l=Math.hypot(p[0],p[2]),u=1-st(.002,.03,y);return[s*(Math.abs(p[0])*(1+ab/l)+.0010),y-(ab+.0008)*u,p[2]+ab*.6*(1-u)]}).concat([[s*.0105,.0006-ab,.0445]]),K=bogen([...seite(1),[0,-.0010-ab,.0465],...seite(-1).reverse()],48);
 rein(stoffM,zeug(profil(K,(i,p)=>{const t=K[Math.min(48,i+1)].clone().sub(K[Math.max(0,i-1)]);return V3(p.x,Math.min(0,p.y-.02),p.z*.4+.004).cross(t)},.0050,.0010,{n:8,e:4}),'#1d1f22',{t:'bund',c:[0,0]}),'kopf');
 {const p=seite(1)[4],w=Math.atan2(p[0],p[2]);rein(hornM,eins(klotz(p[0]*1.02,p[1],p[2]*1.02,.0135,.0150,.0040,w),'#2b2d30'),'kopf')}}
