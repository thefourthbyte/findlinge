// Textfeld, Auswahl, Menüs. Alles mit Steuerkreuz, A und B bedienbar, Antippen geht auch.
import {TON} from './ton.js';import {STIMME} from './stimme.js';import {OPT} from './stand.js';
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
export {$,el};
export const AUTO={an:false,wahl:null,log:[]};
const LAGEN=[];export const offen=()=>LAGEN.length>0;export const taste=(k,w)=>{const l=LAGEN.at(-1);if(l){l.taste(k,w);return true}return false};
const auf=l=>{LAGEN.push(l);return l},zu=l=>{const i=LAGEN.indexOf(l);if(i>=0)LAGEN.splice(i,1)};
export const warte=ms=>AUTO.an?Promise.resolve():new Promise(r=>setTimeout(r,ms));
export const meld=(t,art)=>{if(AUTO.an){AUTO.log.push('· '+t);return}const e=el('div','meld '+(art||''),t);$('melder').append(e);setTimeout(()=>e.classList.add('weg'),2900);setTimeout(()=>e.remove(),3400)};
let tz;// Mundbewegung an die Aufnahme anpassen, setzt haupt.js
let spr=()=>{};export const beiSprache=f=>{spr=f};
export function text(s,name){if(AUTO.an){AUTO.log.push((name?name+': ':'')+s);return Promise.resolve()}
 TON.wort(s,name);TON.duck(.62);const sprich=STIMME.sprich(s,name);
 return new Promise(ok=>{const b=$('txt'),n=$('wer'),t=$('was');b.hidden=false;n.textContent=name||'';n.hidden=!name;t.textContent='';b.classList.remove('fertig');
  // Text komplett setzen und Zeichen einblenden, damit Umbrüche nicht springen
  const a=el('span','',''),r=el('span','unsichtbar',s);t.append(a,r);let i=0;clearInterval(tz);let v=[1,2,99][OPT.tempo??1]||2;const ende=()=>{clearInterval(tz);a.textContent=s;r.textContent='';i=s.length;b.classList.add('fertig')};sprich.then(d=>{if(d){spr(d);if(i<s.length&&v<9)v=Math.max(.5,s.length/(d*.92/.024))}});tz=setInterval(()=>{i+=v;if(i>=s.length)return ende();a.textContent=s.slice(0,i|0);r.textContent=s.slice(i|0)},24);
  const l=auf({taste(k){if(k=='a'||k=='b'){if(i<s.length)return ende();TON.fx('tick');zu(l);b.onclick=null;STIMME.still();TON.duck(1,1.4);ok()}}});b.onclick=()=>l.taste('a')})}
