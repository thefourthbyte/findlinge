// Gelenkpuppe: Knochen, weich gebundene Geometrie, Bewegungsstile
import {T,mergeGeometries,M,clamp,hh} from './kern.js';
export const misch=(a,b,y,w=.05)=>(x,yy)=>[a,b,clamp((y+w-yy)/(2*w),0,1)]; // Übergang an einem Gelenk entlang y (nach unten)
export class Rig{
 constructor(){this.g=new T.Group();this.k={};this.l=[];this.t=new Map();this.extra=[]}
 hautf(c){this.haut=c;return this}
 kn(n,p,x,y,z){const b=new T.Bone();b.name=n;const P=p?this.k[p]:null;b.w=[x,y,z];b.position.set(x-(P?P.w[0]:0),y-(P?P.w[1]:0),z-(P?P.w[2]:0));b.ruhe=b.position.clone();b.i=this.l.length;(P||this.g).add(b);this.k[n]=b;this.l.push(b);return this}
 zu(mat,geo,bind,off){for(let g of Array.isArray(geo)?geo:[geo]){g=g.index&&!mat.userData.index?g.toNonIndexed():g;if(!g.attributes.normal)g.computeVertexNormals();for(const k in g.attributes)if(!['position','normal','color','schale','dichte','ruhe','gp','gA','gB','gC'].includes(k))g.deleteAttribute(k);const p=g.attributes.position,n=p.count;if(!g.attributes.color)g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3));const I=new Uint16Array(n*4),W=new Float32Array(n*4);for(let i=0;i<n;i++){let r=typeof bind=='string'?[bind]:bind(p.getX(i),p.getY(i),p.getZ(i));if(typeof r=='string')r=[r];const w=r.length>1?r[2]:0;I[i*4]=this.k[r[0]].i;W[i*4]=1-w;if(w>0){I[i*4+1]=this.k[r[1]].i;W[i*4+1]=w}}
   g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));if(!this.t.has(mat))this.t.set(mat,[]);this.t.get(mat).push(g)}return this}
 // Fertige Geometrie mit eigenen Gelenkgewichten
 zuFest(mat,g,I,W){g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));if(!this.t.has(mat))this.t.set(mat,[]);this.t.get(mat).push(g);return this}
 dehnen(f){for(const L of this.t.values())for(const g of L){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,f(p.getY(i)));g.computeVertexNormals&&0}for(const b of this.l){const P=b.parent.w;b.position.y=f(b.w[1])-(P?f(P[1]):0);b.ruhe.copy(b.position)}for(const b of this.l)b.w[1]=f(b.w[1]);return this}
 // Kniehöhe verschieben: Bein und Hosenbein wandern weich mit, Hüfte und Fuß bleiben. Arme und Hände sind ausgenommen
 knie(d,yk=.49,yf=.09,yh=.86){const st=x=>x<=0?0:x>=1?1:x*x*(3-2*x),f=y=>y+d*(y<yk?st((y-yf)/(yk-yf)):1-st((y-yk)/(yh-yk))),nein=new Set(this.l.filter(b=>/^(brust|hals|kopf|mund|arm|ell|hand|tasche|[a-z]*fing|dau|ze)/.test(b.name)||/^(arm|ell|hand)/.test(b.parent?.name||'')||/^hand/.test(b.parent?.parent?.name||'')||/^hand/.test(b.parent?.parent?.parent?.name||'')).map(b=>b.i));for(const L of this.t.values())for(const g of L){const p=g.attributes.position,I=g.attributes.skinIndex;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>yf&&y<yh&&!nein.has(I.getX(i)))p.setY(i,f(y))}}for(const e of['L','R']){const u=this.k['un'+e],q=this.k['fu'+e];if(!u)continue;u.w[1]+=d;u.position.y+=d;u.ruhe.copy(u.position);q.position.y-=d;q.ruhe.copy(q.position)}return this}
 an(n,o){const w=this.k[n].w;o.position.x-=w[0];o.position.y-=w[1];o.position.z-=w[2];this.k[n].add(o);return this}
 fertig(){this.g.updateMatrixWorld(true);const S=new T.Skeleton(this.l);for(const[m,g]of this.t){const s=new T.SkinnedMesh(g.length>1?mergeGeometries(g):g[0],m);s.castShadow=!(m.emissive&&m.emissiveIntensity>.6)&&!m.userData.ohneSchatten;s.receiveShadow=true;s.frustumCulled=false;s.bind(S);this.g.add(s)}this.t.clear();return this.g}}
// ---------- Sechs Bewegungsarten. Alle Tiere leiten sich aus der gewählten ab ----------
export const ARTEN=[
 {n:'Naturnah',k:'Echte Gangarten, Atmung, Ohren und Schwanz reagieren ruhig',tempo:1,amp:1,feder:0,hart:16,dämpf:1},
 {n:'Federnd',k:'Kräftig übertrieben, staucht und streckt sich, sehr ausdrucksvoll',tempo:1.12,amp:1.5,feder:.11,hart:14,dämpf:.62},
 {n:'Puppentrick',k:'Ruckt in kleinen Einzelbildern wie ein Stop-Motion-Film',tempo:1,amp:1.15,feder:0,hart:0,dämpf:1,bilder:9},
 {n:'Schwer und lauernd',k:'Langsam, tief, mit Pausen und plötzlichen Schüben. Bedrohlich',tempo:.62,amp:.9,feder:0,hart:9,dämpf:1,tief:1},
 {n:'Unwirklich',k:'Schwebt fast, Glieder ziehen nach, kleine Aussetzer. Wie eine Sage',tempo:.72,amp:1.1,feder:.03,hart:4,dämpf:.7,geist:1},
 {n:'Nachschwingend',k:'Naturnah, aber Kopf, Ohren und Schwanz schwingen körperlich nach',tempo:1,amp:1.12,feder:.03,hart:9,dämpf:.34}];
export const BEW={tier:0,mensch:0};
// Eine Pose ist {Knochen:[rx,ry,rz,dy,dz]}. Hier wird sie nach Bewegungsart gefiltert und angewandt.
export function anwenden(R,P,z,A,t){let dt=clamp(t-(z.t??t),0,.1);z.t=t;z.s=z.s||{};const ts=Math.max(1,Math.ceil(dt/.012)),td=dt/ts;if(A.bilder){const q=Math.floor(t*A.bilder);if(z.q===q)return;z.q=q}
 for(const n in R.k){const b=R.k[n];if(b.frei)continue;const p=P[n]||[0,0,0,0,0],s=z.s[n]||(z.s[n]=[0,0,0,0,0,0,0,0,0,0]),root=b===R.l[0];for(let i=0;i<5;i++){let v=(p[i]||0)*(i<3&&!root?A.amp:1);if(A.bilder)v+=i<3?(hh(z.q,b.i*7+i)-.5)*.05:0;if(A.hart){const h=A.hart*(i<3?1:1.6),w=h*h*.25,d=2*Math.sqrt(w)*A.dämpf;for(let z=0;z<ts;z++){s[i+5]+=((v-s[i])*w-s[i+5]*d)*td;s[i]+=s[i+5]*td}if(!(Math.abs(s[i])<9)){s[i]=v;s[i+5]=0}}else s[i]=v}
  b.rotation.set(s[0],s[1],s[2]);b.position.y=b.ruhe.y+s[3];b.position.z=b.ruhe.z+s[4]}}
