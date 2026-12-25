// Vorspann: Ein gemaltes Wolfsauge schläft, bis man tippt. Es öffnet sich, der Blick fällt in die Pupille, darin liegt das Startbild.
// Am Ende lösen sich die Pinselstriche einzeln von der echten Szene. Bilder: bild/vorspann.bin (Kopf mit Zeiten, dann die Bilder)
const glatt=x=>{x=Math.min(1,Math.max(0,x));return x*x*x*(x*(x*6-15)+10)},$=id=>document.getElementById(id);
const W=1688,H=780,PX=884,PY=384,ZE=12.5,AB=.9,SCHLUSS=5.42;
// Kamera der Malerei: Vergrößerung und Mitte zur Zeit t, damit zwischen den gemalten Bildern weich weitergefahren wird
const lage=t=>{const zz=glatt((t-3)/2.4);return[ZE**zz*(1+.03*Math.min(1,Math.max(0,t/3))),W/2*(1-zz)+PX*zz,H/2*(1-zz)+PY*zz]};
const cv=$('vor'),hin=$('vorh');const unter=new Set();let B=null,K=null,bilder=[],karte=null,maske=null;
export const VOR={deckt:!!cv,
 weg(){this.deckt=false;cv?.remove();hin?.remove();$('vorg')?.remove()},
 laden:cv&&!window.HALT&&!window.VORSCHAU?fetch(new URL('../bild/vorspann.bin',import.meta.url)).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(async b=>{const n=new DataView(b).getUint32(0,true);K=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;B=K.n.map(l=>{const x=new Blob([new Uint8Array(b,o,l)],{type:'image/webp'});o+=l;return x});
  const k=await bild(B.length-1),c=document.createElement('canvas');c.width=W/2;c.height=H/2;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(k,0,0,W/2,H/2);const d=g.getImageData(0,0,W/2,H/2);karte=new Uint8Array(W*H/4);for(let i=0;i<karte.length;i++)karte[i]=d.data[i*4];maske={c,g,d};await Promise.all([0,1,2,3,4,5].map(hole))}).catch(e=>{B=null}):Promise.resolve(),
 // ton: Musik, an: Ton gewünscht, aufdecken: Startbild stellt seine Kamera auf den Anfang
 async los({ton,an,aufdecken}){
  const ruhig=matchMedia('(prefers-reduced-motion:reduce)').matches;await Promise.race([this.laden,new Promise(r=>setTimeout(r,9000))]);
  if(!cv||!B||ruhig){this.deckt=false;aufdecken();ton.halt=0;if(cv){cv.style.transition=$('vorg').style.transition='opacity 1s';cv.style.opacity=$('vorg').style.opacity=0;hin.remove();await new Promise(r=>setTimeout(r,900));this.weg()}return}
  let start=0,ende=0;cv.width=Math.min(1270,Math.round(cv.clientWidth*Math.min(2,devicePixelRatio||1)));cv.height=Math.round(cv.width*cv.clientHeight/cv.clientWidth);const g=cv.getContext('2d');
  const mal=(n,t,a)=>{const q=bilder[n];if(!q||a<=0)return;const[z,mx,my]=lage(t),[zn,ax,ay]=lage(K.t[n]),s=Math.max(cv.width/W,cv.height/H),k=z/zn,x=W/2+(ax-mx)*z-W/2*k,y=H/2+(ay-my)*z-H/2*k;g.globalAlpha=a;g.drawImage(q,cv.width/2+(x-W/2)*s,cv.height/2+(y-H/2)*s,W*k*s,H*k*s);g.globalAlpha=1};
  // Schlafen: drei Fassungen des geschlossenen Auges im Wechsel, ein ruhiger Atem
  let t=0,vorher=performance.now(),zeit=0,weiter;const getippt=new Promise(ok=>weiter=ok),tipp=()=>{if(start&&t>1.4&&t<4.7&&!ende){ende=1;t=4.7;ton.sprung()}else weiter()};for(const n of['pointerup','touchend','click','keydown'])addEventListener(n,tipp,{passive:true});
  const raus=()=>{for(const n of['pointerup','touchend','click','keydown'])removeEventListener(n,tipp)};
  let los=0;const fertig=new Promise(ok=>{const lauf=now=>{const dt=Math.min(.06,(now-vorher)/1000);vorher=now;zeit+=dt;
    if(!start){g.setTransform(1,0,0,1,0,0);const n=Math.floor(zeit*3.2)%3,at=1+.012*Math.sin(zeit*1.5);g.translate(cv.width/2,cv.height/2);g.scale(at,at);g.translate(-cv.width/2,-cv.height/2);mal(n,K.t[2],1);g.setTransform(1,0,0,1,0,0);$('vorg')&&cv.classList.add('da');return requestAnimationFrame(lauf)}
    t+=dt;const T=Math.min(SCHLUSS,AB+t),L=K.t.length-1;let n=3;while(n<L&&K.t[n+1]<=T)n++;for(let i=n;i<Math.min(L+1,n+9);i++)hole(i);for(let i=3;i<n-1;i++)if(bilder[i]?.close){bilder[i].close();bilder[i]=null}
    let m=n;while(m>0&&!bilder[m])m--;g.clearRect(0,0,cv.width,cv.height);mal(m,T,1);if(m==n&&n<L)mal(n+1,T,((T-K.t[n])/(K.t[n+1]-K.t[n]))**1.5);
    const auf=(AB+t-5.32)/2.1;if(auf>-.25&&this.deckt){this.deckt=false;aufdecken()}
    if(auf>0){const D=maske.d.data,th=auf*(1+.12)*255-.12*255;for(let i=0;i<karte.length;i++){const v=(karte[i]*1.02-th)*(255/30);D[i*4+3]=v<0?0:v>255?255:v}maske.g.putImageData(maske.d,0,0);g.globalCompositeOperation='destination-in';const s=Math.max(cv.width/W,cv.height/H);g.drawImage(maske.c,cv.width/2-W/2*s,cv.height/2-H/2*s,W*s,H*s);g.globalCompositeOperation='source-over';if(!los&&auf>.55){los=1;ok()}}
    if(auf>=1.08){raus();for(const b of bilder)b?.close?.();bilder=[];this.weg();return}requestAnimationFrame(lauf)};requestAnimationFrame(lauf)});
  setTimeout(()=>{$('vorg')?.remove()},700);
  // Ton erlaubt der Browser erst nach einer Berührung. Ist er schon frei oder ausgeschaltet, geht es von selbst los
  if(an){ton.wach();await new Promise(r=>setTimeout(r,250));if(ton.c?.state!='running'){hin.classList.add('da');await getippt;ton.wach()}else await new Promise(r=>setTimeout(r,900))}else await new Promise(r=>setTimeout(r,1300));
  hin?.classList.remove('da');
  if(an){const bis=performance.now()+1500;await Promise.race([ton.vl,new Promise(r=>setTimeout(r,1500))]);while(ton.c&&ton.c.state!='running'&&performance.now()<bis)await new Promise(r=>setTimeout(r,30));ton.vorspann()}
  start=1;setTimeout(()=>{ton.halt=0},4000);await fertig}};
async function hole(i){if(bilder[i]||unter.has(i)||!B?.[i]||i>=K.t.length)return;unter.add(i);try{bilder[i]=await bild(i)}catch(e){}unter.delete(i)}
async function bild(i){if(window.createImageBitmap)try{return await createImageBitmap(B[i])}catch(e){}const q=new Image();q.src=URL.createObjectURL(B[i]);await q.decode();return q}
