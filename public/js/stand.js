// Spielstand: lokal zuerst, Wolke (Cloudflare) wenn vorhanden
import {TON} from './ton.js';import {WESEN,NAMEN,DINGE} from './daten.js';import {rnd,pick,clamp} from './kern.js';
export let S=null;export const setS=s=>{S=s;return S};
const K='findlinge.v1.';export const mem={};
const lies=k=>{try{return localStorage.getItem(K+k)??mem[k]??null}catch(e){return mem[k]??null}},schreib=(k,v)=>{mem[k]=v;try{v==null?localStorage.removeItem(K+k):localStorage.setItem(K+k,v)}catch(e){}};
export const OPT=Object.assign({fein:1,ton:1,tempo:1},JSON.parse(lies('opt')||'{}'));export const optSpeichern=()=>schreib('opt',JSON.stringify(OPT));
export const neu=(name,frau)=>({v:1,name,frau,ort:'praxis',x:5.5,z:4.6,raus:null,tag:0,ph:3,geld:420,kraft:85,fieber:0,team:[],stall:[],tot:[],inv:{futter:3,verband:2,notfall:2,kaffee:1},f:{},st:0,rel:{mira:30,juna:55,falk:45,voss:50,edda:15,robin:35,toni:0},kon:{},frak:{amt:10,nw:0,hege:0},lage:33,seuche:22,halt:40,beleg:[],akte:[],buch:{},seite:null,termin:[],tab:{},rech:0,mahn:0,sek:0,seed:rnd(1e6),news:[]});
export const START=new Date(2027,10,3);export const datum=(t=S.tag)=>new Date(2027,10,3+t);
export const WT=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'],MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
export const datumText=(t,kurz)=>{const d=datum(t),w=WT[d.getDay()];return(kurz?w.slice(0,2):w)+', '+d.getDate()+'. '+MON[d.getMonth()]};
export const stufe=m=>4+(S.stufe||0)*3+(m.b||0);
export const maxHp=(m,l=stufe(m))=>Math.round(WESEN[m.a].hp*(1+l*.045)*(1-(m.w||0)*.18)*(m.spez=='wache'?1.15:1));
export const neuesTier=(a,o={})=>{const m={id:Math.random().toString(36).slice(2,9),a,n:o.n||freierName(),v:o.v??30,w:o.w||0,k:o.k||0,b:o.b||0,seit:S?.tag||0};m.hp=Math.round(maxHp(m)*(o.hp??1));return m};
export const freierName=()=>{const da=new Set([...(S?.team||[]),...(S?.stall||[]),...(S?.tot||[])].map(m=>m.n));return pick(NAMEN.filter(n=>!da.has(n)))||'Namenlos'};
export const alle=()=>[...S.team,...S.stall];
// Pflege: Futter bringt ein Fünftel, ein Verband die Hälfte, der Stall mit jeder Tageszeit drei Zehntel, eine Nacht fast alles
export const HEIL={futter:.2,verband:.5,stall:.3,liegen:.2},zeitpunkt=()=>S.tag*4+S.ph,heile=(m,a)=>{const v=m.hp;m.hp=Math.min(maxHp(m),m.hp+Math.round(maxHp(m)*a));return m.hp-v},plus=(m,a)=>Math.min(maxHp(m)-m.hp,Math.round(maxHp(m)*a)),nachts=()=>S.mahn>1?.4:.8;
export const stallruhe=()=>{const n=zeitpunkt();for(const m of S.stall){const d=n-(m.rz??n);if(d>0)heile(m,HEIL.stall*d);m.rz=n}for(const m of S.team)delete m.rz};
export const nachtruhe=()=>{for(const m of alle()){heile(m,nachts());if(m.w&&S.tag%2==0){m.w--;m.hp=Math.min(maxHp(m),m.hp+4)}m.v=Math.min(100,m.v+1)}stallruhe()};
// Wo es Verbände gibt, soweit der Ort schon bekannt ist
export const woVerband=()=>{const L=['in der Praxis',...[['goernitz','in Görnitz'],['sued','in Neustadt-Süd'],['sandkrug','in Sandkrug']].filter(q=>S.sicht?.[q[0]]).map(q=>q[1])].slice(0,3);return L.length>1?L.slice(0,-1).join(', ')+' oder '+L[L.length-1]:L[0]};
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
export const sichern=(warten)=>{if(!S||S.ende)return;const d={t:Date.now(),s:S};schreib('p'+platz,JSON.stringify(d));if(!warten)WOLKE.schick(platz)};
export const laden=p=>{const d=plätze()[p];if(!d)return null;platz=p;S=d.s;for(const m of[...(S.team||[]),...(S.stall||[]),...(S.tot||[])])if(m?.n=='Glimmolch')m.n='Glutmolch';return S};
// Gelöschtes bleibt als leerer Eintrag stehen, damit auch das Löschen auf die anderen Geräte kommt
export const löschen=p=>{schreib('p'+p,JSON.stringify({t:Date.now(),s:null}));WOLKE.schick(p)};
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,''),ub=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const api=async(p,b,mehr)=>{const r=await fetch('api/'+p,{method:b===undefined?'GET':'POST',headers:b===undefined?{}:{'content-type':'application/json'},body:b===undefined?undefined:JSON.stringify(b),credentials:'same-origin',...mehr});const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.fehler||'Fehler '+r.status),{code:r.status});return j};
// ---------- Abgleich mit Passkey ----------
// Je Platz merkt sich das Gerät, auf welchem Stand der Wolke es aufbaut (basis) und was es zuletzt geschickt hat (weg).
// So ist immer klar, welche Seite weitergespielt hat. Haben es beide, fragt das Spiel nach, statt etwas zu überschreiben.
const mk=i=>{try{return JSON.parse(lies('sync'+i))||{basis:0,weg:[]}}catch(e){return{basis:0,weg:[]}}},mkS=(i,m)=>schreib('sync'+i,JSON.stringify(m)),uhr=()=>new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
export const WOLKE={da:false,an:false,stand:'',konflikt:[],hier:location.protocol!='file:'&&!/claude/.test(location.hostname),kette:Promise.resolve(),
 // Setzt das Hauptprogramm: Platz, der gerade gespielt wird (oder -1), ob gerade eine Szene läuft, und das Übernehmen im laufenden Spiel
 spielt:()=>-1,beschäftigt:()=>false,übernimm:()=>{},geändert:()=>{},
 nach(f){const p=this.kette.then(f);this.kette=p.catch(()=>{});return p},
 konto(k){if(k&&lies('konto')!=k){for(let i=0;i<3;i++)schreib('sync'+i,null);schreib('konto',k)}},
 // Im Titel nur zeigen, wenn klar ist, dass hier niemand angemeldet ist
 anbieten(){return this.hier&&!this.an&&this.kannPasskey()&&(this.da||!lies('konto'))},
 kannPasskey:()=>!!window.PublicKeyCredential,
 fehler(e){if(e.code==401){this.an=false;this.stand='abgemeldet'}else this.stand='keine Verbindung, wird nachgeholt'},
 async start(){if(!this.hier)return;try{const j=await api('ich');this.da=true;this.an=!!j.an;if(this.an){this.konto(j.konto);await this.abgleich()}else this.geändert()}catch(e){if(!this.da)this.stand='keine Verbindung';else this.fehler(e)}},
 offen(){return plätze().some((l,i)=>l&&l.t!=mk(i).basis)},
 abgleich(){return this.nach(async()=>{const j=await api('stand'),K=[];let neu=0;
  for(let i=0;i<3;i++){const l=plätze()[i],w=j.plaetze?.[i],m=mk(i),lt=l?.t||0,wt=w?.t||0;if(wt&&m.weg.includes(wt))m.basis=wt;
   if(lt==wt){mkS(i,{basis:wt,weg:[]});continue}
   const holen=()=>{neu=1;schreib('p'+i,JSON.stringify(w));mkS(i,{basis:wt,weg:[]})},aktiv=this.spielt()==i;
   if(!w||wt==m.basis){mkS(i,m);await this.sende(i);continue}
   if(!l?.s&&!aktiv){if(l&&lt!=m.basis&&!w.s)mkS(i,{basis:wt,weg:[]});holen();continue}
   if(!w.s){mkS(i,{basis:wt,weg:[]});if(lt==m.basis&&!aktiv)holen();else await this.sende(i);continue}
   if(lt==m.basis&&!aktiv){holen();continue}
   if(lt==m.basis&&!this.beschäftigt()){holen();this.übernimm(i);continue}
   K.push({p:i,w,nur:lt==m.basis})}
  this.konflikt=K;this.stand=K.length?'zwei verschiedene Stände':'abgeglichen um '+uhr();if(neu||K.length)this.geändert()})},
 // Schickt den aktuellen Stand eines Platzes. Der Server nimmt ihn nur, wenn er auf seinem aufbaut
 async sende(i,mehr){const l=plätze()[i],m=mk(i);if(!l||l.t==m.basis)return;m.weg=[...m.weg,l.t].slice(-8);mkS(i,m);const r=await api('stand',{platz:i,t:l.t,s:l.s,basis:m.basis},mehr);if(r.ok){const n=mk(i);mkS(i,{basis:l.t,weg:n.weg.filter(t=>t>l.t)});this.stand='gesichert um '+uhr();return}
  if(m.weg.includes(r.neuer)&&r.neuer!=l.t){mkS(i,{basis:r.neuer,weg:[]});return this.sende(i,mehr)}
  this.stand='zwei verschiedene Stände';this.prüfen=1},
 schick(p){if(!this.an||this['z'+p])return;this['z'+p]=setTimeout(()=>{this['z'+p]=0;if(this.konflikt.some(k=>k.p==p))return;this.nach(()=>this.sende(p)).then(()=>{if(this.prüfen){this.prüfen=0;return this.abgleich()}}).catch(e=>this.fehler(e))},2500)},
 // Beim Weglegen des Geräts: sofort, auch wenn die Seite gleich angehalten wird
 sofort(){if(!this.an)return;for(let i=0;i<3;i++){clearTimeout(this['z'+i]);this['z'+i]=0;const l=plätze()[i];if(!l||l.t==mk(i).basis||this.konflikt.some(k=>k.p==i))continue;this.sende(i,{keepalive:JSON.stringify(l).length<55000}).then(()=>{if(this.prüfen){this.prüfen=0;return this.abgleich()}}).catch(e=>this.fehler(e))}},
 // Zurück im Spiel oder wieder im Netz
 async wieder(){if(!this.hier)return;if(!this.da)return this.start();if(this.an)try{await this.abgleich()}catch(e){this.fehler(e)}},
 // Antwort auf „Welcher Stand gilt?“: hier, dort oder beide
 lösen(k,wie,frei){this.konflikt=this.konflikt.filter(q=>q!=k);const i=k.p,l=plätze()[i];if(wie=='dort'){schreib('p'+i,JSON.stringify(k.w));mkS(i,{basis:k.w.t,weg:[]});return}
  mkS(i,{basis:k.w.t,weg:[]});if(l&&l.t==k.w.t)l.t++;if(wie=='beide')schreib('p'+frei,JSON.stringify({t:Date.now(),s:k.w.s}));this.sofort()},
 // Die Einmal-Fragen holt das Spiel schon beim Öffnen des Fensters. Dann folgt der Passkey direkt auf das Antippen, wie Safari es verlangt
 async vorbereiten(){const[neu,alt]=await Promise.all([api('neu',{}).catch(e=>{if(e.code==403)return{code:1};throw e}),api('login',{})]);return{neu,alt}},
 frage:code=>api('neu',{code}),
 async anlegen(o){const c=await navigator.credentials.create({publicKey:{challenge:ub(o.frage),rp:{name:'Findlinge',id:location.hostname},user:{id:ub(o.nutzer),name:'Findlinge',displayName:'Findlinge'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{residentKey:'required',userVerification:'required'},attestation:'none'}});
  const j=await api('neu2',{id:c.id,schluessel:b64(c.response.getPublicKey()),alg:c.response.getPublicKeyAlgorithm(),daten:b64(c.response.clientDataJSON),auth:b64(c.response.getAuthenticatorData()),nutzer:o.nutzer});this.konto(j.konto);this.an=true;await this.abgleich()},
 async anmelden(o){const c=await navigator.credentials.get({publicKey:{challenge:ub(o.frage),rpId:location.hostname,userVerification:'required'}});const j=await api('login2',{id:c.id,daten:b64(c.response.clientDataJSON),auth:b64(c.response.authenticatorData),sig:b64(c.response.signature)});this.konto(j.konto);this.an=true;await this.abgleich()},
 async abmelden(){await this.kette;if(this.offen())await this.abgleich().catch(()=>{});await api('raus',{});this.an=false;this.konflikt=[];this.stand=''}};
