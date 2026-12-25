// Gemeinsames Handwerkszeug für alle Szenen
import {S,rel,akte} from './stand.js';import {text,wahl,meld} from './oberflaeche.js';import {BELEGE} from './daten.js';
import {TON} from './ton.js';
export const SP={};
export const PERS={falk:'Falk Reuter',voss:'Dr. Renate Voss',mira:'Mira Kolasa',edda:'Edda Nowak',toni:'Toni',robin:'Robin',juna:'Juna',reiss:'Konstantin Reiß',gabi:'Gabi',krahl:'Uwe Krahl',hollmann:'Petra Hollmann',demir:'Oberleutnant Demir',noack:'Frau Noack',jens:'Jens, Forstwirt',fischer:'Jurij, Fischer',haendler:'Herr Kaminski',forscher:'Dr. Lindner',apo:'Frau Seifert, Apothekerin',raschke:'Herr Raschke',poeschel:'Herr Pöschel',lorenz:'Pfarrerin Lorenz',mehmet:'Mehmet',yildiz:'Herr Yıldız',kito:'Kito',lea:'Lea Krahl',thaden:'Herr von Thaden',opfer:'Mann vor der Apotheke',posten:'Posten am Wehr',maik:'Maik Schubert, Fahrer',wenk:'Dr. Wenk',thiele:'Richterin Thiele',silvio:'Silvio, Schichtleiter',sven:'Sven Kalinke',lehnert:'Frau Lehnert, Lehrerin',saum:'Die Frau mit dem nassen Saum',ben:'Ben',b2:'Herr Pietsch, Busfahrer',b10:'Frau Lehmann, Gurkenhof',Soldat:'Soldat',elke:'Elke vom Konsum',manfred:'Herr Lehmann',ute:'Ute vom Nahkauf'};
export const N=t=>text(t),D=async(p,t)=>{TON.person(p);await SP.blick(p,t);await text(t,PERS[p]||p)},I=async t=>{await SP.blick('ich',t);await text(t,S.name)},W=(f,...o)=>wahl(o,{frage:f});
export const nach=()=>S.name.split(' ').slice(1).join(' ')||S.name,vor=()=>S.name.split(' ')[0],dr=()=>S.frau?'Frau Doktor':'Herr Doktor',he=()=>(S.frau?'Frau ':'Herr ')+nach(),rp=()=>S.frau?'er':'sie',Rp=()=>S.frau?'Er':'Sie';
export const beleg=k=>{if(S.beleg.includes(k))return;S.beleg.push(k);TON.szene('fund');meld('Beleg: '+BELEGE[k][0],'gut');akte('Beleg gesichert: '+BELEGE[k][0]+'.')};
export const geld=n=>SP.geld(n),ein=k=>{if(S.f[k])return false;S.f[k]=1;return true},heute=k=>S.tab[k]===S.tag,merk=k=>S.tab[k]=S.tag;
// Kleine Sätze der Reihe nach statt gewürfelt, damit niemand zweimal hintereinander dasselbe sagt
export const folge=(k,L)=>{const z=S.faden=S.faden||{},i=z['r_'+k]||0;z['r_'+k]=i+1;return L[i%L.length]};
// Mira und du siezt euch genau einmal
export const duMira=async tel=>{if(S.f.du)return;S.f.du=1;tel?await text('Und ab jetzt du, ja? Für „Sie“ habe ich gerade keine Zeit.','Mira, Telefon'):await D('mira','Und wir duzen uns jetzt. Für „Sie“ ist der Flur zu eng.')};
// Mehrere Zeilen hintereinander: 'p|Text' spricht p, 'ich|Text' du, ohne Strich erzählt das Spiel, eine Funktion lässt etwas geschehen
export const spiel=async(...z)=>{for(const q of z.flat()){if(!q)continue;if(typeof q=='function'){await q();continue}const i=q.indexOf('|');if(i<0||i>12)await N(q);else{const p=q.slice(0,i),t=q.slice(i+1);p=='ich'?await I(t):await D(p,t)}}};
