// Landeswappen von Sachsen und Brandenburg, frei nach den amtlichen Beschreibungen gezeichnet:
// Sachsen: neunmal von Schwarz und Gold geteilt, darüber ein schrägrechter grüner Rautenkranz.
// Brandenburg: auf Weiß ein nach rechts (vom Betrachter aus links) blickender roter Adler, golden bewehrt, goldene Kleestängel auf den Flügeln.
import {T} from './kern.js';
const S='#101010',ROT='#cf1f24',GOLD='#f2c718',GRUEN='#12803f',WEISS='#f7f5ef';
const schild=(g,w,h)=>{const m=h-w*.56;g.beginPath();g.moveTo(4,4);g.lineTo(w-4,4);g.lineTo(w-4,m);g.bezierCurveTo(w-4,h*.86,w*.74,h-4,w/2,h-4);g.bezierCurveTo(w*.26,h-4,4,h*.86,4,m);g.closePath()};
// Weicher Zug durch Punkte
const zug=(g,P,zu)=>{g.beginPath();const n=P.length;if(zu){const a=P[n-1],b=P[0];g.moveTo((a[0]+b[0])/2,(a[1]+b[1])/2);for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2)}g.closePath()}else{g.moveTo(...P[0]);for(let i=1;i<n-1;i++){const p=P[i],q=P[i+1],e=i==n-2;g.quadraticCurveTo(p[0],p[1],e?q[0]:(p[0]+q[0])/2,e?q[1]:(p[1]+q[1])/2)}}};
const strich=(g,P,b,c,r=5)=>{g.lineCap='round';g.lineJoin='round';zug(g,P);g.strokeStyle=S;g.lineWidth=b+2*r;g.stroke();zug(g,P);g.strokeStyle=c;g.lineWidth=b;g.stroke()};
const flaeche=(g,P,c,r=5)=>{zug(g,P,1);g.lineJoin='round';g.strokeStyle=S;g.lineWidth=2*r;g.stroke();g.fillStyle=c;g.fill()};
// Feder: von der Wurzel a zur Spitze b, an der dicksten Stelle w breit
const feder=(g,a,b,w,c=ROT,kiel=1)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y),u=[x/l,y/l],n=[-u[1],u[0]],p=(t,s)=>[a[0]+x*t+n[0]*s*w/2,a[1]+y*t+n[1]*s*w/2];g.beginPath();g.moveTo(...p(0,.7));g.bezierCurveTo(...p(.35,1.05),...p(.8,1.1),...b);g.bezierCurveTo(...p(.8,-.95),...p(.35,-1.05),...p(0,-.7));g.closePath();g.lineJoin='round';g.strokeStyle=S;g.lineWidth=9;g.stroke();g.fillStyle=c;g.fill();if(kiel){g.beginPath();g.moveTo(...p(.34,0));g.lineTo(...p(.8,.05));g.strokeStyle=S;g.lineWidth=3;g.stroke()}};
function adler(g){
 const fluegel=()=>{// rechter Flügel in Betrachterrichtung, der linke wird gespiegelt
  for(const[a,b,w]of[[[322,215],[322,322],30],[[352,212],[395,385],44],[[372,190],[469,378],48],[[390,165],[487,254],46],[[392,128],[483,162],48],[[384,92],[484,84],48],[[372,60],[459,28],50]])feder(g,a,b,w);
  for(let i=0;i<8;i++){const t=i/7,q=1-t,x=q*q*306+2*q*t*396+t*t*398,y=q*q*206+2*q*t*206+t*t*96;feder(g,[x,y],[x+16+t*22,y+38-t*30],21,ROT,0)}
  strich(g,[[300,192],[352,192],[388,160],[392,100],[382,58],[356,44],[338,62],[340,104],[332,136],[330,140]],15,ROT);
  strich(g,[[300,193],[346,190],[378,158],[380,112],[379,92]],22,ROT,4);
  strich(g,[[296,193],[344,190],[377,157],[379,112],[378,92]],8,GOLD,3);
  for(const[x,y]of[[367,83],[389,83],[378,69]]){g.beginPath();g.arc(x,y,8.5,0,7);g.strokeStyle=S;g.lineWidth=7;g.stroke();g.fillStyle=GOLD;g.fill()}g.beginPath();g.arc(378,81,6,0,7);g.fillStyle=GOLD;g.fill()};
 const fang=()=>{strich(g,[[306,372],[330,404],[352,432]],13,GOLD,4);for(const Q of[[[352,430],[378,412],[392,400]],[[352,432],[392,428],[430,432]],[[352,432],[384,446],[398,462]],[[350,430],[330,436],[318,446]]]){strich(g,Q,9,GOLD,4)}for(const[x,y,a]of[[396,396,-.6],[436,434,.3],[402,468,1.1],[313,450,2.4]]){g.beginPath();g.moveTo(x-6*Math.sin(a),y+6*Math.cos(a));g.lineTo(x+13*Math.cos(a),y+13*Math.sin(a));g.lineTo(x+6*Math.sin(a),y-6*Math.cos(a));g.fillStyle=S;g.fill()}
  feder(g,[284,318],[304,384],40,ROT,0)};
 const gespiegelt=f=>{f();g.save();g.translate(500,0);g.scale(-1,1);f();g.restore()};
 // Stoß: Mittelstamm mit eingerollten Enden
 gespiegelt(()=>{strich(g,[[256,372],[286,398],[322,410],[312,424],[292,414]],13,ROT,4);strich(g,[[256,418],[290,470],[346,474],[374,500],[366,530],[336,534]],17,ROT,5);strich(g,[[254,424],[270,480],[306,512],[330,522]],13,ROT,4)});
 feder(g,[250,330],[250,560],30,ROT,0);flaeche(g,[[250,520],[272,548],[262,560],[250,578],[238,560],[228,548]],ROT,4);
 gespiegelt(fang);gespiegelt(fluegel);
 // Rumpf, Hals, Kopf
 flaeche(g,[[206,168],[250,164],[294,168],[306,196],[296,262],[288,330],[264,366],[250,372],[236,366],[212,330],[204,262],[194,196]],ROT);
 flaeche(g,[[222,182],[214,160],[222,140],[216,124],[232,112],[238,92],[252,70],[242,44],[256,26],[284,22],[302,40],[306,76],[312,112],[300,142],[302,180],[262,196]],ROT);
 g.strokeStyle=S;g.lineWidth=3.5;for(const[y,n]of[[214,4],[246,4],[278,3],[308,3]])for(let i=0;i<n;i++){const x=250+(i-(n-1)/2)*22;g.beginPath();g.moveTo(x-10,y);g.quadraticCurveTo(x-8,y+17,x,y+18);g.quadraticCurveTo(x+8,y+17,x+10,y);g.stroke()}
 for(const[x,y]of[[270,92],[284,118],[262,132],[280,152],[250,160]]){g.beginPath();g.moveTo(x-7,y-8);g.quadraticCurveTo(x-4,y+6,x+3,y+10);g.stroke()}
 strich(g,[[250,74],[218,76],[186,88]],3.5,ROT,3);
 flaeche(g,[[258,40],[236,32],[214,38],[205,66],[214,60],[222,52],[250,54],[262,56]],GOLD,4);flaeche(g,[[262,54],[280,62],[280,82],[262,92],[234,90],[230,84],[252,82],[266,74]],GOLD,4);
 g.beginPath();g.ellipse(262,38,8,5,-.2,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=3;g.strokeStyle=S;g.stroke();g.beginPath();g.arc(260,38,3,0,7);g.fillStyle=S;g.fill();g.beginPath();g.moveTo(248,29);g.quadraticCurveTo(264,24,282,32);g.lineWidth=4;g.stroke()}
function kranz(g){
 g.save();g.translate(0,0);g.transform(.6547,.7559,.7559,-.6547,0,0);// u läuft mit dem Band nach unten rechts, v zeigt nach oben rechts
 const bl=(u,v,r,k)=>{for(let i=0;i<k;i++){const a=1.5708+i*6.2832/k;g.beginPath();g.ellipse(u+Math.cos(a)*r*.56,v+Math.sin(a)*r*.56,r*.50,r*.40,a,0,7);g.fill()}};
 for(const[c,p]of[[S,6],[GRUEN,0]]){g.fillStyle=g.strokeStyle=c;g.lineCap='round';
  for(let i=-1;i<5;i++){const u=122+i*148;// große Blüte, Stiel, zwei Bögen, kleines Kleeblatt
   g.lineWidth=13+2*p;g.beginPath();g.arc(u-36,33,25,-1.9,1.2);g.stroke();g.beginPath();g.arc(u+38,33,25,1.9,4.9);g.stroke();g.beginPath();g.moveTo(u,0);g.lineTo(u,44);g.stroke();g.beginPath();g.moveTo(u+74,0);g.lineTo(u+74,42);g.lineWidth=11+2*p;g.stroke();
   g.lineWidth=2*p;const n=5;for(let k=0;k<n;k++){const a=1.5708+k*6.2832/n;g.beginPath();g.ellipse(u+Math.cos(a)*21,66+Math.sin(a)*21,18,14,a,0,7);if(p)g.stroke();g.fill()}
   for(let k=0;k<3;k++){const a=1.5708+(k-1)*1.7;g.beginPath();g.arc(u+74+Math.cos(a)*12,49+Math.sin(a)*12,10,0,7);if(p)g.stroke();g.fill()}
   g.beginPath();g.moveTo(u-16,0);g.lineTo(u,20);g.lineTo(u+16,0);g.fill()}
  g.fillRect(-120,-36-p,1100,40+2*p)}
 g.strokeStyle=S;g.lineWidth=4.5;for(const v of[-23,-9]){g.beginPath();g.moveTo(-120,v);g.lineTo(980,v);g.stroke()}
 for(let i=-1;i<5;i++){const u=122+i*148;g.fillStyle=S;g.beginPath();g.arc(u,66,7.5,0,7);g.fill();g.fillStyle=GRUEN;g.beginPath();g.arc(u,66,3.2,0,7);g.fill();g.lineWidth=3.5;for(let k=0;k<5;k++){const a=1.5708+k*6.2832/5;g.beginPath();g.moveTo(u+Math.cos(a)*14,66+Math.sin(a)*14);g.lineTo(u+Math.cos(a)*30,66+Math.sin(a)*30);g.stroke()}}
 g.restore()}
const MASS={sachsen:[512,576],brandenburg:[500,597]},M={};
export const male=(n,g)=>{const[w,h]=MASS[n];g.save();schild(g,w,h);g.clip();if(n=='sachsen'){for(let i=0;i<10;i++){g.fillStyle=i%2?GOLD:S;g.fillRect(0,i*h/10,w,h/10+1)}kranz(g)}else{g.fillStyle=WEISS;g.fillRect(0,0,w,h);adler(g)}g.restore();schild(g,w,h);g.strokeStyle=S;g.lineWidth=8;g.stroke()};
// Fertiges Material und Verhältnis Höhe zu Breite
export const wappen=n=>{if(M[n])return M[n];const[w,h]=MASS[n],c=document.createElement('canvas');c.width=w;c.height=h;male(n,c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return M[n]={m:new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.92,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-12}),v:h/w}};
