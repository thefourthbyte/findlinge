// Filmmusik, die sich selbst weiterkomponiert, gespielt von echten Instrumenten (Aufnahmen: klang.js, ordner ton/)
import {KLANG} from './klang.js';import {rnd,pick,chance} from './kern.js';
const MOLL=[0,2,3,5,7,8,10],DOR=[0,2,3,5,7,9,10],PHR=[0,1,3,5,7,8,10],MIX=[0,2,4,5,7,9,10];
const MOTIV=[[0,2],[2,1],[1,1],[4,3],[3,1],[2,4]];
const GANG={0:[5,3,2,6],5:[2,3,6],2:[6,5,3],3:[0,4,5],6:[0,2,3],4:[0,5]};
// Fünf Klangwelten. f=Flächen, m=Melodie, t=Tupfer, b=Bass, r=Rhythmus
export const STILE=[
 {id:'nord',n:'Nordische Kammer',k:'Solocello, altes Klavier, wenig Töne, viel Raum',f:['bratschen','cello'],m:['cello','klavier'],t:['klavier','glas'],b:['bass'],r:'leise',dichte:.6,hall:1.1,tempo:.9},
 {id:'orch',n:'Dunkles Orchester',k:'Volle Streicher, Hörner, Pauken. Große Fantasy',f:['geigen','bratschen','cello'],m:['horn','geigen','cello'],t:['harfe','klarinette'],b:['bass','cello'],r:'pauken',dichte:1,hall:1,tempo:1},
 {id:'sage',n:'Sorbische Sage',k:'Geige, Psalter, Hackbrett, Blockflöte, Handtrommel',f:['bratschen','orgel'],m:['violine','blockfloete','psalter'],t:['hackbrett','harfe'],b:['bass'],r:'hand',dichte:.95,hall:.7,tempo:1.08},
 {id:'puls',n:'Pulsierender Thriller',k:'Kurz gestrichene Celli, Zupfer, treibend und kühl',f:['tremolo','bratschen'],m:['klarinette','violine'],t:['klavier','pizz'],b:['bass'],r:'puls',dichte:1,hall:.6,tempo:1.12},
 {id:'orte',n:'Je nach Ort gemischt',k:'Wald nordisch, Spreewald sagenhaft, Werk pulsierend, Höhepunkte orchestral',mix:1}];
const ST={ // g Grundton, t Tempo, s Skala, stil im gemischten Modus, bes = feste Besetzung des Gebäudes
 titel:{g:38,t:56,s:MOLL,stil:'nord'},ort:{g:40,t:60,s:DOR,stil:'nord'},heim:{g:45,t:58,s:DOR,stil:'nord',bes:{m:['klavier'],t:['klavier'],f:['bratschen'],r:0},d:.6},
 gasthof:{g:43,t:84,s:MIX,stil:'sage',bes:{m:['mundharmonika','violine'],t:['hackbrett','pizz'],f:['orgel'],b:['pizz'],r:'hand'},d:1,hall:.35},
 rathaus:{g:41,t:66,s:MOLL,stil:'nord',bes:{m:['klarinette'],t:['pizz'],f:['orgel'],b:['pizz'],r:0},d:.8,hall:.8},
 klinik:{g:42,t:50,s:MOLL,stil:'nord',bes:{m:['glas','klavier'],t:['glas'],f:['tremolo'],b:['bass'],r:0},d:.45,hall:1.2},
 laden:{g:48,t:88,s:MIX,stil:'sage',bes:{m:['klarinette','blockfloete'],t:['pizz','harfe'],f:['bratschen'],b:['pizz'],r:0},d:.9,hall:.3},
 bar:{g:41,t:62,s:DOR,stil:'nord',bes:{m:['klarinette','klavier'],t:['klavier'],f:['cello'],b:['pizz'],r:0},d:.9,hall:.4},
 kirche:{g:38,t:44,s:DOR,stil:'nord',bes:{m:['orgel'],t:['glas'],f:['orgel'],b:['orgel'],r:0},d:.8,hall:1.6,v:.52},
 nahe:{g:41,t:56,s:DOR,stil:'nord',bes:{m:['klavier','violine'],t:['harfe'],f:['bratschen'],b:['bass'],r:0},d:.7},
 stadt:{g:38,t:72,s:MOLL,stil:'puls',d:.8},wald:{g:36,t:54,s:DOR,stil:'nord'},grube:{g:34,t:48,s:PHR,stil:'nord',d:.7},ernst:{g:38,t:52,s:MOLL,stil:'nord'},
 werk:{g:36,t:86,s:PHR,stil:'puls'},spree:{g:38,t:70,s:DOR,stil:'sage'},tiefe:{g:33,t:46,s:PHR,stil:'orch',d:.6},
 // Jeder Ort mit eigener Klangwelt. A und B sind zwei Farben desselben Ortes, die sich in langen Bögen ablösen und überlagern
 kaltenbruck:{g:40,t:60,s:DOR,stil:'nord',A:{m:['cello','klavier'],t:['klavier'],f:['bratschen']},B:{m:['violine','psalter'],t:['harfe','hackbrett'],f:['orgel'],r:'hand'}},
 landstrasse:{g:43,t:66,s:DOR,stil:'nord',d:.75,A:{m:['mundharmonika','klarinette'],t:['pizz'],f:['bratschen'],b:['pizz']},B:{m:['klavier'],t:['glas'],f:['tremolo'],r:'puls'}},
 goernitz:{g:38,t:72,s:MOLL,stil:'nord',d:.85,A:{m:['klarinette','klavier'],t:['pizz','klavier'],f:['cello'],b:['pizz']},B:{m:['violine','klarinette'],t:['harfe'],f:['geigen','bratschen'],b:['bass'],r:'puls'}},
 sued:{g:36,t:80,s:PHR,stil:'puls',d:.8,A:{m:['klarinette'],t:['pizz'],f:['tremolo']},B:{m:['klavier'],t:['glas'],f:['bratschen'],r:0}},
 bruecke:{g:35,t:58,s:PHR,stil:'orch',d:.7,A:{m:['horn'],t:['glas'],f:['tremolo','bratschen'],b:['bass'],r:'pauken'},B:{m:['cello'],t:['klavier'],f:['tremolo'],r:'puls'}},
 kraftwerk:{g:36,t:84,s:PHR,stil:'puls',A:{m:['klarinette'],t:['klavier'],f:['tremolo']},B:{m:['horn','cello'],t:['glas'],f:['geigen','bratschen'],r:'pauken'}},
 uebung:{g:38,t:92,s:MOLL,stil:'puls',d:.8,A:{m:['horn'],t:['pizz'],f:['cello'],r:'puls'},B:{m:['floete'],t:['harfe'],f:['tremolo'],r:'pauken'}},
 dresden:{g:40,t:64,s:MOLL,stil:'orch',A:{m:['geigen','horn'],t:['harfe'],f:['geigen','bratschen','cello'],r:'pauken'},B:{m:['klavier'],t:['klarinette'],f:['cello'],r:0}},
 heide:{g:36,t:54,s:DOR,stil:'nord',A:{m:['cello','floete'],t:['glas','klavier'],f:['bratschen','cello']},B:{m:['floete','blockfloete'],t:['harfe'],f:['orgel'],r:'hand'}},
 hochwald:{g:38,t:70,s:DOR,stil:'sage',A:{m:['violine','psalter'],t:['hackbrett','harfe'],f:['orgel','bratschen']},B:{m:['blockfloete','cello'],t:['glas','harfe'],f:['cello'],r:'leise'}},
 insel:{g:43,t:76,s:DOR,stil:'sage',A:{m:['mundharmonika','violine'],t:['hackbrett','pizz'],f:['orgel'],b:['pizz'],r:'hand'},B:{m:['cello'],t:['harfe'],f:['bratschen'],r:0}},
 restloch:{g:34,t:48,s:PHR,stil:'nord',d:.75,A:{m:['cello','horn'],t:['glas'],f:['tremolo']},B:{m:['psalter','floete'],t:['klavier'],f:['bratschen','cello'],r:'pauken'}},
 altlieske:{g:41,t:50,s:MOLL,stil:'nord',d:.6,A:{m:['klavier'],t:['klavier'],f:['bratschen'],r:0},B:{m:['violine','orgel'],t:['glas'],f:['orgel'],r:0},hall:1.3},
 sohle3:{g:33,t:46,s:PHR,stil:'orch',d:.7,A:{m:['horn','cello'],t:['glas'],f:['cello','tremolo'],r:'pauken'},B:{m:['orgel','psalter'],t:['harfe'],f:['orgel','bratschen'],r:'leise'},hall:1.5},
 amt:{g:41,t:70,s:MOLL,stil:'nord',d:.75,A:{m:['klarinette'],t:['pizz'],f:['orgel'],b:['pizz'],r:0},B:{m:['klavier'],t:['klavier'],f:['cello'],r:0},hall:.6},
 landtag:{g:38,t:58,s:MOLL,stil:'orch',d:.75,A:{m:['horn','geigen'],t:['klavier'],f:['bratschen','cello'],r:'pauken'},B:{m:['cello'],t:['glas'],f:['tremolo'],r:'puls'}},
 kampf:{g:38,t:116,s:MOLL,stil:'puls',k:1},mensch:{g:36,t:108,s:PHR,stil:'puls',k:1},boss:{g:33,t:96,s:PHR,stil:'orch',k:1}};
