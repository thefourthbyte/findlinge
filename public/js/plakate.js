// Plakate an der Litfaßsäule: dieselben Bilder hängen an der Säule und lassen sich mit A in Ruhe lesen
import {T,rr,dunkel,box,zyl,paint as P} from './kern.js';import {DING} from './welt.js';import {fase,H,L,G,E} from './moebel.js';import {S} from './stand.js';import {AUTO,el,lage as schicht} from './oberflaeche.js';import {TON} from './ton.js';
// t: Schlagzeile, u: Zeile darunter, z: Text, b/f: Grund und Schrift, a: Akzent, m: Motiv, k: Gekritzel darüber
const LISTE={
goernitz:()=>[
 {t:'Findling gefunden?',u:'Bitte nicht füttern, nicht anfassen, nicht taufen.',z:['Melden Sie Fundtiere beim Veterinäramt, Am Markt 3.','Nummer ziehen, Platz nehmen, Tier gut festhalten.','Sprechzeiten: Mo bis Fr, 8 bis 12 Uhr'],b:'#e8e2cf',f:'#20302c',a:'#2f6a5a',m:'pfote',k:S.st>3?'Meiner heißt Horst':''},
 S.st>10?{t:'Danke, Görnitz.',u:'Petra Hollmann, Landrätin',z:['Es ist nicht alles gut.','Aber es ist jemand da.'],b:'#d8dcd2',f:'#26323e',a:'#5a7a8a',m:'kopf'}:{t:'Ruhig bleiben.',u:'Petra Hollmann, Landrätin',z:['Bürgerliste Mitte','Bürgersprechstunde jeden Dienstag im Rathaus Kaltenbruck'],b:'#d8dcd2',f:'#26323e',a:'#5a7a8a',m:'kopf',k:'Leicht gesagt'},
 {t:'Unsere Straßen. Unsere Ruhe.',u:'Uwe Krahl · Heimatblock',z:['Kundgebung am Markt, Samstag, 11 Uhr.','Hunde sind anzuleinen.'],b:'#2a3a56',f:'#f0ead8',a:'#c8402c',m:'zaun',k:'Unsere Hunde!'},
 {t:'Wärme aus der Tiefe',u:'Neuwerk AG stellt ein',z:['Schichtleitung, Wachschutz, Transport','23 Euro die Stunde, Impfung inklusive.','Fragen beantworten wir nach der Einstellung.'],b:'#1c2426',f:'#e8efe8',a:'#e8a43a',m:'turm'},
 S.k?.krieg&&S.st>10?{t:'Schlafplätze gesucht',u:'Für Familien von der anderen Seite',z:['Ein Zimmer, ein Sofa, eine Matratze: alles hilft.','Melden im Klinikum, Aufnahme, bei Frau Baum.'],b:'#e4d8b8',f:'#2a2420',a:'#a8442c',m:'haus'}:{t:'Ein deutsches Requiem',u:'Görnitzer Kantorei singt Brahms',z:['Sonntag, 21. November, 17 Uhr','Peterskirche, ungeheizt. Decken erwünscht.','Die Bässe suchen noch zwei Bässe.'],b:'#3a2f3a',f:'#efe6d4',a:'#b89a5a',m:'note'},
 {t:'Tanztee',u:'Jeden Sonntag im Bahnhofshotel',z:['15 Uhr, Eintritt 4 Euro, Kännchen inklusive.','Herren sind knapp und tanzen umsonst.'],b:'#c8584a',f:'#fbf2e0',a:'#f0c860',m:'paar'},
 {t:'Vermisst: Minka',u:'Grau getigert, linkes Ohr eingerissen',z:['Zuletzt gesehen neben etwas, das aussah wie ein Stein.','Beide sind weg. Finderlohn für Minka.'],b:'#f2eee2',f:'#22262a',a:'#8a8a84',m:'katze',k:S.st>5?'Minka geht es gut. Wohnt jetzt in Süd.':''},
 {t:'Eis. Trotzdem.',u:'Eiscafé Giovanni, unter den Lauben',z:['Neu im November: Zimt, Bratapfel, Zuversicht.','Findlinge zahlen mit Pfote.'],b:'#f0e0b8',f:'#4a2a20',a:'#c8503a',m:'eis'}],
sued:()=>[
 {t:'Block C bleibt',u:'Mieterversammlung, Donnerstag, 19 Uhr',z:['Trockenraum im Erdgeschoss, bitte Stühle mitbringen.','Thema: Heizung, Aufzug, und wer da nachts heult.'],b:'#e0d6b8',f:'#2a2a28',a:'#a8442c',m:'block',k:'Ich. Sorry. Familie Berger'},
 {t:'Flohmarkt im Hof',u:'Samstag ab 9 Uhr',z:['Kinderkleidung, Bücher, Werkzeug, Marmelade.','Tiere werden nicht verkauft. Auch nicht auf Nachfrage.'],b:'#5a8a7a',f:'#f4f0e0',a:'#f0c860',m:'haus'},
 {t:'Unsere Straßen. Unsere Ruhe.',u:'Uwe Krahl · Heimatblock',z:['Neustadt-Süd wird wieder sauber.'],b:'#2a3a56',f:'#f0ead8',a:'#c8402c',m:'zaun',k:'Dann feg mal'},
 {t:'Krawatte, 1 Jahr, sucht nichts',u:'Hat schon alles. Wohnt Block D.',z:['Ein Aushang der Hausgemeinschaft'],b:'#d8a83a',f:'#2a2018',a:'#6a3a2c',m:'pfote'},
 {t:'Wärme aus der Tiefe',u:'Neuwerk AG stellt ein',z:['Auch ohne Ausbildung. Vor allem ohne Fragen.'],b:'#1c2426',f:'#e8efe8',a:'#e8a43a',m:'turm'},
 {t:'Husten? Fieber? Träume?',u:'Klinikum Görnitz, Aufnahme rund um die Uhr',z:['Bitte vorher anrufen. Bitte Maske tragen.','Bitte nicht allein mit dem Bus fahren.'],b:'#dce6e2',f:'#1f3a3e',a:'#3f7aa0',m:'kreuz'}],
dresden:()=>[
 {t:'Öffentliche Anhörung',u:'Ausschuss für Umwelt und Inneres',z:['Tagesordnung: Findlinge im Lausitzer Revier.','Eintritt frei. Taschenkontrolle. Keine Tiere.'],b:'#e4e0d2',f:'#22282e',a:'#7a2a2c',m:'haus'},
 {t:'Der Freischütz',u:'Semperoper, alle Vorstellungen ausverkauft',z:['Die Wolfsschlucht wird aus gegebenem Anlass leiser gespielt.'],b:'#23382c',f:'#efe6cc',a:'#c8a04a',m:'note'},
 {t:'Dresden hilft der Lausitz',u:'Spendenkonto im Rathaus',z:['Decken, Lampen, Batterien.','Bitte keine Kuscheltiere mehr.'],b:'#c8584a',f:'#fbf2e0',a:'#f0d080',m:'herz'},
 {t:'Wärme aus der Tiefe',u:'Neuwerk AG. Die Lausitz heizt mit uns.',z:['Ein Unternehmen mit Bodenhaftung.'],b:'#1c2426',f:'#e8efe8',a:'#e8a43a',m:'turm',k:'Lügner'},
 {t:'Tag der offenen Elbe',u:'Fällt aus',z:['Grund: Wasserstand, Weltlage, Personal.'],b:'#8ab0b8',f:'#1c2a30',a:'#f4f0e0',m:'welle'}]};