export const textWeg=()=>{clearInterval(tz);$('txt').hidden=true};
// Auswahl: Einträge als Text oder {t, zu: Grund, k: Kleingedrucktes}
export function wahl(op,{frage,name,zurück,start=0,box,klasse}={}){op=op.map(o=>typeof o=='string'?{t:o}:o);if(AUTO.an){const fr=op.map((o,i)=>o.zu?-1:i).filter(i=>i>=0);let i=AUTO.wahl?AUTO.wahl(frage||'',op.map(o=>o.t),fr):fr[Math.floor(Math.random()*fr.length)];if(i==null||i<0&&!zurück||op[i]?.zu)i=fr[0];AUTO.log.push('? '+(frage||'')+' → '+(op[i]?.t??'zurück'));return Promise.resolve(i)}
 const ernst=frage&&!box&&!zurück&&!klasse&&op.length<5&&frage.length>12;if(ernst)TON.szene('entscheidung');
 return new Promise(ok0=>{const ok=v=>{if(ernst)TON.szeneAus('entscheidung');ok0(v)};const w=box||$('wahl');if(frage)textWeg();w.innerHTML='';w.hidden=false;w.className='wahl '+(klasse||'');if(frage){const f=el('div','frage');if(name)f.append(el('b','',name));f.append(document.createTextNode(frage));w.append(f)}const li=el('div','liste');w.append(li);
  let c=Math.min(start,op.length-1);if(op[c]?.zu)c=Math.max(0,op.findIndex(o=>!o.zu));const z=op.map((o,i)=>{const e=el('div','op'+(o.zu?' aus':''));e.append(el('span','',o.t));if(o.zu||o.k)e.append(el('small','',o.zu||o.k));e.onclick=()=>{if(c==i||!OPT.vor)nimm(i);else setz(i)};li.append(e);return e});
  if(zurück){const e=el('div','op zur','Zurück');e.onclick=()=>{if(l.zu)return;l.zu=1;TON.fx('zurück');e.classList.add('tat');setTimeout(()=>fertig(-1),150)};li.append(e)}
  const setz=i=>{z[c]?.classList.remove('an');c=i;z[c].classList.add('an');z[c].scrollIntoView({block:'nearest'});op[c].bei?.()},fertig=i=>{zu(l);w.hidden=true;w.innerHTML='';ok(i)},nimm=i=>{setz(i);if(op[i].zu){TON.fx('stoß');return}TON.fx('ok');if(l.zu)return;l.zu=1;z[i].classList.add('tat');setTimeout(()=>fertig(i),170)};
  const l=auf({taste(k){if(l.zu)return;const sp=getComputedStyle(li).display=='grid'?getComputedStyle(li).gridTemplateColumns.split(' ').length:1;if(k=='up'||k=='down'){TON.fx('tick');const n=c+(k=='up'?-sp:sp);setz(sp>1?(n<0||n>=op.length?c:n):(n+op.length)%op.length)}else if(sp>1&&(k=='left'||k=='right')){TON.fx('tick');setz(Math.max(0,Math.min(op.length-1,c+(k=='left'?-1:1))))}else if(k=='left'&&op.length>5)setz(Math.max(0,c-5));else if(k=='right'&&op.length>5)setz(Math.min(op.length-1,c+5));else if(k=='a')nimm(c);else if((k=='b'||k=='start')&&zurück){TON.fx('zurück');fertig(-1)}}});setz(c)})}
// Ganzseitiges Blatt mit Liste und Inhalt
export function blatt(titel,inhalt,op,o={}){if(AUTO.an)return wahl(op,{frage:titel,zurück:true});const p=$('blatt');p.hidden=false;p.innerHTML='';p.append(el('h2','',titel));if(inhalt){const i=el('div','inhalt');typeof inhalt=='string'?i.textContent=inhalt:i.append(...[].concat(inhalt));p.append(i)}const b=el('div');p.append(b);return wahl(op,{box:b,zurück:true,klasse:'flach',start:o.start||0}).then(r=>{p.hidden=true;return r})}
export function lesen(titel,teile){if(AUTO.an)return Promise.resolve();return new Promise(ok=>{const p=$('blatt');p.hidden=false;p.innerHTML='';p.append(el('h2','',titel));const i=el('div','inhalt lang');i.append(...teile);p.append(i,el('div','fuss','Antippen zum Schließen'));const l=auf({taste(k){if(k=='up')i.scrollBy(0,-60);else if(k=='down')i.scrollBy(0,60);else if(k=='a'||k=='b'||k=='start'){TON.fx('zurück');zu(l);p.hidden=true;p.onclick=null;ok()}}});p.onclick=()=>l.taste('b')})}
export const zeile=(a,b,c)=>{const e=el('div','zeile '+(c||''));e.append(el('span','',a),el('b','',b));return e},absatz=(t,c)=>el('p',c||'',t),balken=(n,v,farbe,t)=>{const e=el('div','mess');e.append(el('span','',n),el('b','',t??Math.round(v)+' %'));const b=el('div','bar'),i=el('i');i.style.width=Math.max(0,Math.min(100,v))+'%';if(farbe)i.style.background=farbe;b.append(i);e.append(b);return e};
export async function blende(an,t=420){const e=$('blende');if(AUTO.an)return;e.style.transitionDuration=t+'ms';e.classList.toggle('an',an);await warte(t+30)}
export async function tafel(gross,klein,ms=2400){if(AUTO.an){AUTO.log.push('# '+gross+' '+(klein||''));return}const e=$('tafel');e.innerHTML='';e.append(el('b','',gross));if(klein)e.append(el('span','',klein));e.classList.add('an');let r;const p=new Promise(o=>r=o),l=auf({taste(k){if(k=='a')r()}});e.onclick=()=>r();await Promise.race([p,warte(ms)]);zu(l);e.classList.remove('an');await warte(300)}