// ---------- Leitmotive: [Stufe, Schläge], je zwei Hälften zu acht Schlägen, h = Harmonie je Takt ----------
const LEIT={
 findling:{a:[[0,1.5],[2,.5],[4,2],[3,1],[2,1],[1,2]],b:[[0,1.5],[2,.5],[6,2],[4,1],[3,.5],[2,.5],[0,2]],h:[0,5,3,4]},
 falk:{a:[[4,2],[1,1],[2,1],[0,3],[-1,1]],b:[[4,2],[3,1],[1,1],[-3,4]],h:[0,3,5,4]},
 juna:{a:[[2,.5],[4,.5],[7,1],[6,.5],[4,.5],[5,1],[4,2],[2,2]],b:[[2,.5],[4,.5],[7,1],[8,1],[6,1],[7,4]],h:[0,2,5,4]},
 amt:{a:[[0,1],[1,1],[0,1],[-1,1],[0,2],[4,2]],b:[[3,1],[4,1],[3,1],[1,1],[0,4]],h:[0,0,5,4]},
 neuwerk:{a:[[0,.5],[0,.5],[1,1],[0,2],[0,.5],[0,.5],[5,1],[4,2]],b:[[3,1],[1,1],[2,2],[1,4]],h:[0,1,0,5]},
 sage:{a:[[4,.75],[5,.25],[4,1],[2,1],[0,1],[1,.75],[2,.25],[1,1],[-1,2]],b:[[4,.75],[5,.25],[7,1],[6,1],[4,1],[2,1],[1,1],[0,2]],h:[0,3,6,0]},
 mira:{a:[[0,1],[4,2],[3,1],[2,1.5],[1,.5],[2,2]],b:[[0,1],[5,2],[4,1],[2,1],[1,1],[0,2]],h:[0,5,2,4]},
 tessa:{a:[[7,3],[6,1],[4,3],[3,1]],b:[[2,3],[1,1],[0,4]],h:[0,5,1,4]}};
const LORT={titel:'findling',kaltenbruck:'findling',heim:'mira',praxis:'mira',nahe:'mira',gasthof:'sage',hochwald:'sage',insel:'sage',goernitz:'amt',amt:'amt',rathaus:'amt',landtag:'amt',dresden:'amt',kraftwerk:'neuwerk',werk:'neuwerk',sohle3:'tessa',restloch:'findling',altlieske:'juna',sued:'juna',heide:'falk',uebung:'tessa',bruecke:'tessa',landstrasse:'falk',boss:'findling',mensch:'falk',kampf:'findling'};
const LPERS={falk:'falk',juna:'juna',robin:'juna',mira:'mira',voss:'amt',krahl:'amt',reiss:'neuwerk',forscher:'neuwerk',thaden:'neuwerk',edda:'sage',toni:'sage',noack:'sage',poeschel:'sage',fischer:'sage',lorenz:'sage',demir:'tessa',gabi:'sage'};
// ---------- Szenen: legen sich für eine Weile über die Musik des Ortes ----------
// i Anfangsspannung, z Zielspannung, dauer in Sekunden, fx erster Akzent
const SZ={
 fund:{i:.35,z:.7,dauer:34,t:66,s:PHR,m:['klarinette','cello'],tu:['pizz','klavier'],f:['tremolo','bratschen'],b:['bass'],r:'ticken',ein:'frage'},
 entscheidung:{i:.3,z:.8,dauer:90,t:58,s:PHR,m:[],tu:['glas'],f:['tremolo','cello'],b:['bass'],r:'herz',ein:'zug'},
 trauer:{i:.25,z:.55,dauer:70,t:46,s:MOLL,m:['cello','klavier'],tu:['klavier'],f:['bratschen','orgel'],b:['cello'],r:0,ein:'glocke',hall:1.5},
 nähe:{i:.3,z:.6,dauer:48,t:60,s:DOR,m:['violine','klavier'],tu:['harfe','klavier'],f:['geigen','bratschen'],b:['cello'],r:0},
 gefahr:{i:.55,z:.95,dauer:26,t:92,s:PHR,m:[],tu:['pizz'],f:['tremolo'],b:['bass'],r:'jagd',ein:'zug'},
 krieg:{i:.5,z:.9,dauer:46,t:70,s:PHR,m:['horn'],tu:['glas'],f:['tremolo','cello','bratschen'],b:['bass'],r:'marsch',ein:'schlag'},
 ankunft:{i:.5,z:.85,dauer:30,t:0,m:0,tu:0,f:['geigen','bratschen','cello'],b:['bass'],r:'pauken',ein:'becken'},
 sieg:{i:.6,z:.2,dauer:16,t:72,s:DOR,m:['horn','cello'],tu:['harfe'],f:['bratschen','geigen'],b:['bass'],r:0},
 niederlage:{i:.3,z:.1,dauer:26,t:44,s:MOLL,m:['cello'],tu:['klavier'],f:['orgel'],b:['cello'],r:0,ein:'glocke',hall:1.5}};
