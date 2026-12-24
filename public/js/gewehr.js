// Sturmgewehr des Soldaten: Gehäuse, Handschutz mit Schiene, Visier, Magazin, Griff, Schulterstütze, Gurt
import {T} from './kern.js';import {gitter,schlauch} from './stoff.js';
export const ORT=[.035,1.155,.262],VOR=new T.Vector3(-.84,-.5,.2).normalize();const OB=new T.Vector3(-.5,.84,.1),SEI=new T.Vector3().crossVectors(VOR,OB).normalize(),AUF=new T.Vector3().crossVectors(SEI,VOR).normalize();
// x nach vorn, y nach oben, z zur Seite – in Metern ab Abzug
export const punkt=(x,y,z)=>[ORT[0]+VOR.x*x+AUF.x*y+SEI.x*z,ORT[1]+VOR.y*x+AUF.y*y+SEI.y*z,ORT[2]+VOR.z*x+AUF.z*y+SEI.z*z];
export function gewehr(Zu,vorn){const SW='#191b1d',GR='#26292b',BR='#4a4636',me={t:'gummi',g:.35},ku={t:'leder',g:-.4},b='brust';
 // Körper aus Querschnitten [x,Mitte y,halbe Breite,halbe Höhe], e = Rundung (1 rund, .3 kantig)
 const k=(L,f,w=me,e=.32,n=20)=>{const m=L.length-1;Zu(gitter(n,m+2,(u,v,i,j)=>{const q=L[Math.min(m,Math.max(0,j-1))],z=j==0||j==m+2?0.02:1,a=(u+.5/n)*Math.PI*2,c=Math.cos(a),s=Math.sin(a);return punkt(q[0],q[1]+Math.sign(s)*Math.abs(s)**e*q[3]*z,Math.sign(c)*Math.abs(c)**e*q[2]*z)},1),f,w,b)},
 // Teile, die nach unten hängen: [y,Mitte x,halbe Länge,halbe Breite]
 u=(L,f,w=me,e=.35)=>{const m=L.length-1;Zu(gitter(16,m+2,(p,v,i,j)=>{const q=L[Math.min(m,Math.max(0,j-1))],z=j==0||j==m+2?.02:1,a=(p+.5/16)*Math.PI*2,c=Math.cos(a),s=Math.sin(a);return punkt(q[1]+Math.sign(c)*Math.abs(c)**e*q[2]*z,q[0],Math.sign(s)*Math.abs(s)**e*q[3]*z)},1),f,w,b)};
 // Gehäuse oben und unten, Auswurffenster, Ladehebel
 k([[-.115,.043,.0165,.019],[-.112,.043,.0175,.0205],[.105,.043,.0175,.0205],[.112,.043,.017,.0195]],SW);k([[-.105,.012,.0135,.0135],[-.1,.012,.0145,.0145],[.052,.012,.0145,.015],[.058,.012,.014,.014]],GR,ku);
 k([[.0,.045,.0186,.0095],[.06,.045,.0186,.0095]],'#0c0d0e');k([[-.02,.058,.0215,.004],[.012,.058,.0215,.004]],'#3a3c3e');
 // Handschutz mit Lüftungsschlitzen, Schiene oben
 k([[.112,.041,.0195,.0225],[.118,.041,.0215,.0245],[.3,.041,.0205,.0235],[.318,.041,.0185,.0215]],BR,ku,.5);for(let i=0;i<6;i++)for(const s of[-1,1])Zu(gitter(10,2,(p,v)=>{const a=p*Math.PI*2;return punkt(.14+i*.028+Math.cos(a)*.009,.044+Math.sin(a)*.0045,s*(.0214-v*.003))},1),'#0a0b0b',me,b);
 for(let i=0;i<30;i++){const x=-.105+i*.0143;k([[x,.0675,.0095,.0035],[x+.0078,.0675,.0095,.0035]],SW)}
 // Lauf, Gasabnahme, Mündungsfeuerdämpfer
 const R=(L,f,w=me)=>Zu(schlauch(L.map(([x,y,r])=>[...punkt(x,y,0),r]),12,AUF.toArray()),f,w,b);R([[.31,.041,.0095],[.36,.041,.0095],[.362,.041,.0078],[.455,.041,.0075]],'#141516');k([[.332,.047,.0105,.0155],[.352,.047,.0105,.0155]],SW);R([[.452,.041,.0105],[.455,.041,.0122],[.468,.041,.0122],[.47,.041,.0104],[.474,.041,.0104],[.476,.041,.0122],[.487,.041,.0122],[.489,.041,.0104],[.493,.041,.0104],[.495,.041,.0122],[.512,.041,.0118],[.512,.041,.006],[.5,.041,.0052]],SW);
 k([[.336,.075,.0025,.013],[.343,.075,.0025,.013]],SW);
 // Zielfernrohr mit Linsen
 k([[-.06,.075,.009,.008],[-.025,.075,.009,.008]],GR);k([[.015,.075,.009,.008],[.04,.075,.009,.008]],GR);R([[-.085,.1,.0165],[-.082,.1,.018],[-.052,.1,.018],[-.044,.1,.0135],[.03,.1,.0135],[.042,.1,.0195],[.08,.1,.0205],[.083,.1,.019]],SW);R([[-.0855,.1,.0145],[-.0856,.1,.0002]],'#2c4a55',{t:'gummi',g:1});R([[.0832,.1,.0175],[.0835,.1,.0002]],'#3a2a55',{t:'gummi',g:1});R([[-.012,.1,.0145],[-.01,.1,.0165],[.006,.1,.0165],[.008,.1,.0145]],GR);
 Zu(schlauch([[...punkt(-.002,.112,0),.0075],[...punkt(-.002,.124,0),.0075],[...punkt(-.002,.125,0),.001]],10,VOR.toArray()),GR,me,b);
 // Magazin, Abzug mit Bügel, Griff
 u([[.004,.078,.027,.0115],[-.03,.08,.027,.0112],[-.07,.086,.0265,.011],[-.11,.096,.026,.011],[-.145,.108,.0255,.0108],[-.148,.109,.028,.0125],[-.156,.112,.028,.0125]],'#2f2e26',ku);for(let i=0;i<3;i++)for(const s of[-1,1])k([[.066+i*.012,-.06-i*.001,.0116,.034],[.0695+i*.012,-.06-i*.001,.0116,.034]],'#201f1a',ku,.5);
 Zu(schlauch([[.048,.0,.003],[.044,-.022,.003],[.028,-.031,.003],[.002,-.031,.003],[-.016,-.02,.003],[-.02,.0,.003]].map(([x,y,r])=>[...punkt(x,y,0),r,.0055]),8,SEI.toArray()),SW,me,b);Zu(schlauch([[.018,.0,.003],[.02,-.012,.0032],[.027,-.022,.002]].map(([x,y,r])=>[...punkt(x,y,0),r]),7,SEI.toArray()),'#4a4c4e',me,b);
 u([[.0,-.032,.017,.012],[-.03,-.041,.0175,.0135],[-.055,-.05,.0165,.0128],[-.085,-.061,.018,.0135],[-.092,-.063,.0185,.0138]],GR,ku,.6);
 // Schulterstütze mit Durchbruch
 R([[-.11,.04,.0128],[-.24,.04,.0128]],SW);k([[-.17,.046,.0165,.0165],[-.18,.046,.0175,.0185],[-.3,.046,.0175,.02],[-.305,.046,.017,.0195]],BR,ku,.45);Zu(schlauch([[-.185,.026,.0085],[-.215,.0,.0085],[-.262,-.032,.0095],[-.296,-.05,.0115]].map(([x,y,r])=>[...punkt(x,y,0),r,.012]),10,SEI.toArray()),BR,ku,b);u([[.07,-.31,.0085,.0165],[.066,-.31,.0095,.0178],[-.0,-.309,.0095,.0178],[-.062,-.306,.0095,.0178],[-.066,-.306,.0085,.016]],'#121314',ku);
 // Gurt: vom Handschutz über die linke Schulter, am Rücken entlang zur Schulterstütze
 const A=punkt(.29,.03,.022),E=punkt(-.29,.02,.02);Zu(schlauch([[...A,.0135,.0018],[-.235,1.12,.2,.0135,.0018],[-.2,1.3,.17,.0135,.0018],[-.135,1.45,.1,.0135,.0018],[-.095,1.525,-.01,.0135,.0018],[-.03,1.45,-.15,.0135,.0018],[.1,1.28,-.155,.0135,.0018],[.2,1.2,-.06,.0135,.0018],[.235,1.23,.08,.0135,.0018],[.25,1.28,.18,.0135,.0018],[...E,.0135,.0018]],8,[.35,.3,1]),'#3a3d30',{t:'nylon'},b);for(const p of[A,E])Zu(schlauch([-1,0,1].map(q=>[p[0]+q*.004,p[1]+q*.012,p[2],.006,.003]),8,[0,0,1]),SW,me,b)}
