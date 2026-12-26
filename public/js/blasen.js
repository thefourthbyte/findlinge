// Sprechblasen und Erzählkästen: Form, Platz im Bild und Zeiger zu der Person, die spricht.
// haupt.js liefert über BLASE.wo(name) die Lage des Kopfes im Bild, über BLASE.köpfe() alle Gesichter, über BLASE.blick() die Bildmitte des Gezeigten
const NS='http://www.w3.org/2000/svg',$=i=>document.getElementById(i),grenz=(v,a,b)=>Math.max(a,Math.min(Math.max(a,b),v));
const FEST={'Falk Reuter':'#8fbbe0','Dr. Renate Voss':'#a9c9b4','Mira Kolasa':'#eba79d','Edda Nowak':'#c4b2e4',Toni:'#e0cf84',Robin:'#93d0c6',Juna:'#f0b4cd','Konstantin Reiß':'#c9ced2',Gabi:'#f2c9a0','Uwe Krahl':'#b6c587','Petra Hollmann':'#d9a5cf','Oberleutnant Demir':'#a9b8dc','Der Wassermann':'#7fd0d8','Die Mittagsfrau':'#f3e3a6'},REST=['#a5cbe8','#b9d6a4','#e8b3a8','#cdbce8','#e6d59a','#9ed3cc','#ecbcd3','#c7d0d4','#b7c7ea','#d8c3a5'];
const farbe=n=>FEST[n]||FEST[{Mira:'Mira Kolasa',Falk:'Falk Reuter','Dr. Voss':'Dr. Renate Voss',Jurij:'Jurij, Fischer'}[n]]||REST[[...n].reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,7)%REST.length];
// Umriss im Uhrzeigersinn, rechts unten abgeschnittene Ecke; z = {x,y,seite,b,w,zack,krumm} fügt an einer Kante den Zeiger ein
export function umriss(x,y,X,Y,z,C=13){let d='';const g=(a,b)=>d+=(d?' L':'M')+a.toFixed(1)+' '+b.toFixed(1);
 const zeig=(ex,ey,ux,uy)=>{const b=z.b,w=z.w??12,px=ex?b:z.seite=='rechts'?X:x,py=ey?b:z.seite=='unten'?Y:y,dx=z.x-px,dy=z.y-py,L=Math.hypot(dx,dy)||1;g(px-ex*w,py-ey*w);
  if(z.zack){const a=dx/L,c=dy/L,s=(-c)*ex+a*ey<0?-1:1,nx=-c*s,ny=a*s,q=Math.min(38,L*.42),p=(t,n)=>g(px+a*t+nx*n,py+c*t+ny*n);p(q,-17);p(q-4,-3);g(z.x,z.y);p(q+5,13);p(q+9,3);g(px+ex*w,py+ey*w)}
  else{const o=Math.min(22,L*.5),r=(z.x-px)*ex+(z.y-py)*ey<0?-1:1;d+=` Q${(px-ex*w+ux*o+ex*(r<0?0:3)).toFixed(1)} ${(py-ey*w+uy*o+ey*(r<0?0:3)).toFixed(1)} ${z.x.toFixed(1)} ${z.y.toFixed(1)} Q${(px+ex*w+ux*o*.75-ex*(r<0?3:10)).toFixed(1)} ${(py+ey*w+uy*o*.75-ey*(r<0?3:10)).toFixed(1)} ${(px+ex*w).toFixed(1)} ${(py+ey*w).toFixed(1)}`}};
 const s=z?.seite;g(x,y);if(s=='oben')zeig(1,0,0,-1);g(X,y);if(s=='rechts')zeig(0,1,1,0);g(X,Y-C);g(X-C,Y);if(s=='unten')zeig(-1,0,0,1);g(x,Y);if(s=='links')zeig(0,-1,-1,0);return d+' Z'}
const pfad=(svg,d,k)=>{let p=svg.firstChild;if(!p){p=document.createElementNS(NS,'path');svg.append(p)}p.setAttribute('d',d);svg.setAttribute('class',k)};
// Antwortfelder: gesprochene Antworten („…“) bekommen einen Zeiger, Handlungen nicht
export function platten(w){const L=[...w.querySelectorAll('.op')],li=w.querySelector('.liste');if(!L.length)return;const y0=Math.min(...L.map(e=>e.offsetTop)),ich=BLASE.wo?.('ich'),W=li.offsetWidth;for(const e of L){const b=e.offsetWidth,h=e.offsetHeight,rede=e.classList.contains('rede'),oben=e.offsetTop<=y0+2;let s=e.querySelector('svg');if(!s){s=document.createElementNS(NS,'svg');s.setAttribute('aria-hidden','true');e.prepend(s)}let z=null;
  if(rede){const m=e.offsetLeft+li.offsetLeft,zu=ich&&ich.da?grenz(ich.x-m,-30,b+30):b*.8,r=zu>b/2?1:-1,p=grenz(zu-r*26,30,b-34),h1=oben?30:9;z={seite:'oben',b:p,w:oben?13:8,x:p+r*(oben?20:9),y:-h1}}
  pfad(s,umriss(1,1,b-1,h-1,z,11),'')}}
