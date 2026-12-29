// Ohne Netz spielen: Das Programm legt sw.js beim ersten Öffnen ab. Die Stimmen (große Dateien) kommen beim Spielen dazu oder auf Wunsch alle auf einmal
import {DA,VS} from './stimmliste.js';
export const stimmUrl=w=>new URL('../stimme/'+w+'.mp3?v='+(VS[w]||0),import.meta.url).href;
const LAGER='findlinge-stimmen',L=Object.keys(DA),gr=w=>Math.max(0,...Object.values(DA[w]).map(q=>q[0]+q[1]));
export const OFFLINE={kann:location.protocol=='https:'&&'serviceWorker'in navigator&&'caches'in window&&!/claude/.test(location.hostname),lädt:0,da:0,n:L.length,
 async fehlt(){const c=await caches.open(LAGER),F=[];for(const w of L)if(!await c.match(stimmUrl(w)))F.push(w);this.da=L.length-F.length;return F},
 mb:F=>Math.max(1,Math.round(F.reduce((s,w)=>s+gr(w),0)/1e6)),
 bereit:()=>!!navigator.serviceWorker?.controller,
 // Lädt nacheinander, damit das Spiel nebenher flüssig bleibt. Gibt zurück, wie viele Dateien nicht ankamen
 async lade(melde){if(this.lädt)return-1;this.lädt=1;try{await navigator.storage?.persist?.().catch(()=>{});const F=await this.fehlt(),c=await caches.open(LAGER);let ohne=0;for(let i=0;i<F.length;i++){melde?.(i,F.length);try{const u=stimmUrl(F[i]),r=await fetch(u);if(!r.ok)throw 0;await c.put(u,r)}catch(e){if(++ohne>3)break}}const R=await this.fehlt();return R.length}finally{this.lädt=0}}};