export const plakate=o=>(LISTE[o]||LISTE.goernitz)();
const FS='"Barlow Condensed",sans-serif';
// Einfache gezeichnete Zeichen, flächig wie auf einem Siebdruck
const MOTIV={
 pfote(c,x,y,r){const e=(a,b,p,q,w=0)=>{c.beginPath();c.ellipse(x+a*r,y+b*r,p*r,q*r,w,0,7);c.fill()};e(0,.28,.42,.34);e(-.52,-.12,.16,.23,-.4);e(-.2,-.42,.17,.25,-.12);e(.2,-.42,.17,.25,.12);e(.52,-.12,.16,.23,.4)},
 kopf(c,x,y,r){c.beginPath();c.ellipse(x,y-r*.12,r*.34,r*.44,0,0,7);c.fill();c.beginPath();c.moveTo(x-r*.86,y+r*.95);c.quadraticCurveTo(x-r*.7,y+r*.34,x,y+r*.34);c.quadraticCurveTo(x+r*.7,y+r*.34,x+r*.86,y+r*.95);c.fill();c.beginPath();c.arc(x,y-r*.2,r*.43,PI,0);c.lineTo(x+r*.45,y+r*.12);c.lineTo(x+r*.32,y-r*.14);c.lineTo(x-r*.32,y-r*.14);c.lineTo(x-r*.45,y+r*.12);c.fill()},
 zaun(c,x,y,r){for(const h of[-.12,.42])c.fillRect(x-r*.95,y+r*h,r*1.9,r*.13);for(let i=0;i<6;i++){const a=x-r*.86+i*r*.31;c.beginPath();c.moveTo(a,y+r*.82);c.lineTo(a,y-r*.42);c.lineTo(a+r*.085,y-r*.62);c.lineTo(a+r*.17,y-r*.42);c.lineTo(a+r*.17,y+r*.82);c.fill()}},
 turm(c,x,y,r){c.beginPath();c.moveTo(x-r*.6,y+r*.8);c.quadraticCurveTo(x-r*.26,y,x-r*.36,y-r*.7);c.lineTo(x+r*.36,y-r*.7);c.quadraticCurveTo(x+r*.26,y,x+r*.6,y+r*.8);c.fill();c.globalAlpha=.6;for(let i=0;i<4;i++){c.beginPath();c.arc(x-r*.2+i*r*.26,y-r*(.92+.12*i),r*(.18+.05*i),0,7);c.fill()}c.globalAlpha=1},
 haus(c,x,y,r){c.beginPath();c.moveTo(x-r*.85,y-r*.05);c.lineTo(x,y-r*.8);c.lineTo(x+r*.85,y-r*.05);c.lineTo(x+r*.62,y-r*.05);c.lineTo(x+r*.62,y+r*.75);c.lineTo(x-r*.62,y+r*.75);c.lineTo(x-r*.62,y-r*.05);c.fill()},
 note(c,x,y,r){for(const s of[-1,1]){c.beginPath();c.ellipse(x+s*r*.42,y+r*.5,r*.24,r*.17,-.4,0,7);c.fill();c.fillRect(x+s*r*.42+r*.18,y-r*.62,r*.07,r*1.1)}c.beginPath();c.moveTo(x-r*.24,y-r*.62);c.lineTo(x+r*.67,y-r*.78);c.lineTo(x+r*.67,y-r*.5);c.lineTo(x-r*.24,y-r*.34);c.fill()},
 paar(c,x,y,r){for(const s of[-1,1]){c.beginPath();c.arc(x+s*r*.24,y-r*.58,r*.17,0,7);c.fill();c.beginPath();c.moveTo(x+s*r*.1,y-r*.38);c.lineTo(x+s*r*.42,y-r*.34);c.lineTo(x+s*r*(s>0?.86:.5),y+r*.78);c.lineTo(x+s*r*.12,y+r*.78);c.fill()}},
 katze(c,x,y,r){c.beginPath();c.ellipse(x,y+r*.1,r*.6,r*.52,0,0,7);c.fill();for(const s of[-1,1]){c.beginPath();c.moveTo(x+s*r*.56,y-r*.02);c.lineTo(x+s*r*.5,y-r*.72);c.lineTo(x+s*r*.12,y-r*.36);c.fill()}},
 eis(c,x,y,r){c.beginPath();c.moveTo(x-r*.38,y);c.lineTo(x,y+r*.92);c.lineTo(x+r*.38,y);c.fill();c.globalAlpha=.8;for(const[a,b]of[[-.24,-.16],[.24,-.16],[0,-.5]]){c.beginPath();c.arc(x+a*r,y+b*r,r*.3,0,7);c.fill()}c.globalAlpha=1},
 block(c,x,y,r){c.fillRect(x-r*.9,y-r*.6,r*1.8,r*1.35);c.globalCompositeOperation='destination-out';for(let i=0;i<6;i++)for(let j=0;j<4;j++)c.fillRect(x-r*.78+i*r*.27,y-r*.46+j*r*.3,r*.15,r*.17);c.globalCompositeOperation='source-over'},
 kreuz(c,x,y,r){c.fillRect(x-r*.2,y-r*.66,r*.4,r*1.32);c.fillRect(x-r*.66,y-r*.2,r*1.32,r*.4)},
 herz(c,x,y,r){c.beginPath();c.moveTo(x,y+r*.72);c.bezierCurveTo(x-r*1.3,y-r*.1,x-r*.6,y-r*.95,x,y-r*.3);c.bezierCurveTo(x+r*.6,y-r*.95,x+r*1.3,y-r*.1,x,y+r*.72);c.fill()},
 welle(c,x,y,r){c.lineWidth=r*.13;c.strokeStyle=c.fillStyle;for(let k=0;k<3;k++){c.beginPath();for(let i=0;i<=20;i++){const X=x-r*.95+i*r*.095,Y=y-r*.3+k*r*.36+Math.sin(i*.9+k)*r*.1;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.stroke()}}};
const PI=Math.PI,umbruch=(c,s,b)=>{const o=[];let z='';for(const w of s.split(' ')){const n=z?z+' '+w:w;if(c.measureText(n).width>b&&z){o.push(z);z=w}else z=n}o.push(z);return o};
export function malen(p,w=360,lies){const h=Math.round(w*1.4),c=document.createElement('canvas');c.width=w;c.height=h;const u=w/360,my=h*(lies?.25:.33),mr=w*(lies?.2:.28);
 // Motiv auf eigener Ebene, damit Aussparungen den Grund nicht löschen
 const m=document.createElement('canvas');m.width=w;m.height=h;const q=m.getContext('2d');q.fillStyle=p.a;MOTIV[p.m]?.(q,w*.5,my,mr);
 const g=c.getContext('2d');g.fillStyle=p.b;g.fillRect(0,0,w,h);g.fillStyle=p.a;g.globalAlpha=.16;g.beginPath();g.arc(w*.5,my,mr*1.38,0,7);g.fill();g.globalAlpha=1;g.drawImage(m,0,0);
 g.strokeStyle=p.f;g.lineWidth=2.4*u;g.strokeRect(10*u,10*u,w-20*u,h-20*u);g.fillStyle=p.f;g.textAlign='center';g.textBaseline='alphabetic';const b=w-44*u,oben=my+mr*(lies?1.5:1.42);
 // Erst messen, dann setzen: alles verkleinert sich gemeinsam, bis nichts mehr übersteht
 let f=1,L,y;const setz=mal=>{y=oben;for(const[t,gr,fett,ab]of L){g.font=`${fett} ${gr}px ${FS}`;if(t===0){if(mal){g.fillStyle=p.a;g.fillRect(w/2-34*u,y+gr*.82,68*u,3.6*u);g.fillStyle=p.f}y+=gr*1.35;continue}y+=gr*ab;if(mal)g.fillText(t,w/2,y)}return y};
 do{let s=(lies?56:58)*u*f,Z;for(;;s*=.95){g.font=`700 ${s}px ${FS}`;Z=umbruch(g,p.t,b);if(Z.length<3&&Z.every(z=>g.measureText(z).width<=b))break}L=Z.map((z,i)=>[z,s,700,i?.94:.8]);L.push([0,18*u*f]);const zu=(t,gr,fett,ab)=>{g.font=`${fett} ${gr}px ${FS}`;umbruch(g,t,b).forEach((z,i)=>L.push([z,gr,fett,i?1.06:ab]))};zu(p.u,(lies?28:22)*u*f,600,1.05);for(const t of p.z)zu(t,(lies?24.5:18.5)*u*f,500,1.32);f*=.96}while(setz(0)>h-22*u&&f>.5);{const r=h-22*u-setz(0);if(r>30*u)for(const q of L)if(q[1]&&q[0])q[3]+=Math.min(.18,r/h)}setz(1);
 if(p.k){g.save();g.translate(w*.5,h*(lies?.085:.11));g.rotate(-.07);let k=36*u;do{g.font=`700 ${k}px "Marker Felt","Chalkboard SE",cursive`;k*=.94}while(g.measureText(p.k).width>b);g.fillStyle=/^#[0-6]/.test(p.b)&&/^#..[0-6]/.test(p.b)?'#f4f0e4':'#c8281c';g.fillText(p.k,0,8*u);g.restore()}
 // Papier: Falten und Flecken
 g.globalAlpha=.10;g.fillStyle='#000';g.fillRect(w*.333,0,1.4*u,h);g.fillRect(0,h*.5,w,1.4*u);g.globalAlpha=1;return c}
let ORT='goernitz';export const säulenOrt=o=>{ORT=o};
DING.litfass=[.7,t=>{const L_=plakate(ORT),n=L_.length;E(t,zyl(.66,.7,.22,28,0,.11,0),'#6a675e');E(t,zyl(.58,.58,2.34,32,0,1.37,0),'#b0a68c',.05);
 // Alte Papierreste unter den aktuellen Plakaten
 for(let i=0;i<16;i++){const a=i*.41+rr(-.1,.1),w=rr(.2,.5),y=rr(.3,2.2),h=rr(.12,.3);t.add('stein',P(new T.CylinderGeometry(.5815,.5815,h,6,1,true,a,w).translate(0,y+h/2,0),['#c8bfa6','#a89c80','#c0a890','#8f9a94'][i%4],.06))}
 const B=.62,H_=B*.58*1.4;for(let i=0;i<n;i++){const unten=i%2,a=i*(2*PI/n)*1.0+rr(-.03,.03),y=unten?.36+rr(0,.05):1.42+rr(0,.06),c=malen(L_[i],256),x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;const m=new T.Mesh(new T.CylinderGeometry(.5865+i*.0006,.5865+i*.0006,H_*1.62,14,1,true,a,B*1.62),new T.MeshStandardMaterial({map:x,roughness:.85}));m.position.y=y+H_*.81;t.o.push(m)}
 L(t,new T.LatheGeometry([[.7,2.5],[.72,2.56],[.5,2.72],[.2,2.86],[.05,2.95],[0,3.02]].map(q=>new T.Vector2(...q)),28),'#4a5a52');G(t,new T.SphereGeometry(.05,10,8).translate(0,3.04,0),'#b8954a');E(t,zyl(.61,.61,.06,28,0,2.5,0),'#4a5a52')}];
// Zum Lesen im Querformat: Motiv links, Text rechts, alles auf einen Blick
function malenQuer(p,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const u=h/300,li=Math.min(w*.36,h*.98),r=Math.min(li*.36,h*.33),mx=li*.54,my=h*.5,m=document.createElement('canvas');m.width=w;m.height=h;const q=m.getContext('2d');q.fillStyle=p.a;MOTIV[p.m]?.(q,mx,my,r*.86);
 const g=c.getContext('2d');g.fillStyle=p.b;g.fillRect(0,0,w,h);g.fillStyle=p.a;g.globalAlpha=.16;g.beginPath();g.arc(mx,my,r*1.24,0,7);g.fill();g.globalAlpha=1;g.drawImage(m,0,0);g.strokeStyle=p.f;g.lineWidth=2.4*u;g.strokeRect(9*u,9*u,w-18*u,h-18*u);
 const x0=li+10*u,b=w-x0-26*u;g.textAlign='left';g.textBaseline='alphabetic';let f=1,L,y,H_;const setz=mal=>{for(const[t,gr,fett,ab]of L){if(t===0){if(mal){g.fillStyle=p.a;g.fillRect(x0,y+gr*.72,64*u,3.8*u)}y+=gr*1.3;continue}y+=gr*ab;if(mal){g.font=`${fett} ${gr}px ${FS}`;g.fillStyle=p.f;g.fillText(t,x0,y)}}return y};
 do{let s=52*u*f,Z;for(;;s*=.95){g.font=`700 ${s}px ${FS}`;Z=umbruch(g,p.t,b);if(Z.length<3&&Z.every(z=>g.measureText(z).width<=b))break}L=Z.map((z,i)=>[z,s,700,i?.98:.8]);L.push([0,17*u*f]);const zu=(t,gr,fett,ab)=>{g.font=`${fett} ${gr}px ${FS}`;umbruch(g,t,b).forEach((z,i)=>L.push([z,gr,fett,i?1.08:ab]))};zu(p.u,27*u*f,600,1.05);for(const t of p.z)zu(t,23*u*f,500,1.4);y=0;H_=setz(0);f*=.96}while(H_>h-(p.k?86:58)*u&&f>.45);
 y=(h-H_)/2+(p.k?10*u:0);setz(1);
 if(p.k){g.save();let k=30*u;do{g.font=`700 ${k}px "Marker Felt","Chalkboard SE",cursive`;k*=.94}while(g.measureText(p.k).width>w*.42);const kb=g.measureText(p.k).width;g.translate(w-30*u-kb,36*u);g.rotate(-.045);g.fillStyle=/^#[0-6]/.test(p.b)&&/^#..[0-6]/.test(p.b)?'#f4f0e4':'#c8281c';g.fillText(p.k,0,8*u);g.restore()}
 g.globalAlpha=.10;g.fillStyle='#000';g.fillRect(w*.5,0,1.4*u,h);g.fillRect(0,h*.5,w,1.4*u);g.globalAlpha=1;return c}
// Lesen: ein Plakat nach dem anderen, bildschirmfüllend im Querformat. Links/rechts, Pfeile oder Wischen blättern
export function säuleLesen(ort){if(AUTO.an)return Promise.resolve();return new Promise(ok=>{const L=plakate(ort),n=L.length,sc=document.getElementById('sc'),e=el('div'),r=el('div','reihe'),f=el('div','fuss2'),b=el('button','','Schließen'),v=el('button','pf','‹'),w=el('button','pf','›'),z=el('span');let i=0,x0=null;e.id='plakate';v.setAttribute('aria-label','Voriges Plakat');w.setAttribute('aria-label','Nächstes Plakat');f.append(v,z,w,b);e.append(r,f);sc.append(e);
 const zeig=d=>{const px=Math.min(3,(devicePixelRatio||1)*(window.SK||1)),W=r.clientWidth,H=r.clientHeight,h=Math.min(H,W/1.5),B=Math.min(W,h*2.15),c=malenQuer(L[i],Math.round(B*px),Math.round(h*px));c.style.width=B+'px';c.style.height=h+'px';c.className=d>0?'vor':d<0?'rueck':'';r.replaceChildren(c);z.textContent=`${i+1} von ${n}`},s=d=>{i=(i+d+n)%n;TON.fx('blatt');zeig(d)},
  quer=()=>document.body.classList.contains('quer'),lx=q=>quer()?q.clientY:q.clientX/(window.SK||1),neu=()=>zeig(0);zeig(0);document.fonts?.ready.then(()=>e.isConnected&&zeig(0));addEventListener('resize',neu);requestAnimationFrame(()=>e.classList.add('an'));
 r.onpointerdown=q=>{x0=lx(q)};r.onpointerup=q=>{if(x0==null)return;const d=lx(q)-x0;x0=null;if(Math.abs(d)>36)s(d<0?1:-1)};
 const l=schicht({taste(k,wd){if(k=='left')s(-1);else if(k=='right')s(1);else if(!wd&&(k=='a'||k=='b'||k=='start'))zu()}}),zu=()=>{TON.fx('zurück');l.zu();removeEventListener('resize',neu);e.classList.remove('an');setTimeout(()=>e.remove(),220);ok()};b.onclick=zu;v.onclick=()=>s(-1);w.onclick=()=>s(1);TON.fx('blatt')})}
