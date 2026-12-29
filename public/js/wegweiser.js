// Wegweiser: wohin die Haupthandlung gerade führt. Was dir jemand genau gesagt hat, steht genau auf der Karte. Was nur ungefähr bekannt ist (u), bekommt dort nur ein Gebiet: orte = welche Gegend gemeint ist, ge = genannte Ortsnamen, t = was du davon weißt
import {S} from './stand.js';import {ORTE} from './orte.js';import {spurenZahl} from './kapitel.js';import {stand} from './neben.js';import {kante,frei} from './netz.js';
const L=(ort,x,z,n,u)=>u?{ort,x,z,n,u}:{ort,x,z,n},U=(id,orte,ge,t)=>({id,orte,ge,t}),EDDA=()=>S.sicht.insel?0:U('spree',['hochwald','insel'],['hochwald'],'„Spreewald, Hochwald. Frag den Fischer.“'),EDL=()=>S.sicht.insel?0:U('spree',['hochwald','insel'],['hochwald'],'Irgendwo im Spreewald, sagt Reiß. Der Fischer kennt sich dort aus.'),PLATZ=()=>S.sicht.uebung?0:U('platz',['uebung','landstrasse'],['uebung'],S.seite=='amt'?'„Sehen Sie auf dem Übungsplatz nach.“ Wo genau, wusste Voss auch nicht.':'Irgendwo auf dem Übungsplatz, südlich der Landstraße.'),PW={restloch:[20,27.4],kraftwerk:[17.4,14.6],hochwald:[13.2,19.8]};
export function ziele(){const s=S.st,k=S.k||{},f=k.e||{},p=S.ph,fr=k.fr;
 if(s==1)return[L('heide',9.4,23,'Die Wölfin',U('heide',['heide'],['heide'],'Zuletzt gesehen in der Kiefernheide, westlich vom Dorf. Ein Wolf bleibt nicht, wo man ihn gesehen hat.'))];if(s==2)return[L('amt',6,1.9,'Dr. Voss')];if(s==3)return[L('sued',24.6,15,'Block D')];
 if(s==4)return S.f.fass?[L('restloch',39,23.6,'Der Rückweg',U('see',['restloch'],['restloch'],'Von Altlieske kommst du nur am Zaun vom Restloch 7 vorbei zurück.'))]:S.f.zeig?[L('altlieske',25,22.4,'Käfige und Fässer, „hinterm Weg, da unten“')]:[L('altlieske',26.8,10.2,'Woher die kranken Tiere kommen',U('nord',['restloch','altlieske'],['restloch','altlieske'],'„Die Kranken kamen alle mit dem Wasser. Vom Restloch.“ Dahinter liegt Altlieske, geräumt. Vielleicht ist dort noch jemand.'))];
 if(s==5&&!k.wand){if(spurenZahl()>=3)return[L('praxis',8.2,3,'Die Wand')];const o=[];
  if(f.ordner==1)o.push(L('hochwald',26.4,11.2,'Dr. Wenk'));else if(f.ordner!=9)o.push(L('amt',6,1.9,'Dr. Voss'));
  if(f.proben!=9){const R=Object.keys(PW).filter(q=>!(f.pl||[]).includes(q));if(!f.proben||!R.length)o.push(L('klinik',8.6,4.8,'Mira'));else for(const q of R)o.push(L(q,...PW[q],{restloch:'Wasserprobe aus dem See',kraftwerk:'Wasserprobe am Rohr',hochwald:'Wasserprobe'}[q],q=='hochwald'?U('spree',['hochwald','insel'],['hochwald'],'„Irgendwas unten im Spreewald, wo es noch sauber ist.“'):0))}
  if(f.fahrer!=9&&p>=2)o.push(L('landstrasse',42.4,14.8,'Der Laster'));if(f.wache!=9&&p==3)o.push(L('altlieske',16.4,11.8,'Nachtwache'));return o}
 if(s==5)return[L('amt',6,1.9,'Amt: Dr. Voss'),L('kraftwerk',34,20.2,'Neuwerk: Reiß'),L('insel',20.8,17.2,'Hege: Edda',EDDA())];
 if(s==6)return[!fr?S.seite=='nw'?L('insel',20.8,17.2,'Eddas Lager',EDL()):L('uebung',12.4,21.2,S.seite=='amt'?'Was die Bundeswehr kauft':'Objekt 4',PLATZ()):{amt:[0,L('rathaus',8.6,4.4,'Richterin Thiele'),L('amt',6,1.9,'Dr. Voss'),L('goernitz',9.4,16.2,'Veterinäramt')],nw:[0,L('kaltenbruck',27.4,17.2,'Rote Schleife'),L('kraftwerk',26.4,24.2,'Dr. Lindner'),L('kraftwerk',36.6,18,'Werkstor')],hege:[0,L('kirche',7.4,4.2,'Pfarrerin Lorenz'),L('insel',20.8,17.2,'Edda'),L('insel',20.8,17.2,'Edda')]}[S.seite]?.[fr]].filter(Boolean);
 if(s==7)return S.f.tor?[L('werk',8.8,3.8,'Labor')]:[L('kraftwerk',30,14.6,'Werkstor')];if(s==8)return[L('praxis',1.9,3.2,'Schlafen')];
 if(s==9){const q=ORTE.restloch.ding.find(g=>g[0]=='pumpe');return S.ort=='sohle3'?[L('sohle3',13,10,'Das Flöz')]:[L('restloch',q?.[1]??24,(q?.[2]??20)+.8,'Pumpe')]}
 if(s==10)return S.ort=='dresden'||S.ort=='landtag'?[L('landtag',8,3,'Anhörung')]:S.f.ruf===S.tag?[L('praxis',1.9,3.2,'Schlafen, morgen Anhörung')]:[L('kaltenbruck',19.4,21,'Nach Dresden')];
 if(s==11){const d=k.d||{};return[!d.dorf&&L('gasthof',6.4,1.9,'Gabi'),!d.bruecke&&L('bruecke',16.6,11,'Demir'),!d.see&&L('restloch',24,22.6,'Am See'),!d.kind&&L('robin',4.4,5.6,'Robin und Juna')].filter(Boolean)}
 if(s==12)return[L('praxis',5.8,5.2,'Tisch decken')];return[]}
