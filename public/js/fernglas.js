// Altes Porro-Fernglas aus Jena, 8×30: zwei Prismenkästen mit Lederbezug, Mittelachse, Rändelrad, Okulare, vergütete Linsen
import {gitter,schlauch} from './stoff.js';
const {sin,cos,PI,abs,sign,hypot}=Math,mi=(a,b,t)=>a+(b-a)*t;
// ab(geometriefunktion) → O(x,y,z) legt die Maße des Geräts in den Raum. x quer, y dick, z zum Objektiv
const teile=(Zu,O,b)=>{const lack={t:'gummi',g:.55},bezug={t:'leder',g:-.35},mess={t:'gummi',g:.7},LA='#17191b',BZ='#26231f',ME='#8d6f38',
 dreh=(L,X,f,w,n=22,ri=0)=>Zu(gitter(n,L.length-1,(u,v,i,k)=>{const a=u*2*PI,r=Math.max(.0002,L[k][1])*(ri&&k>0&&k<L.length-1?1+ri*(i%2?1:-1):1);return O(X+cos(a)*r,sin(a)*r,L[k][0])},1),f,w,b);
 for(const s of[-1,1]){const xo=s*.032,xj=s*.0525,xk=s*.0435;
  // Okular: Tubus, Dioptrienring mit Rändel, Augenmuschel, Linse
  dreh([[-.021,.0150],[-.036,.0146],[-.0365,.0160]],xo,LA,lack);dreh([[-.0365,.0158],[-.0370,.0176],[-.0450,.0176],[-.0455,.0158]],xo,'#202325',lack,44,.035);dreh([[-.0455,.0150],[-.0520,.0164],[-.0600,.0176],[-.0615,.0168],[-.0605,.0128],[-.0560,.0112]],xo,'#0f1011',{t:'leder'});dreh([[-.0562,.0114],[-.0572,.0070],[-.0576,.0001]],xo,'#3a4f63',{t:'gummi',g:1});
  // Prismenkasten: gewölbter Umriss, Lederbezug, oben und unten Deckel mit blanken Kanten
  const kasten=(z0,z1,f,k,c,w,ro=.0024)=>Zu(gitter(34,6,(u,v,i,j)=>{const a=u*2*PI,C=cos(a),S=sin(a),e=[.02,1-ro/.03,1,1,1-ro/.03,.02,.0][j]??.02,z=[z0,z0,mi(z0,z1,.12),mi(z0,z1,.88),z1,z1,z1][j];return O(xk+sign(C)*abs(C)**.62*.0335*f*e+k*s*S*.0,sign(S)*abs(S)**.72*.0215*f*e,z)},1),c,w,b);
  kasten(-.0175,.0205,1,0,BZ,bezug);kasten(-.0218,-.0172,1.035,0,LA,lack);kasten(.0202,.0246,1.035,0,LA,lack);for(const z of[-.0174,.0203])Zu(gitter(40,5,(u,v)=>{const a=u*2*PI,q=v*2*PI,C=cos(a),S=sin(a),f=1.034+.012*cos(q);return O(xk+sign(C)*abs(C)**.62*.0335*f,sign(S)*abs(S)**.72*.0215*f,z+.0006*sin(q))},1),ME,mess,b);
  for(const[x,y]of[[.020,.010],[-.018,-.011],[.020,-.010]])dreh([[-.0219,.0001],[-.0228,.0021],[-.0218,.0024]],xk+s*x,'#5d5a50',mess,9);
  // Objektivtubus mit Schutzring, Linse mit bläulichem Belag
  dreh([[.024,.0188],[.030,.0192],[.050,.0208],[.0505,.0222],[.0625,.0226],[.0640,.0216],[.0625,.0188],[.0560,.0180]],xj,LA,lack);dreh([[.0505,.0223],[.0515,.0229],[.0525,.0223]],xj,ME,mess);dreh([[.0562,.0182],[.0580,.0120],[.0590,.0001]],xj,'#4a3f6e',{t:'gummi',g:1});
  // Stege zur Mittelachse, Öse für den Riemen
  for(const z of[-.0195,.0225])Zu(gitter(14,3,(u,v)=>{const a=u*2*PI;return O(s*mi(.003,.018,v),sin(a)*.0062,z+cos(a)*.0036)},1),LA,lack,b);
  Zu(schlauch([0,1,2,3,4,5,6].map(i=>{const a=i/6*PI;return[...O(s*(.0765+.0065*sin(a)),0,-.0125+.0065*cos(a)),.0014]}),7,[.2,.3,1]),'#a09a88',mess,b)}
 // Mittelachse und Rändelrad zum Scharfstellen
 dreh([[-.0300,.0001],[-.0298,.0060],[.0330,.0060],[.0335,.0001]],0,LA,lack,16);dreh([[-.0360,.0001],[-.0360,.0112],[-.0352,.0124],[-.0275,.0124],[-.0268,.0112],[-.0268,.0060]],0,'#222527',lack,48,.045);dreh([[-.0362,.0001],[-.0363,.0050],[-.0358,.0054]],0,ME,mess,16);
 // Gravur auf dem Deckel: helle Striche
 for(let i=0;i<5;i++)Zu(gitter(1,1,(u,v)=>O(.032+i*.0052+u*.0034*(i%2?.5:1),mi(.0232,.0230,v),mi(.0214,.0236,v))),'#c9c4b2',mess,b)};
// Am Riemen um den Hals: hängt mit den Objektiven nach unten auf der Brust
export function fernglasUm(Zu,vorn,riemen){const y0=1.196,z0=vorn(0,y0),k=(vorn(0,1.13)-vorn(0,1.26))/.13,l=hypot(1,k),D=[0,-1/l,k/l],A=[0,k/l,1/l],h=.0245,O=(x,y,z)=>[x,y0+A[1]*(y+h)+D[1]*z,z0+A[2]*(y+h)+D[2]*z];teile(Zu,O,'brust');
 for(const s of[-1,1]){const P=[O(s*.0828,0,-.0125),O(s*.0835,-.004,-.034),...riemen.map(([x,y,z])=>[s*x,y,z??vorn(s*x,y)+.0045])];Zu(schlauch(P.map((q,i)=>[...q,i<2?.0042:.0085,.0013]),8,[s*.15,.25,1]),'#4a3222',{t:'leder'},(x,y)=>y>1.44?['brust','hals',Math.min(1,(y-1.44)/.07)*.45]:'brust');
  // Schnalle am Riemen
  const q=P[2];Zu(schlauch([[-.0105,-.008],[.0105,-.008],[.0105,.008],[-.0105,.008],[-.0105,-.008]].map(([a,c])=>[q[0]+a,q[1]+c,q[2]+.0030,.0013]),6,[0,0,1]),'#a8925a',{t:'gummi',g:.6},'brust')}}
// Dasselbe Glas flach auf einem Tisch
export const fernglasTeile=(Zu,h=.0225)=>teile(Zu,(x,y,z)=>[x,y+h,z],null);
