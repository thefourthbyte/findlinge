// Am Computer: Tastatur zuerst, dazu Maus und Gamepad. Auf dem Handy ändert sich nichts.
// Tasten gehen nach ihrer Lage (code), damit W A S D auf jeder Tastaturbelegung an derselben Stelle liegt
import {$,el,offen,taste,lesen} from './oberflaeche.js';import {OPT,optSpeichern} from './stand.js';
export const PC={get an(){return document.body.classList.contains('pc')}};
const RICHT={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'},JA=new Set(['Enter','NumpadEnter','Space','KeyE']),NEIN=new Set(['Escape','Backspace','KeyQ']);
export const BELEGUNG=[['Laufen','W A S D oder Pfeiltasten'],['Rennen','Umschalttaste halten. R schaltet Dauerlauf ein und aus'],['Ansprechen, untersuchen, weiter','E, Leertaste oder Enter'],['Antwort wählen','1 bis 9, oder Pfeile und Enter'],['Zurück, schließen','Esc oder Rücktaste'],['Karte','M'],['Menü','Tab oder Esc'],['Vollbild','F'],['Diese Übersicht','H'],['Maus','Boden anklicken zum Hingehen, halten zum Folgen. Rechte Taste: zurück'],['Gamepad','Stick laufen, A handeln, B rennen und zurück, Y Karte, Start Menü']];
const kappe=t=>el('kbd','',t);
export const hilfe=()=>lesen('Steuerung am Computer',BELEGUNG.map(([a,b])=>{const e=el('div','zeile');e.append(el('span','',a),el('b','',b));return e}));
export const vollbild=()=>{const d=document;if(d.fullscreenElement||d.webkitFullscreenElement)(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{const e=d.documentElement;(e.requestFullscreen||e.webkitRequestFullscreen)?.call(e)?.catch?.(()=>{})}};
const stelle=an=>{if(PC.an==an)return;document.body.classList.toggle('pc',an);window.LAGE();dispatchEvent(new Event('resize'))};
let leiste=null,zeit=0;const merk=new Set();
// Kleine Leiste mit den Tasten, bis man sie einmal benutzt hat
const getan=k=>{if(merk.has(k))return;merk.add(k);const e=leiste?.querySelector(`[data-k="${k}"]`);if(e)setTimeout(()=>e.classList.add('weg'),900);if(merk.size>=4&&!OPT.kennt){OPT.kennt=1;optSpeichern();setTimeout(()=>leiste?.classList.add('weg'),2600)}};
export function tastatur({runter,hoch,held,gehfrei,hilfeZeigen}){
 leiste=el('div');leiste.id='tasten';for(const[k,t,...b]of[['lauf','Laufen','W','A','S','D'],['ren','Rennen','⇧'],['tun','Handeln','E'],['karte','Karte','M'],['menü','Menü','Tab'],['hilfe','Alle Tasten','H']]){const e=el('span');e.dataset.k=k;e.append(...b.map(kappe),document.createTextNode(t));leiste.append(e)}if(OPT.kennt)leiste.classList.add('weg');$('sc').append(leiste);
 const feld=e=>/INPUT|TEXTAREA/.test(e.target?.tagName),an=new Map();
 const was=c=>{if(RICHT[c]){getan('lauf');return RICHT[c]}if(JA.has(c)){getan('tun');return'a'}if(NEIN.has(c))return offen()?'b':c=='Escape'?'start':null;if(c=='KeyM'){getan('karte');return offen()?'b':'select'}if(c=='Tab'||c=='KeyI'||c=='KeyP'){getan('menü');return offen()?'b':'start'}return null};
 addEventListener('keydown',e=>{if(feld(e)){if(e.code=='Escape')e.target.blur();return}if(e.ctrlKey||e.metaKey||e.altKey)return;stelle(true);const c=e.code;
  if(/^(Digit|Numpad)[1-9]$/.test(c)){if(!e.repeat&&offen())taste('n'+c.slice(-1));e.preventDefault();return}
  if(c=='ShiftLeft'||c=='ShiftRight'){held.add('b');getan('ren');return}
  if(e.repeat){if(was(c))e.preventDefault();return}
  if(c=='KeyF'){vollbild();return}
  if(c=='KeyR'&&gehfrei()){OPT.dauer=OPT.dauer?0:1;optSpeichern();hilfeZeigen('Dauerlauf '+(OPT.dauer?'an':'aus'));return}
  if((c=='KeyH'||c=='F1')&&gehfrei()){e.preventDefault();getan('hilfe');hilfeZeigen();return}
  const k=was(c);if(k){e.preventDefault();an.set(c,k);runter(k)}});
 addEventListener('keyup',e=>{const c=e.code;if(c=='ShiftLeft'||c=='ShiftRight'){held.delete('b');return}const k=an.get(c);if(k){an.delete(c);if(![...an.values()].includes(k))hoch(k)}});
 addEventListener('blur',()=>{an.clear();held.clear()});
 // Finger auf dem Glas: wieder Knöpfe im Bild. Maus: wieder Tasten
 addEventListener('pointerdown',e=>{if(e.pointerType=='touch')stelle(false);else if(e.pointerType=='mouse')stelle(!window.HANDY)},true);
 addEventListener('contextmenu',e=>{if(PC.an&&!feld(e)&&offen()){e.preventDefault();taste('b')}});
 // Gamepad mit üblicher Belegung
 const G={},knopf=(n,v,k)=>{if(v&&!G[n]){G[n]=k||n;if(k=='b'&&!offen())held.add('b');else if(k)runter(offen()&&(k=='start'||k=='select')?'b':k)}else if(!v&&G[n]){const q=G[n];G[n]=0;q=='b'&&!offen()?held.delete('b'):hoch(q)}};
 const lies=()=>{const p=[...(navigator.getGamepads?.()||[])].find(q=>q&&q.connected&&q.mapping=='standard');if(p){const B=i=>!!p.buttons[i]?.pressed,x=p.axes[0]||0,y=p.axes[1]||0,R=.45;if(p.buttons.some(b=>b.pressed)||Math.hypot(x,y)>R)stelle(!window.HANDY);knopf('l',x<-R||B(14),'left');knopf('r',x>R||B(15),'right');knopf('u',y<-R||B(12),'up');knopf('d',y>R||B(13),'down');knopf('a',B(0),'a');knopf('b',B(1)||B(7),'b');knopf('y',B(3)||B(8),'select');knopf('s',B(9),'start')}requestAnimationFrame(lies)};
 addEventListener('gamepadconnected',()=>{if(!zeit){zeit=1;lies()}});
}