// Nachbarschaft: Ausgänge, Türen, Kahn und Förderkorb
const hoch={};let gebaut=0;const EX=[['hochwald','insel',14.4,24.2,'fig'],['insel','hochwald',14,9.2,'fig']];
const kanten=o=>{if(!gebaut){gebaut=1;for(const q in ORTE)for(const b of ORTE[q].bau||[])if(b[3]?.zu&&!hoch[b[3].zu])hoch[b[3].zu]=q}
 const d=ORTE[o],K=[];if(!d)return K;if(d.innen||hoch[o]){const h=S.ort==o&&S.raus?.[0]||hoch[o]||'kaltenbruck';K.push([h,d.tür??d.w/2,d.h-.35,'raus'])}
 for(const a of d.ausgang||[])if(!(o=='restloch'&&a[4]=='sohle3')&&!(kante(o,a[4])&&!frei(kante(o,a[4]))))K.push([a[4],a[0]+a[2]/2,a[1]+a[3]/2,'rand']);
 for(const b of d.bau||[])if(b[3]?.zu)K.push([b[3].zu,0,0,'tür',b]);for(const[a,b,x,z,t]of EX)if(a==o)K.push([b,x,z,t]);return K};
// Erster Schritt vom jetzigen Ort zum nächsten Ziel, dazu die Zahl der Wege
export function wohin(o,tür){const Z=ziele().filter(z=>!z.u);if(!Z.length)return null;const da=Z.filter(z=>z.ort==o);const spf=S;if(da.length){da.sort((a,b)=>Math.hypot(a.x-spf.x,a.z-spf.z)-Math.hypot(b.x-spf.x,b.z-spf.z));return{...da[0],hier:1,ziel:da[0].ort}}
 const V={[o]:null},E={[o]:0},fertig={},Q=[o];while(Q.length){Q.sort((a,b)=>E[a]-E[b]);const a=Q.shift();if(fertig[a])continue;fertig[a]=1;const z=Z.find(q=>q.ort==a);if(z&&a!=o){let b=a;while(V[b][0]!=o)b=V[b][0];const k=V[b][1];let x=k[1],y=k[2];if(k[3]=='tür'){const q=tür(k[4]);x=q[0]+.7*q[2];y=q[1]+.7*q[3]}return{ort:a,x,z:y,n:z.n,art:k[3],ziel:a,über:b}}for(const k of kanten(a)){const e=E[a]+(kante(a,k[0])?.[4]||.1);if(ORTE[k[0]]&&!(E[k[0]]<=e)){E[k[0]]=e;V[k[0]]=[a,k];Q.push(k[0])}}}return null}
export const außen=o=>{kanten('kaltenbruck');return ORTE[o]?.innen?hoch[o]||'kaltenbruck':o};
// Genannte Orte kennt man beim Namen, auch wenn man noch nie dort war
export const genannt=()=>[...new Set(ziele().flatMap(z=>z.u?.ge||[]))];
// Wo in einem Ort etwas liegt, in Worten: „im Nordwesten“
export const gegend=z=>{const o=außen(z.ort),d=ORTE[o];if(!d)return'';const b=o!=z.ort&&(d.bau||[]).find(b=>b[3]?.zu==z.ort),x=((b?b[1]:z.x)/d.w)-.5,y=((b?b[2]:z.z)/d.h)-.5;if(o!=z.ort&&!b)return'';const n=y<-.14?'Nord':y>.14?'Süd':'',w=x<-.14?'west':x>.14?'ost':'';return!n&&!w?'mittendrin':'im '+(n?n+(w||'')+'en':w=='west'?'Westen':'Osten')};
// Was gerade offen ist, als Zeichenkette: Ändert sich das, bekommt der Kartenknopf einen Punkt
export const zielKenn=()=>ziele().map(z=>z.ort+z.n+(z.u?'?':'')).join('|');
export const zielOrte=()=>{kanten('kaltenbruck');return[...new Set(ziele().filter(z=>!z.u).map(z=>ORTE[z.ort]?.innen?hoch[z.ort]||'kaltenbruck':z.ort))]};
