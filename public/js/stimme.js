// Gesprochene Zeilen. Der Dateiname ergibt sich aus Person und Text; fehlt eine Aufnahme, bleibt es still
import {TON} from './ton.js';import {S} from './stand.js';import {PERS} from './regie.js';import {DA,WER} from './stimmliste.js';import {stimmUrl} from './offline.js';
let T8;const crc=t=>{if(!T8){T8=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T8[i]=c>>>0}}let c=-1;for(const b of new TextEncoder().encode(t))c=T8[(c^b)&255]^(c>>>8);return((c^-1)>>>0).toString(16).padStart(8,'0')};
let NAM;const KURZ={'Dr. Voss':'voss',Mira:'mira',Falk:'falk',Barfrau:'barfrau','Der Wassermann':'wassermann',Soldat:'soldat',Wache:'wache',Einsatzleitung:'posten','Die Mittagsfrau':'mittag'};const wer=n=>{if(!n)return null;if(n==S.name)return S.frau?'ichf':'ichm';NAM=NAM||{...Object.fromEntries(Object.entries(PERS).map(([k,v])=>[v,k])),...KURZ,...WER};const w=NAM[n.replace(/, Telefon$/,'')]||null;return w=='robin'?(S.frau?'robinm':'robinw'):w};
const vor=new Map(),da=new Set(),pak=new Map();const an=()=>TON.c&&TON.an&&TON.c.state=='running';let fern=0;
// Wer anruft, steht nicht am Ort. Diese Stimmen werden nacheinander im Hintergrund geholt
const FERN=['voss','falk','mira','robin','juna','demir','posten'];let lauf=null;
// Lautstärke der Aufnahme in Schritten von 40 ms, 0 bis 1. Danach öffnet sich der Mund und bleibt in Pausen zu
const hülle=b=>{const d=b.getChannelData(0),n=Math.round(b.sampleRate*.04),L=new Float32Array(Math.ceil(d.length/n));let m=1e-4;for(let i=0;i<L.length;i++){let s=0,k=0;for(let j=i*n;j<Math.min(d.length,i*n+n);j+=4){s+=d[j]*d[j];k++}m=Math.max(m,L[i]=Math.sqrt(s/(k||1)))}for(let i=0;i<L.length;i++){const v=L[i]/m;L[i]=v<.05?0:Math.min(1,.12+v**.75*1.05)}return L};
export const STIMME={
 schluessel:(t,n)=>{const w=wer(n);if(!w)return null;const c=crc(t);return DA[w]?.[c]?w+'_'+c:null},
 hole(k){if(!vor.has(k))vor.set(k,(async()=>{const[w,c]=k.split('_'),[a,n]=DA[w][c],b=(await this.paket(w)).slice(a,a+n);return new Promise((ok,no)=>TON.c.decodeAudioData(b,x=>{da.add(k);ok(x)},no))})().catch(()=>{vor.delete(k);return null}));if(vor.size>24){const x=vor.keys().next().value;vor.delete(x);da.delete(x)};return vor.get(k)},
 // Alle Zeilen einer Person liegen in einer Datei und werden beim Betreten des Ortes geholt
 paket(w){if(!pak.has(w))pak.set(w,fetch(stimmUrl(w)).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).catch(e=>{pak.delete(w);throw e}));return pak.get(w)},
 vorab(L){for(let w of L){if(w=='ich')w=S.frau?'ichf':'ichm';if(w=='robin')w=S.frau?'robinm':'robinw';if(DA[w])this.paket(w).catch(()=>{})}},
 ferne(){if(fern)return;fern=1;setTimeout(async()=>{for(let w of FERN){if(w=='robin')w=S.frau?'robinm':'robinw';if(DA[w])await this.paket(w).catch(()=>{fern=0})}},1200)},
 // Wartet, bis der Satz gesprochen werden kann, damit Sprechblase und Stimme zusammen beginnen. null: nichts zu warten
 bereit(t,n,max=1800){const k=an()&&this.schluessel(t,n);if(!k||da.has(k))return null;return Promise.race([this.hole(k),new Promise(r=>setTimeout(r,max))])},
 // Liefert die Dauer in Sekunden oder 0
 async sprich(t,n){this.still();const k=this.schluessel(t,n);if(!k||!an())return 0;const my=lauf={},t0=performance.now();const b=await this.hole(k);if(!b||lauf!==my)return 0;if(performance.now()-t0>450){lauf=null;return 0}/* zu spät: lieber still als hinterher */const c=TON.c,s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=1.15;let e=s;if(/Telefon$/.test(n)){const h=c.createBiquadFilter(),l=c.createBiquadFilter();h.type='highpass';h.frequency.value=420;l.type='lowpass';l.frequency.value=3000;g.gain.value=1.5;s.connect(h).connect(l);e=l}else{const r=c.createGain();r.gain.value=.07;s.connect(r).connect(TON.h)}e.connect(g).connect(TON.d);TON.duck(.34,.12);s.start();try{my.h=hülle(b)}catch(e){}my.t0=c.currentTime;my.s=s;my.g=g;s.onended=()=>{if(lauf===my){lauf=null;TON.duck(.62,.6)}};return b.duration},
 still(){const l=lauf;lauf=null;if(l?.s)try{l.g.gain.setTargetAtTime(.0001,TON.c.currentTime,.04);l.s.stop(TON.c.currentTime+.2)}catch(e){}},
 spricht:()=>!!lauf,
 laut:()=>lauf?.h?lauf.h[Math.floor((TON.c.currentTime-lauf.t0)/.04)]||0:0};
