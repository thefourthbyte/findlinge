// Fünf Arten zu steuern. Tastatur geht immer nebenher.
import {$,el} from './oberflaeche.js';import {OPT} from './stand.js';
export const STICK={an:false,x:0,z:0,ren:true},PFAD=[];PFAD.dann=null;PFAD.ren=false;PFAD.fest=0;
export const STEUER=[
 {n:'Freier Daumen',k:'Finger irgendwo auflegen und ziehen. Weit ziehen heißt rennen. Eine Taste erscheint nur, wenn es etwas zu tun gibt.'},
 {n:'Antippen',k:'Auf den Boden tippen, um hinzugehen. Auf Leute, Tiere und Türen tippen, um sie anzusprechen. Finger liegen lassen: hinterherlaufen.'},
 {n:'Kreuz im Bild',k:'Steuerkreuz, A und B wie bisher, aber durchsichtig über der Landschaft.'},
 {n:'Eine Hand',k:'Alles unten rechts in Daumenreichweite: kleiner Knüppel, darüber die Taste.'},
 {n:'Querformat',k:'Bild wie im Kino, auch bei gesperrter Drehung. Links laufen, rechts handeln.'}];
const R=46;let fin=null;
export function steuerung({frei,tipp,tu,menü,karte,runter,hoch}){
 const sc=$('sc'),st=$('stick'),kn=$('knauf'),art=()=>OPT.steuer|0;
 const zeig=(x,y)=>{st.hidden=false;st.style.left=x+'px';st.style.top=y+'px';kn.style.transform='translate(-50%,-50%)'};
 const los=()=>{fin=null;STICK.an=false;STICK.x=STICK.z=0;if(art()!=3)st.hidden=true;else kn.style.transform='translate(-50%,-50%)'};
 const dreh=()=>document.body.classList.contains('quer'),punkt=(cx,cy)=>{const r=sc.getBoundingClientRect(),g={width:sc.clientWidth,height:sc.clientHeight};return dreh()?[cy-r.top,r.right-cx,g]:[cx-r.left,cy-r.top,g]},lage=e=>punkt(e.clientX,e.clientY);
 const bewege=(x,y)=>{let dx=x-fin.x,dy=y-fin.y;const d=Math.hypot(dx,dy);if(d>8)fin.zieht=1;if(!fin.zieht)return;const m=Math.min(1,d/R);if(d>R){ // Mittelpunkt wandert mit, damit der Daumen nie am Anschlag klebt
   if(d>R*1.35&&art()!=3){const u=d-R*1.35;fin.x+=dx/d*u;fin.y+=dy/d*u;st.style.left=fin.x+'px';st.style.top=fin.y+'px'}dx*=R/d;dy*=R/d}
  STICK.an=m>.16;STICK.x=dx/R;STICK.z=dy/R;kn.style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;st.classList.toggle('ren',m>.93)};
 sc.addEventListener('pointerdown',e=>{if(!frei()||fin||e.target.closest('#hinw,#ecke,#pad,.op,#txt'))return;const[x,y,r]=lage(e),a=art();
  fin={id:e.pointerId,x,y,x0:x,y0:y,t:performance.now(),cx:e.clientX,cy:e.clientY};
  if(a==1){tipp(x,y,r,false);fin.wdh=setInterval(()=>{if(fin&&frei()&&performance.now()-fin.t>260)tipp(fin.mx??x,fin.my??y,r,true)},160);return}
  if(a==2){fin=null;return}
  if(a==3){const[X,Y]=[parseFloat(st.style.left),parseFloat(st.style.top)];fin.x=X;fin.y=Y;if(Math.hypot(x-X,y-Y)>90){fin.nurtipp=1}else{fin.zieht=1;bewege(x,y)}return}
  if(a==4&&r.width>r.height&&x>r.width*.62)fin.nurtipp=1;else zeig(x,y)});
 addEventListener('pointermove',e=>{if(!fin||e.pointerId!=fin.id)return;const[x,y]=lage(e);if(art()==1){fin.mx=x;fin.my=y;return}if(!fin.nurtipp)bewege(x,y)});
 const ende=e=>{if(!fin||e.pointerId!=fin.id)return;const f=fin,[x,y,r]=lage(e);clearInterval(f.wdh);if(art()==1&&performance.now()-f.t>420){PFAD.length=0;PFAD.dann=null}los();if(e.type=='pointerup'&&art()!=1&&!f.zieht&&performance.now()-f.t<300&&frei())tipp(x,y,r,false,true)};
 for(const n of['pointerup','pointercancel'])addEventListener(n,ende);
 $('hinw').addEventListener('click',e=>{e.stopPropagation();tu()});$('zuk').addEventListener('click',karte);$('zum').addEventListener('click',menü);
 const stell=()=>{const ap=document.getElementById('app');ap.style.setProperty('--H',ap.clientHeight+'px');ap.style.setProperty('--B',ap.clientWidth+'px');document.body.dataset.steuer=art();document.body.classList.toggle('quer',(art()==4||art()==2)&&document.getElementById('app').clientWidth<document.getElementById('app').clientHeight);if(art()==3){zeig(sc.clientWidth-84,sc.clientHeight-92)}else if(!fin)st.hidden=true};stell();addEventListener('resize',stell);
 // Verdeckt ein Gespräch die Steuerung, tritt sie zurück
 return{stell,dialog(an){if(document.body.classList.contains('dialog')!=an){document.body.classList.toggle('dialog',an);if(an&&fin){clearInterval(fin.wdh);los()}}}}}
