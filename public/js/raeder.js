// Räder: Reifen mit Flanke und Profil, Felgen je Bauart mit Speichen, Bremsscheibe, Radmuttern. Achse ist x, außen ist +x
import {T} from './kern.js';
const {sin,cos,PI,abs}=Math;
export const dreh=(P,n=28)=>new T.LatheGeometry(P.map(q=>new T.Vector2(q[1],q[0])),n).rotateZ(-PI/2);
const zx=(r,l,n,x=0,y=0,z=0,r2=r)=>new T.CylinderGeometry(r,r2,l,n).rotateZ(-PI/2).translate(x,y,z);
// Speiche: vom Nabenrand zum Felgenrand, verjüngt, leicht nach innen gewölbt
const speiche=(a,ri,ra,wi,wa,xi,xa,d,schräg=0)=>{const g=new T.BoxGeometry(d,1,1,1,4,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getY(i)+.5,s=p.getZ(i)*2,r=ri+(ra-ri)*u,w=(wi+(wa-wi)*u)/2,k=p.getX(i)>0?1-.0*abs(s):0,q=s*w+schräg*u;p.setXYZ(i,xi+(xa-xi)*u-sin(u*PI)*.018+(k?d/2-abs(s)*.006:-d/2),r*cos(a)-q*sin(a),r*sin(a)+q*cos(a))}g.computeVertexNormals();return g};
// Liefert Einzelteile [Form, Farbe, Rauheit, Glanz, Metall]; r Reifenradius, b Reifenbreite
export function felge(art,r,b,hinten=0){const Z=[],p=(...q)=>Z.push(q),R=r*.705,h=b/2;
 const muttern=(n,q,x,s=.011,f='#9aa0a2')=>{for(let i=0;i<n;i++){const a=i/n*2*PI+.3;p(zx(s,.018,6,x,q*cos(a),q*sin(a)),f,.3,.7,.8)}},
  loch=(n,q,s,x,f=.75)=>{for(let i=0;i<n;i++){const a=i/n*2*PI;p(new T.CircleGeometry(s,16).scale(1,f,1).rotateY(PI/2).rotateX(-a+PI/2).translate(x,q*sin(a),q*cos(a)),'#060707',.95,0);p(new T.TorusGeometry(s*1.04,s*.09,5,16).scale(1,f,1).rotateY(PI/2).rotateX(-a+PI/2).translate(x,q*sin(a),q*cos(a)),'#6d7274',.4,.4,.5)}},
  bett=(f,ro,gl,me)=>p(dreh([[-h*.86,R*1.0],[-h*.6,R*.93],[h*.5,R*.90],[h*.80,R*.935],[h*.90,R*.955],[h*.93,R*.985],[h*.88,R*1.02]].reverse(),36),f,ro,gl,me),
  bremse=()=>{p(dreh([[-.012,R*.2],[-.012,R*.74],[.012,R*.74],[.012,R*.2]],28).translate(-h*.15,0,0),'#8c8f8e',.35,.5,.8);p(new T.CylinderGeometry(R*.93,R*.93,.004,24).rotateZ(-PI/2).translate(-h*.55,0,0),'#0b0c0c',.95,0)};
 if(art=='lkw'||art=='anhänger'){// Stahlfelge mit tiefer Schüssel, Handlöchern, Muttern und Nabe
  const f='#5c625c',x=hinten?-h*.35:h*.42;p(dreh([[-h*.86,R],[h*.62,R*.90],[h*.84,R*.94],[h*.95,R*.985],[h*.9,R*1.03]].reverse(),36),f,.55,.25,.2);p(dreh([[x-.05,R*.92],[x,R*.80],[x+.03,R*.62],[x+.035,R*.44],[x+.03,R*.30],[x+.03,0]].reverse(),32),f,.6,.22,.2);loch(8,R*.70,R*.105,x+.024,.8);muttern(10,R*.42,x+.05,.017,'#8a8f8c');const n=hinten?h*1.05:h*.62;p(dreh([[x+.02,R*.30],[x+.06,R*.29],[x+n*.62,R*.245],[x+n*.68,R*.20],[x+n*.68,0]].reverse(),24),'#474c48',.55,.25,.3);for(let i=0;i<8;i++){const a=i*PI/4;p(zx(.009,.012,6,x+n*.69,R*.17*cos(a),R*.17*sin(a)),'#9aa09c',.35,.5,.7)}
  for(let i=0;i<26;i++)for(const s of[-1,1]){const a=(i+(s>0?.5:0))/26*2*PI,g=new T.BoxGeometry(h*.86,.030,r*.145);p(g.rotateX(0).translate(s*h*.50,r*1.0,0).rotateX(a),'#141515',.95,.02)}return Z}
 if(art=='gelände'){const x=h*.30;bett('#23272a',.5,.3,.2);p(dreh([[x-.05,R*.93],[x,R*.86],[x+.012,R*.6],[x+.02,R*.34],[x+.02,0]].reverse(),32),'#23272a',.5,.3,.2);loch(8,R*.66,R*.12,x+.012,1);muttern(6,R*.27,x+.03,.013);p(dreh([[x+.015,R*.17],[x+.065,R*.155],[x+.075,R*.12],[x+.075,0]].reverse(),20),'#7e8486',.35,.5,.7);
  for(let i=0;i<24;i++)for(const s of[-1,1]){const a=(i+(s>0?.5:0))/24*2*PI;p(new T.BoxGeometry(h*.52,.020,r*.13).translate(s*h*.70,r*.997,0).rotateX(a),'#121313',.95,.02);p(new T.BoxGeometry(h*.30,.016,r*.12).translate(s*h*.20,r*.997,0).rotateX(a+.06),'#141515',.95,.02)}return Z}
 bremse();
 if(art=='klein'){// Radkappe mit Schlitzen
  const x=h*.62;bett('#5a5f61',.5,.3,.4);p(dreh([[x-.03,R*.955],[x+.012,R*.93],[x+.026,R*.74],[x+.03,R*.45],[x+.045,R*.24],[x+.05,0]].reverse(),36),'#b4b9ba',.35,.45,.35);for(let i=0;i<12;i++){const a=i/12*2*PI;p(new T.BoxGeometry(.006,R*.20,R*.085).translate(x+.024,R*.77,0).rotateX(a),'#0c0d0e',.9,.05)}for(let i=0;i<12;i++){const a=(i+.5)/12*2*PI;p(new T.BoxGeometry(.008,R*.44,.006).translate(x+.030,R*.62,0).rotateX(a),'#8d9294',.4,.4,.3)}p(dreh([[x+.04,R*.15],[x+.055,R*.14],[x+.055,0]].reverse(),18),'#3a4044',.3,.6,.3)}
 else if(art=='kasten'){const x=h*.52,f='#8f9597';bett(f,.45,.35,.5);p(dreh([[x-.05,R*.93],[x,R*.86],[x+.018,R*.62],[x+.01,R*.36],[x+.015,0]].reverse(),32),f,.45,.35,.5);loch(10,R*.68,R*.075,x+.018,1.25);muttern(5,R*.30,x+.02,.012);p(dreh([[x,R*.21],[x+.04,R*.19],[x+.045,0]].reverse(),20),'#1a1c1e',.6,.2)}
 else{const L={kombi:[5,1,'#a9aeb0'],limo:[10,0,'#b9bdc0'],leichen:[14,0,'#c4c8ca'],luxus:[7,1,'#c8ccce']}[art]||[5,1,'#a9aeb0'],[n,dop,f]=L,x=h*.60,dünn=n>9;bett(f,.25,.6,.7);p(new T.CylinderGeometry(R*.90,R*.90,.004,30).rotateZ(-PI/2).translate(h*.05,0,0),'#101112',.95,0);
  for(let i=0;i<n;i++){const a=i/n*2*PI;if(dop)for(const s of[-1,1])p(speiche(a+s*(.085),R*.17,R*.945,R*.15,R*.105,x+.004,x+.02,.026,s*R*.055),f,.25,.6,.7);else p(speiche(a,R*.16,R*.945,dünn?R*.11:R*.2,dünn?R*.075:R*.14,x+.004,x+.02,.024),f,.25,.6,.7)}
  p(dreh([[x-.03,R*.27],[x+.012,R*.26],[x+.02,R*.21],[x+.012,R*.17]].reverse(),24),f,.25,.6,.7);muttern(5,R*.205,x+.018,.009,'#4a4f52');p(dreh([[x+.0,R*.125],[x+.024,R*.12],[x+.028,0]].reverse(),20),'#17191b',.3,.6,.2)}
 p(new T.CylinderGeometry(.0035,.0035,.03,6).rotateZ(-PI/2+.5).translate(h*.86,R*.88*cos(1),R*.88*sin(1)),'#0e0f10',.8,.1);return Z}