const über=(a,b)=>Math.max(0,Math.min(a.X,b.X)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.Y,b.Y)-Math.max(a.y,b.y));
// Beim Spielstart macht der Schriftzug der Frage Platz: erst nach oben, und wo auch das nicht reicht, blendet er aus
export function titelplatz(y,H){const t=$('titel');if(!t||t.hidden)return;const h=t.offsetHeight+6,k=y==null||y>H*.16+h?'':y>H*.05+h?'hoch':'leer';t.classList.toggle('hoch',k=='hoch');t.classList.toggle('leer',k=='leer')}
export const BLASE={wo:null,köpfe:()=>[],blick:()=>null,kampf:()=>false,stück:null,
 // Neuer Text oder neue Frage: erst unsichtbar, der Platz ergibt sich beim nächsten Bild, wenn die Kamera steht
 an(e,art,name,s){const alt=this.stück;this.stück={e,art,name,s,neu:1,vor:alt?.name===name&&art!='erzählt'?alt.wahl:null};e.style.visibility='hidden';e.style.setProperty('--n',art=='ich'?'#e8a25a':name?farbe(name.replace(/, Telefon$/,'')):'#1d150c');clearTimeout(this.not);this.not=setTimeout(()=>{if(this.stück?.neu)this.tick()},140)},
 aus(){this.stück=null;const s=$('blz');if(s.firstChild)s.firstChild.setAttribute('d','')},
 tick(){const q=this.stück;if(!q)return;const u=$('unten'),W=u.clientWidth,H=u.clientHeight;if(!W||!H)return;const kasten=q.art=='erzählt'||q.art=='frage',z=kasten?null:this.wo?.(q.art=='ich'?'ich':q.name.replace(/, Telefon$/,''),q.art=='telefon')||null,da=z&&z.da;
  // Schnitt, Kopfwechsel oder ein Gesicht läuft unter die Blase: neu setzen
  if(!q.neu&&!q.halt){const sprung=!kasten&&(!!da!=!!q.da||da&&Math.hypot(z.x-q.x0,z.y-q.y0)>Math.max(46,z.r*.9)),sch=this.schnitt?.()!==q.sch||q.W!=W||q.H!=H;if(!sprung&&!sch){if(!kasten)this.male(q,z,W,H);return}}
  const n=q.neu;this.setz(q,z,W,H,kasten);q.neu=0;q.e.style.visibility='';if(q.liste?.isConnected)this.nach?.();if(n)for(const e of[q.e,$('blz')]){e.classList.remove('auftritt');void e.getBoundingClientRect();e.classList.add('auftritt')}},
 setz(q,z,W,H,kasten){const e=q.e,cs=getComputedStyle($('unten')),sl=parseFloat(cs.paddingLeft)||16,so=parseFloat(cs.paddingTop)||12,su=parseFloat(cs.paddingBottom)||14,L=sl,R=W-sl,O=so,n=q.s.length,da=z?.da,kampf=this.kampf();q.W=W;q.H=H;q.sch=this.schnitt?.();q.da=da;
  const li=q.liste&&q.liste.isConnected?q.liste:null,U=li?li.offsetTop-(li.querySelector('.rede')?34:9):H-su,B=[],mess=b=>{e.style.width=b+'px';const h=e.offsetHeight;let a=Math.max(120,b*.62),z=b;/* so schmal wie möglich, ohne dass eine Zeile dazukommt: keine einzelnen Wörter in der letzten Zeile */while(z-a>7){const m=(a+z)/2;e.style.width=m+'px';if(e.offsetHeight>h||e.scrollWidth>e.clientWidth)a=m;else z=m}return[Math.ceil(z),h]};
  // Mögliche Breiten: kurze Sätze schmal, lange breiter
  e.style.width='max-content';e.style.maxWidth=(kasten?520:380)+'px';const frei=Math.ceil(e.offsetWidth)+1;const wo_=kasten?(q.art=='frage'?[430,520,340]:n>150?[430,500]:[372,300,440]):q.art=='telefon'||n>120?(n>190?[410,470,540]:[350,410,470]):n>60?[318,270,380]:[290,230];for(const b of wo_){const v=mess(Math.min(b,frei,R-L));if(!B.some(a=>a[0]==v[0]))B.push(v)}
  const K=this.köpfe(),A=[];const bl=kasten?this.blick():null;let best=null;
  const kand=(b,h,x,y,k,m=0)=>{const x1=grenz(x,L,R-b),y1=grenz(y,O,U-h),r={x:x1,y:y1,X:x1+b,Y:y1+h};let c=m+(Math.abs(x1-x)+Math.abs(y1-y))*.002;for(const f of K){const g=f.r*1.2,G={x:f.x-g*.85,X:f.x+g*.85,y:f.y-g,Y:f.y+g};c+=(f.ich&&!f.sagt?16:26)*über(r,G)/(4*.85*g*g);const l={x:f.x-g*1.5,X:f.x+g*1.5,y:f.y+g,Y:H};c+=1.6*über(r,l)/(b*h)}
   if(bl){const g=bl.r,G={x:bl.x-g,X:bl.x+g,y:bl.y-g,Y:bl.y+g};c+=5*über(r,G)/(4*g*g)}
   c+=1.2*über(r,{x:R-250,X:R,y:0,Y:46})/(250*46);if(y1+h>U+1)c+=20;c+=Math.max(0,h-H*.42)*.011;if(da){const px=grenz(z.x,r.x,r.X),py=grenz(z.y,r.y,r.Y),d=Math.hypot(z.x-px,z.y-py)-z.r;c+=Math.max(0,d-70)*.012+(d<14?2.2:0)}if(q.vor&&q.vor[0]==k)c-=.7;if(!best||c<best.c)best={c,x:x1,y:y1,b,h,k}};
  for(const[b,h]of B){const eng=(b-B[0][0])/900+(b<B[0][0]?.25:0);
   if(kampf)kand(b,h,q.art=='frage'?L:(W-b)/2,U,'u',eng);
   else if(kasten&&document.body.classList.contains('titelan'))kand(b,h,L,U,'lu',eng);// Beim Spielstart steht die Frage direkt über den Antworten
   else if(kasten){kand(b,h,L,O,'lo',eng);kand(b,h,R-b,O+4,'ro',eng+.9);kand(b,h,L,U,'lu',eng+1.3);kand(b,h,R-b,U,'ru',eng+1.5)}
   else if(da){const g=z.r*1.25+34;for(const v of[.42,.15,.75]){kand(b,h,z.x+g,z.y-h*v,'r',eng+Math.abs(v-.42)*.5);kand(b,h,z.x-g-b,z.y-h*v,'l',eng+Math.abs(v-.42)*.5)}for(const v of[-.1,-.5,-.9]){kand(b,h,z.x+b*v,z.y-z.r*1.3-34-h,'o',eng+.5);kand(b,h,z.x+b*v,z.y+z.r*1.6+34,'u',eng+.7)}kand(b,h,z.x+g,z.y+z.r+10,'ru',eng+.4);kand(b,h,z.x-g-b,z.y+z.r+10,'lu',eng+.4);for(const[x,y]of[[L,O],[R-b,O],[L,U],[R-b,U]])kand(b,h,x,y,'e'+x+y,eng+1)}
   else kand(b,h,(W-b)/2,U-20,'u',eng)}
  q.wahl=[best.k];e.style.width=best.b+'px';e.style.maxWidth='';e.style.left=best.x+'px';e.style.top=best.y+'px';e.style.setProperty('--ax',da?grenz((z.x-best.x)/best.b*100,0,100)+'%':'50%');e.style.setProperty('--ay',da?grenz((z.y-best.y)/best.h*100,0,100)+'%':'100%');q.r={x:best.x,y:best.y,X:best.x+best.b,Y:best.y+best.h};if(da){q.x0=z.x;q.y0=z.y}if(kasten)this.leer();else this.male(q,z,W,H);if(q.art=='frage')titelplatz(best.y,H)},
 leer(){const s=$('blz');if(s.firstChild)s.firstChild.setAttribute('d','')},
 male(q,z,W,H){const r=q.r;if(!r)return;let t=null;if(z?.da){const tel=q.art=='telefon',mx=z.x,my=z.y+(tel?0:z.r*.34),l=mx<r.x?r.x-mx:mx>r.X?mx-r.X:0,o=my<r.y?r.y-my:my>r.Y?my-r.Y:0;if(l||o){const seite=l>=o?(mx<r.x?'links':'rechts'):my<r.y?'oben':'unten',quer=seite=='oben'||seite=='unten',w=tel?14:12,b=quer?grenz(mx+(mx<(r.x+r.X)/2?26:-26),r.x+w+10,r.X-w-(seite=='unten'?22:10)):grenz(my+14,r.y+w+8,r.Y-w-(seite=='rechts'?20:8)),px=quer?b:seite=='links'?r.x:r.X,py=quer?(seite=='oben'?r.y:r.Y):b,L=Math.hypot(mx-px,my-py)||1,ab=tel?7:Math.min(z.r*.92,L*.6),k=Math.min(L-ab,150);if(k>7)t={seite,b,w,zack:tel&&k>30,x:px+(mx-px)/L*k,y:py+(my-py)/L*k}}}
  else if((q.art!='ich'||!z)&&!q.liste){const m=(r.x+r.X)/2;t={seite:'unten',b:m,w:12,x:m-14,y:H+4,}}
  const d=umriss(r.x,r.y,r.X,r.Y,t);if(d!=q.d||!$('blz').firstChild){q.d=d;pfad($('blz'),d,'')}}};