// Kürzester Weg auf halbem Raster
export function weg(geht,x0,z0,x1,z1,W,H){const s=.5,nx=Math.ceil(W/s)+1,nz=Math.ceil(H/s)+4,i=(a,b)=>b*nx+a,A=Math.round(x0/s),B=Math.round(z0/s),C=Math.round(Math.min(W,Math.max(0,x1))/s),D=Math.round(Math.min(H+.9,Math.max(0,z1))/s);
 const g=new Float32Array(nx*nz).fill(1e9),v=new Int32Array(nx*nz).fill(-1),ok=new Int8Array(nx*nz),frei=(a,b)=>{const k=i(a,b);if(!ok[k])ok[k]=geht(a*s,b*s)?1:-1;return ok[k]>0},h=(a,b)=>Math.hypot(a-C,b-D);let H1=[[h(A,B),A,B]];g[i(A,B)]=0;let best=[h(A,B),A,B],n=0;
 const rein=e=>{H1.push(e);let c=H1.length-1;while(c>0){const p=(c-1)>>1;if(H1[p][0]<=H1[c][0])break;[H1[p],H1[c]]=[H1[c],H1[p]];c=p}},raus=()=>{const t=H1[0],l=H1.pop();if(H1.length){H1[0]=l;let c=0;while(true){let m=c;for(const q of[2*c+1,2*c+2])if(q<H1.length&&H1[q][0]<H1[m][0])m=q;if(m==c)break;[H1[m],H1[c]]=[H1[c],H1[m]];c=m}}return t};
 while(H1.length&&n++<7000){const[,a,b]=raus(),q=h(a,b);if(q<best[0])best=[q,a,b];if(q<.6)break;for(let x=-1;x<2;x++)for(let z=-1;z<2;z++){if(!x&&!z)continue;const X=a+x,Z=b+z;if(X<0||Z<0||X>=nx||Z>=nz||!frei(X,Z)||x&&z&&(!frei(a+x,b)||!frei(a,b+z)))continue;const w=g[i(a,b)]+(x&&z?1.414:1);if(w<g[i(X,Z)]-1e-4){g[i(X,Z)]=w;v[i(X,Z)]=i(a,b);rein([w+h(X,Z),X,Z])}}}
 const P=[];let k=i(best[1],best[2]);while(k>=0&&P.length<400){P.unshift([(k%nx)*s,Math.floor(k/nx)*s]);k=v[k]}P.shift();return P}
