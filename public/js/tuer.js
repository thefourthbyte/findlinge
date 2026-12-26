// Die Tür in Innenräumen: Zarge, Blatt mit Scharnier und Klinke, dahinter ein Stück Draußen oder ein Flur.
// Sichtbar ist sie nur, wenn die Kamera im Raum steht; von vorn ist die Wand offen wie bei einer Bühne.
import {T,C,dunkel,paint as P,box,mesh,M} from './kern.js';import {fase,H as HH} from './moebel.js';import {st,nimm,rohr} from './szenendinge.js';
const PI=Math.PI,B=.98,HO=2.1;
const FLUR=new Set(['robin','lea','yildiz','platte','klinik','werk','landtag','hotel']),GLAS=new Set(['konsum','laden','nahkauf','apotheke','tierladen','hofladen']),HELL=new Set(['klinik','werk','platte','amt','nahkauf','apotheke']);
const farbe={praxis:'#5a4632',gasthof:'#5a3520',rathaus:'#6a4c30',hotel:'#4a2a22',robin:'#8a7a62',lea:'#c9c2ae',yildiz:'#7a5c40',konsum:'#6a3428',laden:'#4f6a52',hofladen:'#6a4c30',tierladen:'#4a5a48',kirche:'#4a3424',landtag:'#6a4a32'};
// Was hinter der Tür liegt: weich gemalt, ohne Einzelheiten
function dahinter(id,zeit,bg){const c=document.createElement('canvas');c.width=192;c.height=320;const g=c.getContext('2d'),flur=FLUR.has(id),hex=(q,f=1)=>'#'+C(q).multiplyScalar(f).getHexString();if(flur){const w=id=='werk'?'#7d8c90':id=='klinik'?'#c4d2cc':id=='landtag'?'#b8ab90':'#b3a688',v=g.createLinearGradient(0,0,0,320);v.addColorStop(0,hex(w,.62));v.addColorStop(.7,hex(w,.8));v.addColorStop(.71,hex(w,.42));v.addColorStop(1,hex(w,.3));g.fillStyle=v;g.fillRect(0,0,192,320);g.fillStyle=hex(w,.5);g.fillRect(0,205,192,6);g.filter='blur(3px)';g.fillStyle=hex(w,.36);g.fillRect(112,64,52,162);g.fillStyle='rgba(255,236,196,.5)';g.fillRect(24,16,60,8);g.filter='none'}
 else{const N=zeit==3,v=g.createLinearGradient(0,0,0,320),h=hex(bg,N?1.1:1.15);v.addColorStop(0,hex(bg,N?.55:1));v.addColorStop(.6,h);v.addColorStop(.68,hex(bg,N?.5:.62));v.addColorStop(1,hex(bg,N?.26:.42));g.fillStyle=v;g.fillRect(0,0,192,320);g.filter='blur(4px)';g.fillStyle=hex(bg,N?.34:.6);g.beginPath();g.moveTo(-10,214);for(const[x,y]of[[-10,130],[22,96],[58,132],[58,150],[92,150],[92,118],[120,92],[152,120],[152,146],[202,140],[202,214]])g.lineTo(x,y);g.fill();if(N){for(const[x,y,r]of[[34,160,30],[128,150,26]]){const q=g.createRadialGradient(x,y,1,x,y,r);q.addColorStop(0,'rgba(255,196,110,.85)');q.addColorStop(.25,'rgba(255,170,80,.3)');q.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}}g.filter='none'}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
export function türbau(id,d,zeit,bg){const g=new T.Group(),F=farbe[id]||(HELL.has(id)?'#c9cfc8':'#5a4632'),hell=HELL.has(id),za=dunkel(hell?'#aeb6b0':F,hell?1:.8),K=(L,m)=>mesh(L,M[m||(hell?'lack':'stein')]),me=st(hell?'#c9cdca':'#b08d4a',.32,{metalness:.8});
 // Zarge
 const Z=[];for(const s of[-1,1])Z.push(P(fase(.11,HO+.08,.2,s*(B/2+.05),(HO+.08)/2,.03,.012),za,.04));Z.push(P(fase(B+.21,.11,.2,0,HO+.055,.03,.012),za,.04));Z.push(P(fase(B+.04,.03,.26,0,.012,.05,.008),dunkel(za,.7),.04));g.add(K(Z));
 // Blatt, Drehpunkt links (von innen gesehen rechts), schwingt in den Raum
 const f=new T.Group();f.position.set(-B/2+.012,.012,.03);const b=B-.03,h=HO-.02,L=[],mitte=b/2;L.push(P(fase(b,h,.042,mitte,h/2,0,.008),F,.05));
 const Fül=(x,y,w,q,c)=>{for(const s of[-1,1]){L.push(P(fase(w,q,.012,x,y,s*.021,.006),dunkel(c,.8),.04));L.push(P(fase(w-.07,q-.07,.016,x,y,s*.024,.008),dunkel(c,1.12),.04))}};
 const glas=GLAS.has(id)||id=='amt';if(glas)Fül(mitte,.46,b-.24,.62,F);else if(hell)Fül(mitte,.24,b-.12,.3,F);else for(const s of[-1,1]){Fül(mitte+s*.215,.46,.34,.62,F);Fül(mitte+s*.215,1.42,.34,1.0,F)}
 f.add(K(L));if(glas){const m=new T.MeshStandardMaterial({color:zeit==3?'#1c2a38':'#b9c8cc',roughness:.18,metalness:.1,emissive:zeit==3?'#0a1420':'#8a9aa0',emissiveIntensity:zeit==3?.5:.25});nimm(f,new T.BoxGeometry(b-.26,1.02,.046),m,mitte,1.42,0);const S=[];for(const y of[1.42])S.push(P(fase(b-.24,.03,.052,mitte,y,0,.004),F,.04));S.push(P(fase(.03,1.04,.052,mitte,1.42,0,.004),F,.04));f.add(K(S))}
 if(id=='klinik'||id=='werk'){const m=st('#2a3a44',.15,{metalness:.2,emissive:'#6a8088',emissiveIntensity:.35});nimm(f,new T.BoxGeometry(.26,.5,.046),m,mitte+.12,1.5,0);nimm(f,new T.BoxGeometry(b-.06,.28,.046),st('#9aa2a4',.35,{metalness:.7}),mitte,.17,0)}
 // Klinke mit Schild auf beiden Seiten
 for(const s of[-1,1]){nimm(f,fase(.045,.2,.008,0,0,0,.004),me,b-.075,1.03,s*.025);nimm(f,rohr([[0,0,0],[0,0,s*.035],[-.012,0,s*.05],[-.05,0,s*.054],[-.115,0,s*.052]],.0095,18,8),me,b-.075,1.06,s*.02)}
 for(const y of[.3,1.8])nimm(f,new T.CylinderGeometry(.011,.011,.1,10),me,.0,y,-.026);
 g.add(f);
 // Draußen: Stufe, Pflaster, gemalter Grund
 const nb=new T.Group(),flur=FLUR.has(id),bo=flur?dunkel(d.boden2||'#8a8478',.8):'#6a675f';nb.add(mesh([P(box(2.6,.06,2.6,0,-.035,1.5),bo,.12)],M.weltn));const W=new T.Mesh(new T.PlaneGeometry(4.4,3.7).rotateY(PI),new T.MeshBasicMaterial({map:dahinter(id,zeit,bg),fog:false,toneMapped:true}));W.position.set(0,1.45,2.75);nb.add(W);g.add(nb);
 g.traverse(o=>{if(o.isMesh)o.userData.tür=1});g.userData={flügel:f,auf:0,griff:[b-.138,1.06,-.072]};return g}
export const TÜRB=B+.2,TÜRH=HO+.1;