const WORT=[['krieg',/\b(Krieg|Mobilmachung|Raketen?|Front|einberufen|Kriegsrecht|Sirenen?)\b/],['trauer',/(atmet nicht mehr|ist tot\b|ist gestorben|begraben|Beerdigung|zudeckst|starb\b)/],['fund',/(Transponder|Einstich|Kanüle|Protokoll fehlt|gefälscht|Beweis|Seriennummer|NW-K)/]];
// ---------- Kampf: ein Charakter, viele Stücke ----------
// g Tonhöhe, t Tempo, o Laufmuster (null = Pause), oi dessen Instrumente, tri Dreiertakt, p Trommelmuster, m führende Stimmen, h Harmonien, form Ablauf, ein Einleitung, f Flächen
const KV=[
 {n:'Treibjagd',g:0,t:1,o:[0,0,2,0,4,0,2,1],oi:['spic'],p:[[0,1.5,3],[0,1,2.5],[0,1.5,2.5,3.5]],m:['horn','violine','geigen'],f:['tremolo','bratschen'],ein:'zug',form:['treib','treib','thema1','thema2','treib','bruch','thema1','thema2']},
 {n:'Hinkender Schritt',g:3,t:.95,s:PHR,o:[0,2,4,0,2,4,1,0],oi:['spic','pizz'],p:[[0,1.5,3],[0,1.5,3,3.5],[0,.75,1.5,3]],m:['cello','horn','violine'],h:[0,1,0,6],f:['bratschen','cello'],ein:'trommel',form:['treib','thema1','thema2','treib','bruch','treib','thema1','thema2']},
 {n:'Wilder Tanz',g:5,t:1.03,s:DOR,tri:1,o:[0,4,2,0,4,2,3,5,4,1,4,2],oi:['hackbrett','spic'],hand:1,p:[[0,.667,1.333,2,2.667,3.333],[0,1.333,2,3.333],[0,.667,2,2.667,3.333]],m:['violine','blockfloete','geigen'],h:[0,3,6,0],l:'sage',f:['orgel','bratschen'],ein:'geige',form:['treib','thema1','thema2','thema1','treib','bruch','thema2','treib']},
 {n:'Belauern',g:-2,t:.80,s:PHR,o:[0,null,null,1,0,null,3,null],oi:['pizz','cello'],leise:1,p:[[0,.38,2,2.38],[0,.38,2,2.38,3.5],[0,.38,2,3]],m:['klarinette','cello','violine'],h:[0,0,1,0],f:['tremolo'],ein:'stille',form:['treib','treib','thema1','bruch','treib','thema2','treib','thema1']},
 {n:'Sturmlauf',g:2,t:1.10,o:[0,1,2,3,4,3,2,1],oi:['spic'],voll:1,p:[[0,1,2,3],[0,.5,1.5,2,3],[0,1.5,2,2.5,3.5]],m:['geigen','horn','violine'],h:[0,5,3,4],f:['geigen','bratschen'],ein:'zug',form:['treib','thema1','thema2','treib','treib','bruch','thema1','thema2']},
 {n:'Kalte Glocken',g:-3,t:.96,o:[0,4,7,4,8,7,4,2],oi:['klavier','spic'],hoch:12,p:[[0,2.5],[0,1.5,3],[0,3,3.5]],m:['horn','klarinette','glas'],h:[0,2,5,4],f:['tremolo','cello'],ein:'glocke',form:['treib','treib','thema1','thema2','bruch','treib','thema2','thema1']},
 {n:'Schwerer Tritt',g:-5,t:.88,s:PHR,o:[0,0,null,0,0,null,1,0],oi:['spic','cello'],schwer:1,p:[[0,1,2,3,3.5],[0,.5,2,2.5],[0,1.5,2,3,3.25,3.5]],m:['horn','cello','bratschen'],h:[0,0,5,1],f:['cello','tremolo'],ein:'trommel',form:['treib','thema1','treib','thema2','bruch','thema1','thema2','treib']},
 {n:'Gejagte Harfe',g:1,t:1.06,s:DOR,o:[0,2,4,7,6,4,2,4],oi:['harfe','spic'],hoch:12,p:[[0,1.5,2.5],[0,.75,2,2.75],[0,1.5,3,3.5]],m:['violine','horn','floete'],h:[0,6,3,4],f:['bratschen','geigen'],ein:'geige',form:['thema1','thema2','treib','treib','bruch','thema1','thema2','treib']}];
