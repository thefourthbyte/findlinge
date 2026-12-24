// Spielstand: lokal zuerst, Wolke (Cloudflare) wenn vorhanden
import {TON} from './ton.js';import {WESEN,NAMEN,DINGE} from './daten.js';import {rnd,pick,clamp} from './kern.js';
export let S=null;export const setS=s=>{S=s;return S};
const K='findlinge.v1.';export const mem={};
const lies=k=>{try{return localStorage.getItem(K+k)??mem[k]??null}catch(e){return mem[k]??null}},schreib=(k,v)=>{mem[k]=v;try{v==null?localStorage.removeItem(K+k):localStorage.setItem(K+k,v)}catch(e){}};
export const OPT=Object.assign({fein:1,ton:1,tempo:1},JSON.parse(lies('opt')||'{}'));export const optSpeichern=()=>schreib('opt',JSON.stringify(OPT));
export const neu=(name,frau)=>({v:1,name,frau,ort:'praxis',x:5.5,z:4.6,raus:null,tag:0,ph:3,geld:420,kraft:85,fieber:0,team:[],stall:[],tot:[],inv:{futter:3,verband:2,notfall:2,kaffee:1},f:{},st:0,rel:{mira:30,juna:55,falk:45,voss:50,edda:15,robin:35,toni:0},kon:{},frak:{amt:10,nw:0,hege:0},lage:33,seuche:22,halt:40,beleg:[],akte:[],buch:{},seite:null,termin:[],tab:{},rech:0,mahn:0,sek:0,seed:rnd(1e6),news:[]});
export const START=new Date(2036,10,3);export const datum=(t=S.tag)=>new Date(2036,10,3+t);
export const WT=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'],MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
export const datumText=(t,kurz)=>{const d=datum(t),w=WT[d.getDay()];return(kurz?w.slice(0,2):w)+', '+d.getDate()+'. '+MON[d.getMonth()]};
export const stufe=m=>4+(S.stufe||0)*3+(m.b||0);
export const maxHp=(m,l=stufe(m))=>Math.round(WESEN[m.a].hp*(1+l*.045)*(1-(m.w||0)*.18)*(m.spez=='wache'?1.15:1));
export const neuesTier=(a,o={})=>{const m={id:Math.random().toString(36).slice(2,9),a,n:o.n||freierName(),v:o.v??30,w:o.w||0,k:o.k||0,b:o.b||0,seit:S?.tag||0};m.hp=Math.round(maxHp(m)*(o.hp??1));return m};
export const freierName=()=>{const da=new Set([...(S?.team||[]),...(S?.stall||[]),...(S?.tot||[])].map(m=>m.n));return pick(NAMEN.filter(n=>!da.has(n)))||'Namenlos'};
export const alle=()=>[...S.team,...S.stall];
export const hat=(k,n=1)=>(S.inv[k]||0)>=n,gib=(k,n=1)=>{S.inv[k]=Math.max(0,(S.inv[k]||0)+n);if(!S.inv[k])delete S.inv[k]};
export const rel=(k,n)=>{if(n>=5&&['mira','edda','toni','robin','juna','falk','noack'].includes(k))TON.szene('nähe');S.rel[k]=clamp((S.rel[k]||0)+n,0,100);S.kon[k]=S.tag},frak=(k,n)=>{S.frak[k]=clamp(S.frak[k]+n,-50,100)};
export const lage=n=>{if(n>=7)TON.szene('krieg');S.lage=clamp(S.lage+n,0,100)},seuche=n=>{S.seuche=clamp(S.seuche+n,0,100)},halt=n=>{S.halt=clamp(S.halt+n,0,100)};
export const akte=(t)=>{S.akte.unshift([S.tag,t]);S.akte.length=Math.min(S.akte.length,60)};
// ---------- Speichern ----------
// Wer man sein kann: Name, Aussehen, Beschreibung, Herkunft
export const HELDEN=[[['Hanka Lehnigk','frau1','aus Kaltenbruck, sorbische Großmutter. Alle kennen dich noch als Kind','hier'],['Leyla Aydın','frau2','aus Berlin-Wedding. Seit elf Jahren hier und immer noch „die Neue“','berlin'],['Victoria Brandt','frau','aus Hamburg, Offizierstochter. Gewohnt, dass man dir zuhört','hamburg']],
 [['Matthias Lehnigk','mann1','aus Kaltenbruck, sorbische Großmutter. Alle kennen dich noch als Kind','hier'],['Emre Aydın','mann2','aus Berlin-Wedding. Seit elf Jahren hier und immer noch „der Neue“','berlin'],['Viktor Brandt','mann','aus Hamburg, Offizierssohn. Gewohnt, dass man dir zuhört','hamburg']]];
