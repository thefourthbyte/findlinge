// Handgriffe, die eine Figur nicht glaubhaft vormachen kann (nähen, verbinden, mikroskopieren), erscheinen als gemaltes Bild:
// dieselbe Mischung aus dunkler Malerei und Holzschnitt wie im Vorspann.
const B=1180,H=545,D={},lade=n=>D[n]||(D[n]=new Promise((ok,nein)=>{const i=new Image();i.onload=()=>(i.decode?i.decode():Promise.resolve()).then(()=>ok(i),()=>ok(i));i.onerror=()=>{delete D[n];nein(n)};i.src='bild/hand-'+n+'.webp'}));
const TEILE={naht:['naht0','naht1','nadel'],verband:['verband'],besteck:['besteck'],mikroskop:['mikroskop']};
// Mitte jedes Stichs im Bild
const ST=[[381,229],[451,220],[520,209],[591,207],[660,201],[726,183],[793,173]],weich=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
let cv=null,g=null,lauf=0,nr=0;
export const HAND={voll:0,an:0,
 vorab(){for(const n of Object.values(TEILE).flat())lade(n).catch(()=>{})},
 async zeig(art,{n=7,fx}={}){const N=++nr;cv||=document.getElementById('hand');if(!cv||!TEILE[art])return false;this.an=1;let T;try{T=await Promise.race([Promise.all(TEILE[art].map(lade)),new Promise((_,x)=>setTimeout(x,2500))])}catch{if(N==nr)this.an=0;return false}if(N!=nr)return false;
  g=cv.getContext('2d');cv.hidden=false;const t0=performance.now();let kl=-1,h1=null,m=null;if(art=='naht'){// Der genähte Teil mit weichem Rand
   h1=document.createElement('canvas');h1.width=580;h1.height=230;const q=h1.getContext('2d');q.drawImage(T[1],0,0);q.globalCompositeOperation='destination-in';for(const[a,b,c,d]of[[0,0,580,0],[0,0,0,230]]){const v=q.createLinearGradient(a,b,c,d);v.addColorStop(0,'#0000');v.addColorStop(.06,'#000');v.addColorStop(.94,'#000');v.addColorStop(1,'#0000');q.fillStyle=v;q.fillRect(0,0,580,230)}m=document.createElement('canvas');m.width=580;m.height=230}
  cancelAnimationFrame(lauf);const mal=now=>{if(N!=nr)return;const w=cv.clientWidth,h=cv.clientHeight,px=Math.min((devicePixelRatio||1)*(window.SK||1),2);if(cv.width!=Math.round(w*px)||cv.height!=Math.round(h*px)){cv.width=Math.round(w*px);cv.height=Math.round(h*px)}const t=(now-t0)/1000,s=Math.max(w/B,h/H)*(1.02+.05*Math.min(1,t/9))*px,fx_=590,fy=art=='naht'?215:240;
   g.setTransform(s,0,0,s,w*px/2-fx_*s,Math.min(0,h*px*(fy/H)-fy*s));g.imageSmoothingQuality='high';g.drawImage(T[0],0,0,B,H);
   if(art=='naht'){const d=.62,u=Math.min(n,Math.max(0,(t-.35)/d)),i=Math.min(n-1,Math.floor(u)),f=u-i,fertig=i+(f>.62?1:0);const X=k=>k<=0?300:k>=n?880:(ST[k-1][0]+ST[k][0])/2,gr=X(i)+(X(i+1)-X(i))*weich((f-.5)/.3);
    if(gr>302){const q=m.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,580,230);q.drawImage(h1,0,0);q.globalCompositeOperation='destination-in';const v=q.createLinearGradient(gr-300-14,0,gr-300+10,0);v.addColorStop(0,'#000');v.addColorStop(1,'#0000');q.fillStyle=v;q.fillRect(0,0,580,230);g.drawImage(m,300,60)}
    if(fertig>kl){if(kl>=0)fx?.();kl=fertig}
    // Die Nadel sticht ein, dreht durch und zieht den Faden nach
    const a=ST[i],v=ST[Math.max(0,i-1)],e=weich(Math.min(1,f/.32)),weg=weich((t-.35-n*d)/.9),x=v[0]+(a[0]-v[0])*e-590,y=v[1]+(a[1]-v[1])*e-210,hub=f<.32?-15*Math.sin(f/.32*3.1416):f<.6?7*Math.sin((f-.32)/.28*3.1416):-20*Math.sin((f-.6)/.4*3.1416);
    g.save();g.translate(590+x+weg*150,222+y+hub*(1-weg)-weg*190);g.rotate((f>.32&&f<.6?-.10*Math.sin((f-.32)/.28*3.1416):0)+weg*.12);g.globalAlpha=1-weg*weg;g.drawImage(T[2],110-320.6,-248.8);g.restore();g.globalAlpha=1}
   // Das Licht atmet ein wenig
   g.fillStyle=`rgba(4,8,10,${.05+.04*Math.sin(t*1.3)+.02*Math.sin(t*7.1)})`;g.fillRect(-60,-60,B+120,H+120);lauf=requestAnimationFrame(mal)};mal(t0);cv.classList.add('an');setTimeout(()=>{if(N==nr)this.voll=1},420);return true},
 weg(){if(!this.an)return;nr++;this.an=this.voll=0;if(!cv)return;cv.classList.remove('an');const N=nr;setTimeout(()=>{if(N==nr){cancelAnimationFrame(lauf);cv.hidden=true}},380)}};