const KAUS={boss:['Wilder Tanz','Gejagte Harfe'],mensch:['Wilder Tanz','Gejagte Harfe','Kalte Glocken']};// passt dort nicht
const GVAR=[{t:92,o:[0,0,1,0,0,3,1,0],i:'spic'},{t:78,o:[0,null,1,null,0,null,null,3],i:'pizz',herz:1},{t:104,o:[0,1,0,3,0,1,4,3],i:'spic'},{t:84,o:[0,null,0,1,null,0,4,null],i:'cello',herz:1},{t:96,o:[4,0,3,0,1,0,3,1],i:'klavier'}];
// Aus einem gemischten Stapel ziehen: Erst wenn alle dran waren, kommt eines wieder, und nie zweimal dasselbe nacheinander
const zieh=(m,k,L)=>{let q=m[k]||[];if(!q.length){q=[...L.keys()];for(let i=q.length-1;i>0;i--){const j=rnd(i+1);[q[i],q[j]]=[q[j],q[i]]}if(L.length>1&&q.at(-1)===m[k+'_'])q.unshift(q.pop())}const i=q.pop();m[k]=q;m[k+'_']=i;return L[i]};
export const TON={an:true,laut:1.3,jetzt:null,stil:4,buf:{},
 wach(){if(!this.c){try{try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}const A=window.AudioContext||window.webkitAudioContext,c=this.c=new A();this.m=c.createGain();this.m.gain.value=0;const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=4;const lim=c.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=2;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.09;const zu=c.createGain();zu.gain.value=.86;this.m.connect(k).connect(lim).connect(zu).connect(c.destination);
   const n=c.sampleRate*3.6|0,b=c.createBuffer(2,n,c.sampleRate);for(let q=0;q<2;q++){const d=b.getChannelData(q);let l=0;for(let i=0;i<n;i++){const x=i/n;l=l*(.35+x*.45)+(Math.random()*2-1)*(.65-x*.45);d[i]=l*Math.pow(1-x,2.8)}}
   this.h=c.createConvolver();this.h.buffer=b;this.hg=c.createGain();this.hg.gain.value=.8;this.h.connect(this.hg).connect(this.m);this.d=c.createGain();this.d.gain.value=.9;this.d.connect(this.m);this.mus=c.createGain();this.mus.connect(this.d);this.musH=c.createGain();this.musH.connect(this.h);this.neuBus(0);this.fxg=c.createGain();this.fxg.gain.value=.5;this.fxg.connect(this.m);
   const r=this.rb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),e=r.getChannelData(0);for(let i=0;i<e.length;i++)e[i]=Math.random()*2-1;this.m.gain.linearRampToValueAtTime(this.an?this.laut:0,c.currentTime+.35);this.hole('schlag');if(this.jetzt)this.besetze()}catch(e){this.c=null}}
  if(this.c&&this.c.state!='running')this.c.resume().catch(()=>{})},
 // Jede Szene spielt auf eigener Spur, damit sie sauber überblendet
 neuBus(weg=2.5){const c=this.c;if(!c)return;const a=this.bus;if(a){a.gain.cancelScheduledValues(c.currentTime);a.gain.setTargetAtTime(.0001,c.currentTime,weg/3);setTimeout(()=>{try{a.disconnect()}catch(e){}},(weg*2+4)*1000)}const b=this.bus=c.createGain();b.gain.value=this.sz?1:ST[this.jetzt]?.v||1;b.connect(this.mus);b.connect(this.musH)},
 duck(v,z=.35){if(this.mus&&this.c)for(const g of[this.mus,this.musH])g.gain.setTargetAtTime(v,this.c.currentTime,z)},
 stumm(v){this.an=!v;if(this.c)this.m.gain.setTargetAtTime(v?0:this.laut,this.c.currentTime,.2)},
 // Aufnahmen erst laden, wenn eine Stimmung sie braucht
 async hole(n){if(this.buf[n]||!(this.c||this.oc))return;this.buf[n]=1;try{const r=await fetch(new URL('../ton/'+n+'.mp3',import.meta.url));if(!r.ok)throw r.status;this.buf[n]=await new Promise(async(ok,no)=>(this.c||this.oc).decodeAudioData(await r.arrayBuffer(),ok,no))}catch(e){this.buf[n]=null;this.fehlt=(this.fehlt||0)+1}},
 // Vor der ersten Berührung schon laden und entschlüsseln, damit die Musik sofort einsetzen kann
 vorladen(){const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!this.c&&O)try{this.oc=new O(2,1,44100)}catch(e){}this.vl=Promise.all(['schlag','bass','cello','tremolo','klavier','glas','geigen','horn','bratschen','harfe','spic'].map(n=>this.hole(n)));return this.vl},
 // Musik zum Vorspann, auf das Bild geschrieben: Atem und Herzschlag im Dunkeln, das Auge öffnet sich, der Sturz in die Pupille, die Ankunft
 vorspann(){const c=this.c;if(!c||c.state!='running')return 0;const g=ST.titel.g,t=c.currentTime+.06,N=(i,n,a,d,v,o)=>this.note(i,n,t+a,d,v,o),S_=(i,a,v,r=1)=>this.schlag(i,t+a,v,r,1);
  N('bass',g-12,0,4.3,.42,{ein:.5,an:.35,aus:1});N('tremolo',g+12,0,2.4,.13,{ein:1,an:.3,aus:1,hell:1400});for(const a of[0,.36,1.5,1.86])S_(8,a,a%1.5?.26:.42,.6);
  N('glas',g+36,.3,3,.34);N('klavier',g+24,.32,3,.36);N('cello',g+12,.4,1.15,.46,{ein:.25,aus:.4});N('cello',g+15,1.5,.42,.42,{ein:.08,aus:.3});N('cello',g+19,1.9,1.7,.5,{ein:.08,aus:1});N('bratschen',g+12,.5,2.4,.2,{ein:.8,an:.4,aus:1,hell:2600});
  N('klavier',g+37,1.62,2.2,.36);N('klavier',g+36,1.72,2.2,.22);S_(6,1.62,.16);
  N('tremolo',g+24,2.1,2.35,.42,{ein:2,an:.06,aus:.18});N('tremolo',g+31,2.5,1.95,.34,{ein:1.7,an:.06,aus:.18});N('geigen',g+36,2.3,2.15,.36,{ein:2,an:.05,aus:.18});N('geigen',g+37,3.2,1.25,.3,{ein:1.1,an:.05,aus:.18});N('horn',g,2.6,1.85,.42,{ein:1.4,an:.12,aus:.2});
  {let a=2.2,d=.3;while(a<4.42){N('spic',g+(d<.12?12:0),a,.2,.12+.42*((a-2.2)/2.2)**1.6);a+=d;d=Math.max(.085,d*.885)}for(let q=0;q<14;q++)S_(q%2?5:6,3.1+q*.095,.03+.026*q)}
  S_(0,4.5,.58,.85);S_(4,4.5,.3,.75);S_(11,4.48,.22,.8);N("bass",g-12,4.5,5,.5,{ein:.03,aus:2.5});N('cello',g,4.5,4.6,.46,{ein:.06,aus:2});N('bratschen',g+19,4.5,4.6,.3,{ein:.15,aus:2});N('geigen',g+24,4.5,4.6,.3,{ein:.2,aus:2});N('geigen',g+27,4.55,4.4,.22,{ein:.3,aus:2});
  [[0,1.5],[3,.5],[7,2],[5,1],[3,1],[2,2.4]].reduce((x,[z,l])=>{N('horn',g+12+z,4.62+x*.62,l*.62,.46,{ein:.06,aus:.5});N('cello',g+12+z,4.62+x*.62,l*.62,.26,{ein:.06,aus:.5});return x+l},0);[0,7,12,15,19,24,27,31].forEach((z,q)=>N('harfe',g+12+z,4.6+q*.085,2,.24));S_(1,7.1,.3);
  this.nx=t+9.7;this.schritt=3;this.farbe=1;this.besetze();return t},
 // Wer den Vorspann überspringt, landet auf der Ankunft
 sprung(){const c=this.c;if(!c||c.state!='running')return;const g=ST.titel.g;this.neuBus(.5);const t=c.currentTime+.05;this.schlag(0,t,.8,.85,1);this.schlag(11,t,.24,.8,1);this.note('bass',g-12,t,4,.5,{ein:.03,aus:2});this.note('cello',g+12,t,3.6,.4,{ein:.1,aus:1.6});this.note('geigen',g+27,t,3.6,.26,{ein:.2,aus:1.6});this.note('klavier',g+24,t,3,.34);this.nx=t+3.2;this.schritt=5},
 bereit(n){return this.buf[n]&&this.buf[n]!==1},
 f:n=>440*2**((n-69)/12),
 // Ein Ton: nächste Aufnahme, leicht gestimmt, weicher Ansatz, langes Halten über Nachschlag der Aufnahme
 note(ins,n,t,d,v,o={}){if(!this.bereit(ins)){this.hole(ins);return}const K=KLANG[ins];while(n<K[0][0]-5)n+=12;while(n>K.at(-1)[0]+6)n-=12;let k=K[0];for(const q of K)if(Math.abs(q[0]-n)<Math.abs(k[0]-n))k=q;const rate=2**((n-k[0])/12)*(1+(Math.random()-.5)*.0025),L=k[2]/rate,c=this.c;
  const kurz=['klavier','pizz','spic','harfe','hackbrett','glas'].includes(ins),g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=o.hell||9000;const pan=c.createStereoPanner?c.createStereoPanner():null;if(pan)pan.pan.value={geigen:-.4,violine:-.25,bratschen:.15,cello:.35,bass:.45,horn:-.3,klavier:-.1,harfe:.4,hackbrett:.3,floete:-.15,blockfloete:-.2,psalter:.25,klarinette:.2,spic:.3,pizz:.3,tremolo:-.35}[ins]||0;
  lp.connect(g);(pan?(g.connect(pan),pan):g).connect(o.dir?this.d:this.bus||this.d);if(o.dir)(pan||g).connect(this.h);
  const spiel=(ab,off,dauer,ein,aus)=>{const s=c.createBufferSource(),e=c.createGain();s.buffer=this.buf[ins];s.playbackRate.value=rate;e.gain.setValueAtTime(.0001,ab);e.gain.linearRampToValueAtTime(1,ab+ein);e.gain.setValueAtTime(1,Math.max(ab+ein,ab+dauer-aus));e.gain.linearRampToValueAtTime(.0001,ab+dauer);s.connect(e).connect(lp);s.start(ab,k[1]+off,dauer*rate+.05);s.stop(ab+dauer+.05)};
  const A=o.ein??(kurz?.004:.25);if(kurz){g.gain.value=v;spiel(t,0,Math.min(L,d+(ins=='klavier'?2.5:1.2)),A,Math.min(.6,L*.4));return}
  const R=o.aus??.9,ges=d+R;g.gain.setValueAtTime(v*(o.an??.6),t);g.gain.linearRampToValueAtTime(v,t+Math.min(d*.5,2));g.gain.setValueAtTime(v,Math.max(t+Math.min(d*.5,2),t+d-R*.2));g.gain.exponentialRampToValueAtTime(.0008,t+ges);
  let x=0,off=0,i=0;const st=Math.max(1.2,L-1.6);while(x<ges&&i<9){const rest=ges-x,dd=Math.min(L-off/rate,rest+.05);if(dd<.1)break;spiel(t+x,off,dd,i?.8:A,Math.min(.8,dd*.4));x+=dd-.8;off=Math.min(1.1*rate,k[2]*.3);i++;if(rest<=dd)break}},
 schlag(i,t,v,rate=1,mus){if(!this.bereit('schlag'))return;const k=KLANG.schlag[i],c=this.c,s=c.createBufferSource(),g=c.createGain();s.buffer=this.buf.schlag;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);if(mus&&this.bus)g.connect(this.bus);else{g.connect(this.d);g.connect(this.h)}s.start(t,k[1],k[2])},
 // ph Tageszeit, druck Kriegsgefahr 0–1: beides färbt die Musik des Ortes
 um:{ph:1,druck:0},farbe:0,
 besetze(){const s=ST[this.jetzt];if(!s)return;const w=STILE.find(x=>x.id==s.stil),F=this.farbe?s.B:s.A;this.B={...w,...(s.bes||{}),...(F||{})};const Z=this.sz&&SZ[this.sz];if(this.farbe==2)this.B={...this.B,m:[...s.A.m,...s.B.m],t:[...s.A.t,...s.B.t],f:[...new Set([...s.A.f,...s.B.f])].slice(0,3)};if(!s.k&&this.um.ph==3&&s.A)this.B={...this.B,dichte:(this.B.dichte||1)*.8,tempo:.93,t:[...this.B.t,'glas']};if(!s.k&&this.um.druck>.6&&['kaltenbruck','goernitz','sued','landstrasse','bruecke'].includes(this.jetzt))this.B={...this.B,r:'puls',f:[...(this.B.f||[]).slice(0,2),'tremolo']};if(Z)this.B={...this.B,...(Z.m?{m:Z.m}:{}),...(Z.tu?{t:Z.tu}:{}),f:Z.f,b:Z.b,r:Z.r,tempo:1,dichte:1};if(this.B.r=='jagd'||this.B.r=='marsch')this.hole('spic');if(!s.k)this.hole('horn');if(s.k){this.B.spic=1;this.hole('spic');this.hole('horn');const v=this.kv;if(v){this.B={...this.B,f:v.f};for(const i of[...v.oi,...v.m,...v.f,'bass','tremolo'])this.hole(i)}}if(this.B.r=='puls')this.hole('spic');for(const k of['f','m','t','b'])(this.B[k]||[]).forEach(n=>this.hole(n));if(this.hg)this.hg.gain.setTargetAtTime(.8*(Z?.hall??s.hall??w.hall),this.c.currentTime,1)},
 gibt:n=>!!ST[n],
 spiel(n,neu){if(this.jetzt==n&&!neu||!ST[n])return;if(this.jetzt&&!ST[this.jetzt].k)this.vorher=this.jetzt;if(ST[n].k){this.kv=zieh(this.kst=this.kst||{},n,KV.filter(v=>!(KAUS[n]||[]).includes(v.n)));this.kdr=rnd(4)}this.jetzt=n;this.sz=null;this.kl=0;this.sg=.15;this.schritt=ST[n].k?0:1;this.halb=0;this.spann=0;this.lm=null;if(this.c)this.neuBus(ST[n].k?.5:3);this.grad=0;this.teil=null;this.rest=0;this.n=0;this.farbe=0;this.bogen=16;if(this.c){this.besetze();if(this.nx)this.nx=Math.max(this.c.currentTime+(ST[n].k?.05:.4),this.nx-5)}},
 st(z,o=0){const s=ST[this.jetzt],k=s.s,n=k.length;return s.g+k[((z%n)+n)%n]+12*Math.floor(z/n)+o},
 tick(){this.spann=(this.spann||0)*.94;const c=this.c;if(this.halt||!c||!this.an||c.state!='running'||!this.jetzt||document.hidden)return;if(!this.nx||this.nx<c.currentTime-1)this.nx=c.currentTime+.2;while(this.nx<c.currentTime+.9)this.takt(this.nx)},
 // ---------- Regie: Szene setzen, Spannung führen, Leitmotiv ansagen ----------
 szene(n,mehr={}){const Z=SZ[n];if(!Z||this.jetzt&&ST[this.jetzt]?.k&&!mehr.auchKampf)return;if(this.sz==n){this.szEnde=(this.c?.currentTime||0)+Z.dauer;return}const rang={ankunft:0,nähe:1,fund:2,gefahr:2,entscheidung:2,krieg:3,trauer:4,niederlage:4,sieg:3};if(this.sz&&(rang[this.sz]||0)>(rang[n]||0)&&this.c&&this.c.currentTime<this.szEnde-8)return;
  this.sz=n;if(n=='gefahr'){this.gv=zieh(this.kst=this.kst||{},'gefahr',GVAR);this.hole(this.gv.i)}this.szEnde=(this.c?.currentTime||0)+(mehr.dauer||Z.dauer);this.szAb=this.c?.currentTime||0;this.sg=Z.i;this.rest=0;this.teil=null;this.schritt=0;this.grad=0;if(!this.c)return;this.neuBus(n=='ankunft'?4:1.6);this.besetze();const t=this.c.currentTime+.08;this.nx=t+(Z.ein=='zug'?.2:1.1);this.akzent(Z.ein,t)},
 szeneAus(n){if(!this.sz||n&&this.sz!=n)return;this.sz=null;this.rest=0;this.teil=null;this.schritt=0;if(!this.c)return;this.neuBus(4);this.besetze();this.nx=Math.max(this.nx||0,this.c.currentTime+1.4)},
 akzent(a,t){const g=ST[this.jetzt]?.g||38;({frage:()=>{this.note('klavier',g+36,t,2,.4);this.note('klavier',g+37,t+.55,3,.34);this.note('tremolo',g+24,t,3,.2,{ein:1.4})},zug:()=>{this.note('tremolo',g+12,t,3.4,.42,{ein:2.4,an:.1});this.schlag(6,t+2.2,.3,1,1)},glocke:()=>{this.note('glas',g+24,t,4,.4);this.note('klavier',g,t,5,.5)},schlag:()=>{this.schlag(0,t,.8,.8,1);this.schlag(4,t,.5,.7,1);this.note('horn',g+12,t+.1,4,.4)},becken:()=>{this.schlag(11,t+.4,.22,.8,1);this.note('geigen',g+24,t,4,.26,{ein:2.4,an:.1})}})[a]?.()},
 // Text und Sprechende steuern mit: Wortlaut löst Szenen aus, Personen bringen ihr Motiv mit
 wort(x,wer){if(!this.jetzt||ST[this.jetzt]?.k)return;for(const[n,re]of WORT)if(re.test(x)&&this.sz!=n&&(this.wz?.[n]||0)<Date.now()){(this.wz=this.wz||{})[n]=Date.now()+90000;return this.szene(n)}},
 person(p){const l=LPERS[p];if(!l||this.lp==p)return;this.lp=p;if((this.lz||0)>Date.now())return;this.lz=Date.now()+45000;this.lm=l;this.rest=0;this.teil=null;this.schritt=3},
 takt(t){const s0=ST[this.jetzt],Z=this.sz&&(this.sz=='gefahr'&&this.gv?{...SZ.gefahr,t:this.gv.t}:SZ[this.sz]);if(Z&&t>this.szEnde){this.szeneAus();return}const s=Z?{...s0,t:Z.t||s0.t,s:Z.s||s0.s,d:1}:s0,B=this.B||(this.besetze(),this.B),D=(B.dichte||1)*(s.d||1),N=(i,n,a,d,v,o)=>i&&this.note(i,n,a,d,v,o),F=B.f||[],bs=pick(B.b||['bass']);
  const L0=LEIT[this.lm||LORT[this.jetzt]||'findling'];
  // Spannung: 0 fast nichts, 1 volles Orchester. Szenen laufen auf ihr Ziel zu, Orte atmen in langen Bögen
  if(Z){const q=Math.min(1,(t-this.szAb)/(this.szEnde-this.szAb)*1.5);this.sg+=((Z.i+(Z.z-Z.i)*q)-this.sg)*.3}
  const st=this.schritt=(this.schritt||0);
  if(!s.k){
   // Dramaturgie eines Ortes: 18 Takte vom Atmen über Motiv und Höhepunkt zurück in die Stille
   const PLAN=[['stille',.08],['fläche',.15],['fläche',.2],['tupfer',.25],['tupfer',.3],['thema1',.38],['thema2',.42],['fläche',.36],['thema1',.55],['thema2',.62],['steigern',.74],['steigern',.86],['höhe1',1],['höhe2',.92],['nachklang',.5],['fläche',.28],['nachklang',.16],['stille',.05]];
   const ZP={entscheidung:['steigern','liegen','steigern','liegen'],gefahr:['steigern','steigern'],trauer:['nachklang','thema1','thema2','fläche','thema1','thema2','nachklang'],krieg:['liegen','thema1','thema2','steigern'],fund:['tupfer','thema1','thema2','steigern'],nähe:['tupfer','thema1','thema2','höhe1','höhe2','nachklang'],ankunft:['höhe1','höhe2','nachklang','fläche'],sieg:['höhe1','höhe2','nachklang'],niederlage:['nachklang','thema1','thema2','nachklang']};
   let T,I;if(Z){const P=ZP[this.sz];T=P[st%P.length];I=this.sg}else{const P=PLAN[st%PLAN.length];T=P[0];I=P[1]*(.7+.3*D);if(st%PLAN.length==0&&s0.A){this.farbe=(this.farbe+1+rnd(2))%3;this.besetze();if(st)this.lm=null}I=Math.min(1,I+this.spann*.35);if(this.spann>.5&&T=='stille')T='liegen'}
   this.teil=T;const rit=T=='nachklang'?1.12:T=='steigern'?.96:1,b=60/(s.t*(B.tempo||1))*rit,L=b*4,h=st%4,g=(T=='liegen')?0:L0.h[h%L0.h.length],P=(z,o)=>this.stz(s,z,o),th=T.endsWith('1')?L0.a:L0.b;
   // Bass und Flächen: Lautstärke, Helligkeit und Lage folgen der Spannung
   if(T!='stille'&&(T!='tupfer'||h%2==0))N(bs,P(g,0),t,bs=='pizz'?.8:L*1.05,(.16+.34*I),{ein:.4,aus:1.6});
   if(I>.7&&bs!='pizz')N('cello',P(g,12),t,L,.14*I,{ein:.3,aus:1});
   if(!['stille','tupfer'].includes(T)){const lag=[[0,12],[4,12],[2,24],[7,12],[4,24],[0,24],[2,36]],mm=I<.3?1:I<.6?2:3,cre=T=='steigern'||T=='liegen';F.forEach((ins,i)=>{for(let q=0;q<mm;q++){const[z,o]=lag[(i*2+q)%(I>.8?7:5)];N(ins,P(g+z,o),t+Math.random()*.08,L*(cre?1:.98),(.07+.15*I)*(.85+Math.random()*.3),{ein:cre?L*.6:.5,an:cre?.25:.6,aus:1.5,hell:900+5200*I})}})}
   // Tupfer
   const tup=(k,v)=>{const i=pick(B.t||['klavier']),L_=[0,2,4,7,9],a=rnd(3);for(let q=0;q<k;q++)N(i,P(g+L_[(a+q*(chance(.5)?1:2))%5],24),t+b*(q*4/k+(q?0:0)),b*1.6,v*(q?.75:1))};if(T=='tupfer')tup(pick([2,3,4]),.27);if(T=='stille'&&chance(.7))tup(1,.24);if(T=='fläche'&&chance(.5*D))tup(2,.17);if(T=='nachklang')tup(2,.2);if(T.startsWith('höhe')&&B.t?.length){for(let q=0;q<8;q++)N(B.t[0],P(g+[0,2,4,7,4,2,7,4][q],24),t+q*b/2,b,.13)}
   // Thema: Das Motiv läuft über zwei Takte, beim Höhepunkt in Oktaven mit Gegenstimme
   if(/^(thema|höhe)/.test(T)&&B.m?.length){const zwei=T.endsWith('2'),mi=B.m[(this.mz||0)%B.m.length],hoch=['violine','floete','blockfloete','psalter','geigen','glas'].includes(mi)?24:['klavier','klarinette','mundharmonika'].includes(mi)?24:12;if(!this.halb){const spielM=(ins,o,v,le=1,ve=0)=>{let x=ve;for(const[z,l]of th){N(ins,P(z,o),t+x*b+(Math.random()-.5)*.02,l*b*le,v*(z>=4?1.08:.95),{ein:.07,aus:.6});x+=l}};spielM(mi,hoch,.26+.2*I);if(T.startsWith('höhe')){spielM('geigen',24,.2,1);spielM('horn',12,.26);if(zwei)spielM('cello',12,.18)}else if(I>.5)spielM(B.m[((this.mz||0)+1)%B.m.length],hoch==24?12:24,.12);this.halb=1;this.rest=1}else this.halb=0;if(!this.halb){}}else this.halb=0;
   // Schlagwerk
   const S_=(i,x,v,ra)=>this.schlag(i,t+x*b,v,ra,1);if(T=='steigern'&&(!Z||B.r!='herz')){for(let q=0;q<8;q++)S_(q%2?5:6,q/2,.05+.02*q*(.4+I))}if(T=='höhe1'){S_(0,0,.55);S_(11,0,.2);S_(1,2,.3)}if(T=='höhe2')S_(0,0,.4);
   if(B.r=='pauken'&&h%2==0&&I>.35&&chance(.6))S_(chance(.5)?0:1,0,.18+.2*I);if(B.r=='leise'&&chance(.15))S_(pick([2,5,6]),0,.16);if(B.r=='hand'&&I>.24&&T!='nachklang')for(const x of[[0,1.5,2,3],[0,1,2.5,3],[0,.75,2,3.5]][h%3])S_(x?pick([9,10]):8,x,(x?.12:.24)*(.6+.6*I));
   if(B.r=='herz')for(const x of[0,.38,2,2.38])S_(8,x,(x%2?.2:.36)*(.5+.7*I),.62);if(B.r=='ticken')for(let q=0;q<8;q++)N('pizz',P(q%4==3?4:0,12),t+q*b/2,.3,(q%4?.1:.2)*(.6+.6*I));
   if(B.r=='jagd'){const G=this.gv||GVAR[0],n=G.i=='spic'?16:8;for(let q=0;q<n;q++){const z=G.o[q%8];if(z!=null)N(G.i,P(z,(q%16>11&&n>8?12:0)+(G.i=='klavier'?0:0)),t+q*b*4/n,G.i=='cello'?.3:.22,(q%4?.2:.4)*(.5+.6*I)*(G.i=='spic'?1:1.25),G.i=='cello'?{ein:.03,aus:.15}:{})}if(G.herz)for(const x of[0,.38,2,2.38])S_(8,x,(x%2?.2:.36)*(.5+.7*I),.62)}if(B.r=='jagd'&&h%2)S_(0,0,.4);
   if(B.r=='marsch'){for(const x of[0,1,1.5,2,3,3.25,3.5,3.75])S_(x%1?5:3,x,.09+.1*I,.8);if(h%2==0)S_(0,0,.4)}
   if(B.r=='puls'&&I>.22&&T!='nachklang')for(let i=0;i<8;i++)if(i!=5)N('spic',P(g+(i%4==3?4:0),i%8>5?12:0),t+i*b/2,.4,(i%4?.14:.24)*(.5+.7*I));
   if(this.halb==1){this.schritt=st;this.halb=2;if(chance(.5))this.mz=(this.mz||0)+1}else{this.schritt=st+1;this.halb=0}
   this.nx+=L;return}
  // ---------- Kampf: steigt mit der Not, bricht kurz vor dem Ende ab ----------
  const v=this.kv||KV[0],K={...s,g:s.g+v.g,s:v.s||s.s,t:s.t*v.t},LK=LEIT[v.l||(this.jetzt=='kampf'?LORT[this.vorher]:0)||LORT[this.jetzt]||'findling'],runde=Math.floor((st-2)/8),dreh=(this.kdr||0)+Math.max(0,runde);
  const kl=this.kl||0,T=kl>.86?(st%4==3?'bruch':'not'):st<2?'auftakt':v.form[(st-2)%8],b=60/(K.t*(1+kl*.12)),L=b*4,h_=v.h||LK.h,g=h_[Math.floor(st/2)%h_.length],P=(z,o)=>this.stz(K,z,o),V=.7+.45*kl,S_=(i,x,w,ra=.9)=>this.schlag(i,t+x*b,w,ra,1);
  // Laufmuster: bekommt je Durchgang eine andere Gestalt, damit auch lange Kämpfe nicht kreisen
  if(T!='bruch'&&T!='auftakt'){const n=v.o.length,m=dreh%4,O=v.o.map((_,i)=>v.o[m==1?(i+n/2)%n:m==2?(n-i)%n:i]),voll=!v.leise&&(kl>.45||v.voll)&&!v.tri,N_=voll?n*2:n,dop=v.oi[1]&&(kl>.3||T.startsWith('thema')||m==3);for(let i=0;i<N_;i++){const z=O[i%n];if(z==null)continue;const x=i*4/N_,q=i%n/n,ak=v.tri?i%3==0:i%(N_/4)==0,o=(v.hoch||0)+(q>.63?12:0),a=(ak?.58:.32)*V*(v.leise?.8:1);const spiel=(ins,w,oo)=>ins=='cello'?N('cello',P(g+z,0),t+x*b,b*.32,w*.7,{ein:.02,aus:.12}):N(ins,P(g+z,oo),t+x*b,ins=='spic'?.3:b*.9,w*(ins=='spic'?1:ins=='klavier'?.62:.8));if(!voll||v.oi[0]=='spic')spiel(v.oi[0],a,o);else if(i%2==0)spiel(v.oi[0],a,o);if(dop||voll&&v.oi[0]!='spic')spiel(v.oi[1]||'spic',a*.55,v.oi[1]=='spic'?o-(v.hoch||0):o)}}
  if(T=='auftakt'){const E=v.ein;
   if(E=='zug'){N('tremolo',P(0,12),t,L,.4,{ein:L*.8,an:.1});S_(0,0,.7,.8);if(st)for(let q=0;q<8;q++)S_(6,q/2,.08+q*.04)}
   if(E=='trommel'){for(const x of st?[0,.5,1,1.5,2,2.25,2.5,2.75,3,3.25,3.5,3.75]:[0,1.5,3])S_(x%1?pick([2,3]):4,x,st?.22+.1*x:.55,.82);N('bass',P(0,0),t,L,.36,{ein:.05,aus:.6})}
   if(E=='geige'){if(st)LK.b.reduce((x,[z,l])=>{if(x<4)N(v.m[0],P(z,24),t+x*b,l*b,.34,{ein:.04,aus:.25});return x+l},0);else{N('orgel',P(0,12),t,L*2,.2,{ein:1,aus:1});N('bratschen',P(4,12),t,L*2,.2,{ein:1,aus:1});S_(8,0,.5,.7);S_(8,2,.4,.7)}}
   if(E=='stille'){for(const x of[0,.38,2,2.38])S_(8,x,x%2?.24:.42,.6);N('glas',P(st?1:0,36),t+b*(st?1:.5),L,.26);if(st)N('tremolo',P(1,12),t,L,.3,{ein:L*.9,an:.1})}
   if(E=='glocke'){N('klavier',P(0,-12),t,L,.5);N('glas',P([4,1][st],36),t+b*.5,L,.3);S_(4,0,.5,.7);if(st)N('tremolo',P(4,12),t,L,.34,{ein:L*.8,an:.1})}}
  if(T=='bruch'){S_(4,0,.6,.7);N('bass',P(0,0),t,L*1.4,.5,{ein:.02,aus:2});const m=dreh%3;if(m==0)for(const x of[1.5,1.9,3,3.4])S_(8,x,.4,.6);if(m==1){N('glas',P(1,36),t+b,L,.24);N('klavier',P(0,24),t+b*2.5,L,.26);S_(8,3,.4,.6)}if(m==2)for(let q=0;q<6;q++)S_(q%2?5:6,1+q/2,.1+.05*q)}
  else if(T!='auftakt'){const p=v.p[(st+dreh)%v.p.length],hin=kl>.6&&!v.tri?[.75,2.75]:[];for(const x of[...new Set([...p,...hin])])v.hand&&kl<.7?S_(x?pick([9,10]):8,x,(x?.30:.55)*V):v.leise&&kl<.5?S_(8,x,(x%2?.24:.42)*V,.62):S_(x?pick([2,3]):pick([4,0]),x,(x?.36:.62)*V*(v.schwer?1.12:1),v.schwer?.8:.9);if(v.schwer)S_(1,2,.26*V,.9);N('bass',P(g,0),t,L,.46*V,{ein:.05,aus:.4});if(!v.leise&&dreh%2)N('bass',P(g+(st%2?4:0),0),t+b*2.5,b*1.3,.34*V,{ein:.03,aus:.3})}
  if((kl>.25||runde>0&&st%2)&&T!='bruch'&&T!='auftakt')F.slice(0,2).forEach((i,k)=>[0,4].forEach(z=>N(i,P(g+z,24-(k&&v.schwer?12:0)),t,L,.12+.12*kl,{ein:.1,aus:.5})));if(T=='not')N('tremolo',P(g+1,36),t,L,.3,{ein:.4,aus:.3});
  // Thema: führende Stimme wechselt von Durchgang zu Durchgang, bei Not kommen die anderen dazu
  if(T.startsWith('thema')&&!this.halb){let x=0;const[m1,m2,m3]=[0,1,2].map(i=>v.m[(i+Math.max(0,runde))%v.m.length]),lage=i=>['violine','geigen','blockfloete','floete','glas','klarinette'].includes(i)?24:12,TM=T=='thema1'?LK.a:LK.b;for(const[z,l]of TM){N(m1,P(z,lage(m1)),t+x*b,l*b,.42*V,{ein:.06,aus:.3});if(kl>.4||runde>0)N(m2,P(z,lage(m2)==lage(m1)?36-lage(m1):lage(m2)),t+x*b,l*b,.26*V,{ein:.05,aus:.3});if(kl>.65)N(m3,P(z+2,24),t+x*b,l*b,.18,{ein:.05,aus:.3});x+=l}this.halb=1}else if(T.startsWith('thema'))this.halb=2;
  if(st%8==7&&this.halb!=1)S_(11,1,.24);if(T.startsWith('thema')&&this.halb==1){}else{this.schritt=st+1;this.halb=0}this.nx+=L},
 stz(s,z,o=0){const k=s.s,n=k.length,z0=Math.round(z);return(s.g??ST[this.jetzt].g)+k[((z0%n)+n)%n]+12*Math.floor(z0/n)+o},
 // Geräusche
 rausch(t,d,v,f=1200,ty='bandpass',q=.7){const s=this.c.createBufferSource(),g=this.c.createGain(),b=this.c.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;s.buffer=this.rb;s.loop=true;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(this.fxg);s.start(t,Math.random());s.stop(t+d+.05)},
 fx(n,k=1){const c=this.c;if(!c||!this.an||c.state!='running')return;const t=c.currentTime+.005,F=(f,d,v,ty='sine',z,a=0)=>{const o=c.createOscillator(),g=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t+a);if(z)o.frequency.exponentialRampToValueAtTime(z,t+a+d);g.gain.setValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);o.connect(g).connect(this.fxg);g.connect(this.h);o.start(t+a);o.stop(t+a+d+.05)},N=(i,m,a,d,v)=>this.note(i,m,t+a,d,v,{dir:1});
  ({tick:()=>this.rausch(t,.025,.14,2600),ok:()=>{this.rausch(t,.05,.26,1500);F(210,.09,.14)},zurück:()=>this.rausch(t,.06,.22,700),schritt:()=>this.rausch(t,.07,(.1+Math.random()*.05)*k,420+rnd(300)),stoß:()=>F(85,.1,.3),
   treffer:()=>{this.rausch(t,.16,.9,900);this.schlag(3,t,.7,1.2)},wucht:()=>{this.rausch(t,.5,1,420);this.schlag(4,t,1,.85);this.schlag(0,t,.6)},schwach:()=>this.rausch(t,.1,.4,1800),block:()=>{this.rausch(t,.08,.5,3000);this.schlag(9,t,.6)},
   heil:()=>[62,67,71].forEach((m,i)=>N('harfe',m,i*.09,1,.5)),tod:()=>{N('cello',38,0,2.6,.6);N('cello',39,.2,2.4,.4)},motor:()=>{F(46,1.5,.2,'sawtooth',84);F(92,1.3,.05,'square',160)},hupe:()=>{F(392,.25,.12,'square');F(494,.25,.1,'square')},tür:()=>{this.rausch(t,.1,.5,500);F(90,.16,.5,'sine',55,.08)},türauf:()=>{this.rausch(t,.035,.4,2300);this.rausch(t+.07,.05,.22,900);F(205,.55,.022,'sawtooth',262,.2);F(318,.3,.012,'sawtooth',270,.45)},türzu:()=>{this.rausch(t,.12,.55,420);F(84,.2,.5,'sine',48);this.rausch(t+.05,.03,.3,2600)},faden:()=>{this.rausch(t,.09,.10,3400);this.rausch(t+.05,.05,.07,1900)},schieb:()=>{this.rausch(t,.85,.16,620);this.rausch(t+.1,.6,.08,1500)},klopf:()=>[0,.22,.42].forEach(a=>{this.schlag(8,t+a,1,.8);F(120,.07,.5,'sine',70,a)}),anruf:()=>[0,.18,.7,.88].forEach(a=>F(880,.12,.08,'triangle',0,a)),
   geld:()=>[0,.06].forEach((a,i)=>F(1200+i*500,.18,.05,'triangle',0,a)),naht:()=>{this.schlag(4,t,.9,.8);this.schlag(11,t,.4,1.6);N('tremolo',57,0,.9,.6);N('tremolo',58,0,.9,.5)},reif:()=>[50,57,62,66,69].forEach((m,i)=>N('harfe',m,i*.16,1.6,.5)),wahl:()=>{this.schlag(6,t,.5);N('bass',38,0,2,.6)},ruf:()=>F(300+rnd(200),.25,.06,'triangle',180+rnd(80))}[n]||(()=>{}))()},
};