// Ältere Stände mit frei gewähltem Namen bekommen den Namen, der zum Gesicht gehört
const fest=d=>{const s=d?.s;if(s?.name){const H=HELDEN[s.frau?0:1];if(!H.some(h=>h[0]==s.name)){const h=H.find(h=>h[1]==s.look)||H[0];s.name=h[0];s.look=h[1];s.her=h[3]}}return d};
export const plätze=()=>[0,1,2].map(i=>{try{const d=JSON.parse(lies('p'+i)||'null');return fest(d)}catch(e){return null}});
export let platz=0;export const setPlatz=p=>platz=p;
export const sichern=(warten)=>{if(!S||S.ende)return;const d={t:Date.now(),s:S};schreib('p'+platz,JSON.stringify(d));if(!warten)WOLKE.schick(platz,d)};
export const laden=p=>{const d=plätze()[p];if(!d)return null;platz=p;S=d.s;return S};
export const löschen=p=>{schreib('p'+p,null);WOLKE.schick(p,{t:Date.now(),s:null})};
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,''),ub=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const api=async(p,b)=>{const r=await fetch('api/'+p,{method:b===undefined?'GET':'POST',headers:b===undefined?{}:{'content-type':'application/json'},body:b===undefined?undefined:JSON.stringify(b),credentials:'same-origin'});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.fehler||'Fehler '+r.status),{code:r.status});return j};
export const WOLKE={da:false,an:false,stand:'',
 async start(){if(location.protocol=='file:'||/claude/.test(location.hostname))return;try{const j=await api('ich');this.da=true;this.an=!!j.an;if(this.an)await this.abgleich()}catch(e){this.da=false}},
 // neuerer Stand gewinnt, je Speicherplatz
 async abgleich(){const j=await api('stand');for(let i=0;i<3;i++){const l=plätze()[i],w=j.plaetze?.[i];if(w&&(!l||w.t>l.t)){schreib('p'+i,w.s?JSON.stringify(w):null)}else if(l&&(!w||l.t>w.t))await api('stand',{platz:i,...l})}this.stand='abgeglichen'},
 schick(p,d){if(!this.an)return;clearTimeout(this['z'+p]);this['z'+p]=setTimeout(()=>api('stand',{platz:p,...d}).then(()=>this.stand='gesichert').catch(e=>{this.stand=e.code==401?'abgemeldet':'nicht erreichbar';if(e.code==401)this.an=false}),2500)},
 async anlegen(){const o=await api('neu',{});const c=await navigator.credentials.create({publicKey:{challenge:ub(o.frage),rp:{name:'Findlinge',id:location.hostname},user:{id:ub(o.nutzer),name:'Findlinge',displayName:'Findlinge'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{residentKey:'required',userVerification:'preferred'},attestation:'none'}});
  await api('neu2',{id:c.id,schluessel:b64(c.response.getPublicKey()),alg:c.response.getPublicKeyAlgorithm(),daten:b64(c.response.clientDataJSON),auth:b64(c.response.getAuthenticatorData()),nutzer:o.nutzer});this.an=true;await this.abgleich()},
 async anmelden(){const o=await api('login',{});const c=await navigator.credentials.get({publicKey:{challenge:ub(o.frage),rpId:location.hostname,userVerification:'preferred'}});await api('login2',{id:c.id,daten:b64(c.response.clientDataJSON),auth:b64(c.response.authenticatorData),sig:b64(c.response.signature)});this.an=true;await this.abgleich()},
 async abmelden(){await api('raus',{});this.an=false}};
